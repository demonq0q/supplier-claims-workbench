# Supplier Claims Workbench：技术栈与运行方式

最后更新：2026-08-20

## 技术栈

| 层级 | 技术/服务 | 版本 | 用途 | 决策状态 |
|---|---|---|---|---|
| 版本控制 | Git | 2.55.0.windows.3；默认分支 `main`；远程 `origin` | 增量变更、审计与回退 | Codex 负责本地模块提交；用户负责远程推送 |
| 运行环境 | Node.js | 22.23.1（当前终端） | Web 与检查 | 已验证可用 |
| 包管理器 | pnpm | 11.22.0 | 依赖、脚本、锁文件 | 已锁定 `packageManager` |
| Web | Next.js App Router + TypeScript | Next.js 16.3.1；TypeScript 5.9.3 | UI 与当前静态 Server Components | 已建立运行基线 |
| UI | React + Tailwind CSS | React 19.2.8；Tailwind CSS 4.3.3 | 桌面工作台与响应式 Web | 已建立 App Shell |
| 代码检查 | ESLint + `eslint-config-next` | 9.39.5；16.3.1 | Next.js/TypeScript 静态检查 | 已启用 |
| 数据库/Auth/Storage | Supabase Postgres/Auth/Private Storage | 托管或本地；版本随项目配置锁定 | tenant 数据、RLS、私有文件 | 推荐，pilot 前验证 |
| 核心规则 | 纯 TypeScript domain package + Zod | 锁定版本 | 金额、数量、证据、状态机、输入校验 | 已确认方向 |
| 异步处理 | Node worker + Postgres jobs table | 首版最小实现 | 文档 extraction，不占用 Web 请求 | 推荐 |
| 单元/集成测试 | Node.js 内置测试运行器 | Node.js 22.6+ | 当前短缺计算器测试；后续评估是否引入更完整的测试框架 | 已确认并使用 |
| E2E | Playwright | 脚手架时锁定 | 桌面/手机、错误/降级主流程 | 推荐 |
| AI/OCR | `DocumentExtractor` adapter | Mock 为默认；真实 provider 后选 | 可替换字段提取，不进入核心规则 | 已确认方向 |

## 架构摘要

- 浏览器负责 case review 与 receiving intake；Next.js 负责页面和轻量 BFF；Postgres 保存 claim 状态与 audit event；私有 Storage 保存文件；独立 worker 消费 extraction job；纯 TypeScript claim engine 根据结构化字段产生可解释 verdict。详细见 `docs/ARCHITECTURE.md`。

## 目录结构

```text
supplier-claims-workbench/
├─ app/                    # 已实现：根布局、中文版 App Shell 与全局样式
├─ packages/claim-engine/  # 已实现：短缺数量/金额纯函数与 Node 内置测试
├─ docs/                   # 决策、规格、架构、计划、演示与视觉概念
├─ package.json            # 当前 Web 脚本与锁定依赖
├─ pnpm-lock.yaml          # 可复现依赖锁文件
└─ tsconfig.json           # 严格 TypeScript 配置
```

`components/`、`lib/`、`worker/`、`supabase/`、`tests/`、`e2e/` 和 `fixtures/` 仍是计划目录；按单功能增量规则，在对应功能进入当前迭代前不提前创建。当前 `packages/claim-engine/` 只包含短缺计算器，不代表完整 claim engine 已完成。

## 本地运行

### 前置条件

- Windows 11 或受支持的 Linux/macOS。
- Node.js ≥22.6.0；本次已用 22.23.1 验证。pnpm 使用 11.22.0。
- 无付费服务模式不需要 Supabase Cloud 或模型 API。

### 安装

```bash
pnpm install
```

### 启动

```bash
pnpm dev
```

浏览器打开 `http://localhost:3000`。当前 UI 仍只有中文版 App Shell；短缺计算器是独立纯函数，尚无 worker 或业务流程。

### 测试与检查

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

`pnpm test` 已通过 7 项短缺计算规则与边界测试；App Shell 的 `pnpm lint`、`pnpm typecheck` 和 `pnpm build` 在上一已提交模块通过。本次没有修改 `app/`，但一次被取消的本地强制安装造成被忽略的依赖链接不完整，因此本轮不将全项目工具链复测误报为已通过。E2E（端到端测试）尚未引入。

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
| 2026-08-20 | Next.js 16.3.1 App Router 静态 App Shell | 一次性生成完整业务后台 | 先验证最小工具链和响应式视觉骨架，避免提前实现未授权业务功能 | 已实现并验证 |
