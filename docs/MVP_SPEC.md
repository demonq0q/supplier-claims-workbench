# MVP 规格：最小纵向切片

## 1. 定位

- **目标客户**：区域食品分销商。
- **主要用户**：Claims/Inventory Control Analyst、AP Manager/Controller。
- **辅助用户**：Receiving/QA。
- **核心问题**：收货异常证据、供应商 claim 和 AP credit 分散，导致漏件、重复、超期、错误金额和 issued-but-unapplied credit。
- **首版承诺**：把一个合成 supplier claim 从 draft 安全推进到 posted credit，所有关键判断可解释、可审计、需人工批准。
- **界面语言**：简体中文；品牌名 ClaimLoop、业务编号和 supplier token 保持不变；内部状态枚举保持英文。

## 2. 完整用户路径

```text
选择合成案例或新建 claim
→ 上传/选择 PO、invoice、receiving、BOL/POD、photo metadata
→ mock extractor 返回字段 + source + confidence
→ deterministic engine 计算数量/金额/重复/证据完整性
→ Case 进入 missing-evidence / expert-review / ready-for-review
→ 人工修改字段并批准
→ 生成未发送 claim package
→ 标记 submitted / supplier outcome
→ 录入或选择 credit memo
→ 匹配原 claim/invoice
→ 人工标记 posted
→ dashboard 只把 posted 计入 recovered
```

## 3. 必须实现的五项能力

1. **Case system**：状态、金额、owner、evidence、时间和 audit event。
2. **Deterministic claim engine**：重复、数量、金额、必需证据、状态迁移。
3. **可替换 extraction**：mock adapter 默认；字段必须带 source/confidence。
4. **Human review**：修改、批准/驳回、导出 package，外部动作不存在。
5. **Credit close**：区分 approved、credit-issued、credit-posted。

## 4. 页面范围

### `/claims`

- 状态卡：草稿、缺少证据、待人工审核、已提交、已出贷项、已关闭；
- 金额：索赔金额、已批准、已出贷项、已入账；
- 索赔表格：索赔单、类型、供应商、金额、证据、状态、账龄；
- 筛选和空状态；
- 入口：New claim / Load demo cases。

### `/claims/new`

- 选择 shortage/damage/spoilage；
- 最小字段：supplier、PO、invoice、SKU/category、ordered/received/affected、UOM、unit cost；
- 文档/图片选择；
- 响应式 390px；
- 提交后创建 draft 和 extraction job。
- 用户可见字段和错误信息使用简体中文；内部 payload 仍使用英文 field name。

### `/claims/[id]`

- 左侧/上方：文档与 source；
- 中央：extracted fields，可人工编辑；
- 右侧/下方：规则结果、missing evidence、readiness verdict；
- Timeline/audit；
- Retry extraction / Manual mode；
- Approve/Reject，仅合法状态可用。

### `/claims/[id]/package`

- 仅 approved case 可进入；
- 显示事实摘要、amount calculation、attachment list、draft message；
- 下载 HTML/PDF；
- 明确“未发送，系统不会自动联系供应商”。

### `/credits`

- Credit memo 列表；
- 匹配 claim/invoice；
- issued-unapplied 与 posted 分开；
- posted 操作需人工确认并写 audit。

## 5. 状态机

```text
draft
├─ extraction_pending
├─ extraction_failed → manual_review
└─ extracted
   ├─ missing_evidence
   ├─ expert_review
   └─ ready_for_review
      ├─ rejected_internal
      └─ approved_for_submission
         └─ submitted
            ├─ waiting_supplier
            ├─ rejected_supplier
            ├─ partial_approved
            └─ approved_supplier
               └─ credit_issued
                  ├─ credit_disputed
                  └─ credit_posted
                     └─ closed
```

首版 UI 可合并展示某些内部状态，但 domain state 不应丢失。

## 6. 合成 Demo 案例

| Fixture | 预期 |
|---|---|
| S-001 Clean shortage | 20 ordered、18 received、$12/unit → $24 claim；证据完整，ready |
| S-002 Missing BOL/POD | 金额可算但缺关键收货证据，不可 ready |
| D-001 Damage with photos | 数量/照片/receiving 完整，需 human review 后 approved |
| X-001 Duplicate | 与 S-001 相同 supplier+PO+invoice+SKU+date，阻止新 claim |
| C-001 Partial credit | claim $100、credit $70，显示 partial/open balance $30 |
| C-002 Issued-unapplied | credit memo 已录入但未 posted，recovered 仍为 $0 |

所有案例都是合成数据，文件上必须标 `SYNTHETIC DEMO`。

## 7. 明确非目标

- 真实 supplier policy 自动判定；首版只使用 fixture 配置。
- Email/portal submission、supplier follow-up Agent。
- OCR 准确率宣传；mock extraction 只证明接口和流程。
- Production billing、SSO、enterprise integration。
- Agent 自主决定 liability、quality、eligibility、payment。

## 8. 错误与降级

- Extractor 超时/失败：保留文件，job 失败可重试，用户可切 manual entry；
- 字段低置信：显示 source/confidence，不自动覆盖人工值；
- 未知 supplier policy：expert-review；
- 缺关键证据：missing-evidence，approve 按钮禁用；
- 重复 case：显示已存在 case link，不新建；
- 非法状态迁移：返回业务错误，不写数据库；
- Storage/DB 不可用：本地 mock mode 用 fixtures 完成 Demo；
- 模型 API 不可用：核心规则和 UI 仍可运行。

## 9. 验收标准

- [ ] `pnpm dev` 和 `pnpm worker` 在干净环境可按文档启动。
- [ ] 无 API key 时完整 Demo 可运行。
- [ ] 20+ claim-engine 测试通过，false-ready=0、amount error=0。
- [ ] 5+ Playwright 流程覆盖 clean/missing/duplicate/partial/issued-unapplied。
- [ ] 390px intake 无横向滚动且键盘可操作。
- [ ] 每个 verdict/amount 能追溯到 rule 和 source。
- [ ] 每次人工修正/审批/posted 都有 audit event。
- [ ] 代码中不存在外部邮件发送、portal submit、payment 或 ERP write。
- [ ] Demo 可在 3–5 分钟完成。
