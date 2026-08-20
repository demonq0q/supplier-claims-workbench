# Supplier Claims Workbench：技术栈与运行方式

最后更新：2026-08-20

## 技术栈

| 层级 | 技术/服务 | 版本 | 用途 | 决策状态 |
|---|---|---|---|---|
| 版本控制 | Git | 2.55.0.windows.3；默认分支 `main` | 增量变更、审计与回退 | 已建立首次基线提交 |
| 运行环境 | Node.js | 24.19.0（工作区 bundled runtime） | Web、worker、测试 | 已确认可用 |
| 包管理器 | pnpm | 11.19.0（工作区 bundled runtime） | 依赖、脚本、锁文件 | 已确认可用 |
| Web | Next.js App Router + TypeScript | 脚手架时安装当前 stable 并锁定 lockfile | UI、Server Components、Route Handlers/Server Actions | 推荐 |
| UI | React + Tailwind CSS | 随 Next.js/脚手架锁定 | 桌面工作台与响应式 intake | 推荐 |
| 数据库/Auth/Storage | Supabase Postgres/Auth/Private Storage | 托管或本地；版本随项目配置锁定 | tenant 数据、RLS、私有文件 | 推荐，pilot 前验证 |
| 核心规则 | 纯 TypeScript domain package + Zod | 锁定版本 | 金额、数量、证据、状态机、输入校验 | 已确认方向 |
| 异步处理 | Node worker + Postgres jobs table | 首版最小实现 | 文档 extraction，不占用 Web 请求 | 推荐 |
| 单元/集成测试 | Vitest | 脚手架时锁定 | claim engine 和 repository contract | 推荐 |
| E2E | Playwright | 脚手架时锁定 | 桌面/手机、错误/降级主流程 | 推荐 |
| AI/OCR | `DocumentExtractor` adapter | Mock 为默认；真实 provider 后选 | 可替换字段提取，不进入核心规则 | 已确认方向 |

## 架构摘要

- 浏览器负责 case review 与 receiving intake；Next.js 负责页面和轻量 BFF；Postgres 保存 claim 状态与 audit event；私有 Storage 保存文件；独立 worker 消费 extraction job；纯 TypeScript claim engine 根据结构化字段产生可解释 verdict。详细见 `docs/ARCHITECTURE.md`。

## 目录结构

```text
supplier-claims-workbench/
├─ app/                    # Next.js routes/pages（实现后）
├─ components/             # UI components（实现后）
├─ lib/                    # server/client adapters（实现后）
├─ packages/claim-engine/  # 纯规则与状态机（实现后）
├─ worker/                 # extraction worker（实现后）
├─ supabase/               # migrations/seed/RLS（实现后）
├─ tests/                  # unit/integration（实现后）
├─ e2e/                    # Playwright（实现后）
├─ fixtures/               # 合成案例与 mock extraction（实现后）
└─ docs/                   # 决策、规格、架构、计划、演示
```

## 本地运行

### 前置条件

- Windows 11 或受支持的 Linux/macOS。
- Node.js 24.19.0、pnpm 11.19.0；脚手架时写入 `.nvmrc`/`package.json` engines/packageManager。
- 无付费服务模式不需要 Supabase Cloud 或模型 API。

### 安装

```text
尚未脚手架；用户确认后由 `technical-implementation` 阶段用 pnpm 生成并验证命令。
```

### 启动

```text
计划命令：`pnpm dev` 启动 Web，`pnpm worker` 启动 mock/real extraction worker。当前尚不可运行。
```

### 测试与检查

```text
计划命令：`pnpm test`、`pnpm test:e2e`、`pnpm lint`、`pnpm typecheck`。当前尚未实现。
```

## 配置与密钥

- 只记录变量名、用途和获取方式，不记录真实密钥值。
- 示例配置文件：待确认。

| 变量名 | 用途 | 必填 | 来源 |
|---|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Supabase URL | 托管/本地数据库模式必填 | Supabase project/local stack |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | 前端 publishable key；必须配 RLS | 托管/本地数据库模式必填 | Supabase project/local stack |
| SUPABASE_SERVICE_ROLE_KEY | 仅 server/worker 管理动作；绝不进前端 | 真实 worker 可选 | Supabase secrets |
| DOCUMENT_EXTRACTOR | `mock` 或未来 provider 名 | 否，默认 `mock` | 本地配置 |
| MODEL_API_KEY | 未来真实 extractor | 否 | 具体 provider；不记录真实值 |

## 外部依赖

| 服务/包 | 用途 | 数据边界 | 失败影响 | 替代/降级 |
|---|---|---|---|---|
| Next.js runtime | Web/BFF | claim metadata 和用户输入 | Web 不可用 | 本地合成 CLI/规则测试仍可运行 |
| Supabase Postgres | 状态、tenant、audit、jobs | 结构化业务数据 | 托管模式不可用 | 本地 mock repository/fixture |
| Supabase Storage | 私有文件 | 商业文件 | 文档不可查看 | fixture metadata；不阻塞规则演示 |
| Document extractor provider | OCR/视觉字段提取 | 文档内容 | 无法自动提取 | mock extractor + 人工录入 |
| Playwright | E2E 和手机视口 | 合成测试数据 | E2E 缺失 | 单元/集成测试仍运行 |

## 技术决策记录

| 日期 | 决策 | 备选方案 | 选择原因 | 状态 |
|---|---|---|---|---|
| 2026-08-20 | Web-first，不做原生 App | React Native/Flutter、桌面应用 | 后台用户以桌面为主，收货端只需手机浏览器；最少安装阻力 | 已确认 |
| 2026-08-20 | Next.js 轻量 BFF + 独立 worker | 全部 Serverless handler、FastAPI 微服务 | 官方文档提醒 handler 可能超时；独立 worker 保留扩展空间且仍是一种语言 | 推荐，待实现验证 |
| 2026-08-20 | Supabase Postgres/Auth/Private Storage | Firebase、独立 Postgres+S3、自建全套 | 小团队低运维，并可用 RLS/私有存储；仍保留本地 mock | 推荐，pilot 前安全验证 |
| 2026-08-20 | Mock-first extractor + provider adapter | 首日接真实 LLM/OCR | 先证明业务闭环和确定性正确性，避免数据/成本阻塞 | 已确认 |
| 2026-08-20 | UI 简体中文优先，domain/API 英文 | 首版双语、全中文代码标识 | 减少首版 i18n 范围，同时保持工程接口稳定 | 已确认 |
