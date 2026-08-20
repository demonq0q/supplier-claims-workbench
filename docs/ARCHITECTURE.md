# MVP 架构

## 1. 原则

1. **规则优先**：LLM/OCR 只把文档变成候选字段，不决定 ready、amount、state 或 recovered。
2. **人工闸门**：没有人工批准，不生成“可提交”结果；首版根本没有外部发送 capability。
3. **可追溯**：字段、金额和 verdict 必须有 source/rule trace。
4. **长任务隔离**：文档处理在 worker，不把长任务放进 Web request。Next.js 官方也提醒某些部署会终止长时间 Route Handler。[Next.js BFF 指南](https://nextjs.org/docs/app/guides/backend-for-frontend)
5. **Mock-first**：无模型 API 仍可完整测试业务闭环。
6. **Tenant-first schema**：即使 Demo 单租户，表结构从第一天带 `tenant_id`。

## 2. 组件关系

```text
Desktop / Mobile Browser
          │
          ▼
Next.js App Router
  ├─ Server Components: list/detail/read
  ├─ Server Actions/Route Handlers: validated mutations/uploads
  └─ Session/Auth boundary
          │
          ├──────────────► Claim Engine (pure TypeScript)
          │                  ├─ amount/quantity
          │                  ├─ duplicate
          │                  ├─ evidence readiness
          │                  └─ state machine
          │
          ▼
Supabase Postgres + Private Storage
  ├─ tenant-scoped business tables
  ├─ jobs table
  ├─ audit_events
  └─ private document objects
          │
          ▼
Node Worker
  ├─ MockDocumentExtractor (default)
  └─ RealDocumentExtractor (future optional adapter)
          │
          ▼
Extracted fields + source/confidence
          │
          └──────────────► Claim Engine re-evaluation
```

Supabase 官方建议数据库和 Storage 都使用 RLS（Row Level Security，行级安全）控制访问；private bucket 默认不应开放匿名读写。[数据安全](https://supabase.com/docs/guides/database/secure-data) [Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## 3. 分层

### Domain：`packages/claim-engine`

无 Next.js、数据库、模型依赖：

- entities/value objects；
- input schemas；
- calculation rules；
- evidence requirements；
- duplicate key；
- state transitions；
- structured errors；
- fixture evaluation。

只有这一层可以决定：

- `claim_amount`；
- `readiness_verdict`；
- `missing_evidence`；
- 合法/非法 transition；
- `recovered_amount` 是否计入。

### Application：Next.js server code

- 验证用户/tenant；
- 调用 repository 和 domain；
- 创建 job；
- 执行批准/驳回；
- 生成 package；
- 写 audit event；
- 返回安全错误，不泄露内部异常。

### Infrastructure

- Supabase repository；
- fixture/local repository（测试/降级）；
- private object storage；
- worker job polling/lease；
- document extractor adapters；
- package renderer。

### UI

- server-first，交互处才用 Client Component；
- 表单有显式 label、field error、loading/error/empty state；
- document、field、rule、audit 视觉分区；
- 手机 intake 不复制完整桌面 detail。

## 4. 核心接口

```ts
export interface DocumentExtractor {
  extract(input: ExtractionInput): Promise<ExtractionResult>
}

export type ExtractionResult = {
  fields: Array<{
    name: string
    value: unknown
    confidence: number | null
    source: { documentId: string; page?: number; region?: string }
  }>
  warnings: string[]
}

export interface ClaimEngine {
  evaluate(input: ClaimEvaluationInput): ClaimEvaluation
  transition(input: ClaimTransitionInput): ClaimTransitionResult
  reconcileCredit(input: CreditInput): CreditReconciliation
}
```

约束：

- Extractor 返回 `null`/warning，不猜字段；
- 用户修正值与 extractor 原值并存；
- Engine 只接受规范化数据；
- Repository 不包含业务判断；
- 状态变化和修正必须在同一事务写 audit。

## 5. 最小数据模型

| 表 | 关键字段 |
|---|---|
| `tenants` | id, name, created_at |
| `profiles` | id, tenant_id, role, display_name |
| `claims` | id, tenant_id, type, supplier_token, po_token, invoice_token, sku_token, quantities, uom, unit_cost, claim_amount, verdict, status, owner_id, discovered_at, version |
| `claim_documents` | id, tenant_id, claim_id, kind, storage_path, checksum, synthetic, uploaded_by, created_at |
| `extracted_fields` | id, tenant_id, claim_id, document_id, field_name, raw_value, normalized_value, confidence, source_page, superseded_by |
| `rule_results` | id, tenant_id, claim_id, rule_code, severity, pass, message, source_refs, engine_version |
| `claim_packages` | id, tenant_id, claim_id, version, rendered_path, approved_by, approved_at, sent=false |
| `credits` | id, tenant_id, claim_id, credit_memo_token, amount, status, ap_invoice_token, issued_at, posted_at |
| `jobs` | id, tenant_id, type, payload, status, attempts, available_at, lease_until, last_error |
| `audit_events` | id, tenant_id, entity_type, entity_id, action, actor_id, before_json, after_json, created_at |

### 关键索引/约束

- `claims(tenant_id, status, discovered_at)`；
- potential duplicate key on tenant/supplier/PO/invoice/SKU/date；
- `credits(tenant_id, credit_memo_token)` unique when present；
- document checksum prevents accidental duplicate upload；
- optimistic `version` prevents lost updates；
- amount uses decimal/numeric, never float；
- `audit_events` application-level append-only。

## 6. 状态与一致性

- 状态迁移由 domain transition table 决定；
- UI disable 不是安全边界，server 必须重新校验；
- approve transaction 同时写 claim status、package version、audit；
- credit `issued` 和 `posted` 是不同状态；
- dashboard recovered 只汇总 posted；
- worker 使用 lease/attempt 防止并发重复处理；
- job/retry 必须 idempotent（幂等）。

## 7. 安全边界

- 所有业务表带 tenant_id 并启用 RLS；
- publishable key 只在 RLS 下使用；service role 只在 server/worker 环境；
- private storage path 包含 tenant/claim/document id；
- 下载使用短期 signed URL；
- 文件名与错误消息不暴露真实路径/secret；
- MIME、大小、扩展名和 checksum 校验；
- 首版只允许 synthetic fixture；真实 pilot 前增加 malware scanning/retention；
- 不在日志记录文档正文、价格或 credentials；
- 删除真实文档必须留下不含正文的 audit event。

## 8. 本地、托管与降级模式

### Mode A：Domain-only

- 不需要 Supabase/模型；
- 直接跑 fixtures 和 claim-engine tests；
- 用于最快正确性开发。

### Mode B：Full local

- Next.js + local Supabase + worker；
- private storage、Auth/RLS、jobs 和 E2E 均可验证；
- 不需要付费 API，extractor=mock。

### Mode C：Hosted pilot（后续）

- Hosted Web + worker + Supabase；
- real extractor 可选；
- 进入前必须完成安全/隐私/恢复门槛。

降级：real extractor 失败时进入 manual review；数据库/Storage 不可用时不接受新 case，不把临时结果假装已保存。

## 9. 为什么不用 FastAPI 微服务开局

Python 在文档/OCR 生态有优势，但首版核心不是模型训练，而是 case 状态、规则、审批和 Web 演示。一个 TypeScript 栈减少接口和部署面。若真实 extractor 后续必须依赖 Python 专用库，再把 `DocumentExtractor` 的一个实现拆成服务；domain contract 不变。

