# Supplier Claims Workbench

项目目录：`projects/supplier-claims-workbench/`  
创建日期：2026-08-20  
最后更新：2026-08-20

## 一句话说明

面向区域食品分销商的 Web 索赔工作台：把收货短缺、破损和变质证据转成可审核的供应商 claim，并追踪到 credit memo 在 AP 中入账。

## 当前状态

- 阶段：需求确认
- 总体状态：独立 Git 仓库与首次基线提交已建立；产品、接口与中文版视觉概念 v1 已确定；尚未开始业务代码
- 当前负责人：用户与 Codex
- 下一里程碑：用户指定并确认第一个可运行功能后，只完成该功能

## 目标

- 在 14 天内完成一个可本地运行、可用合成案例演示的纵向切片。
- 证明从文件/字段输入到 claim readiness、人工审批、索赔包和 credit reconciliation 的完整路径。
- 明确区分 deterministic rules（确定性规则）与 AI/LLM 辅助步骤。
- 保留无付费服务的 mock extractor，确保开发、测试和演示不依赖真实客户数据或付费模型。
- 产出可用于首个 design-partner pilot 的代码、测试、演示和安全边界证据。

## 非目标

- 不做原生 iOS/Android App；收货端只做手机可用的响应式 Web 页面。
- 不接 ERP/WMS、Gmail/Outlook、供应商 portal 或真实付款系统。
- 不自动联系供应商、提交 claim、承认责任或写入 AP。
- 不处理客户索赔、carrier claim、rebate、CPG deduction 或食品监管报告。
- 不训练模型，不承诺生产级 OCR，不使用未经授权的真实客户文件。

## 约束与假设

### 已确认约束

- 团队假设：2 名工程师 + 1 名业务人员，10 万元启动资金。
- 采用增量开发：一次只实现一个已明确的当前功能；通过该功能验收后，才讨论并开始下一项。
- 不为尚未进入当前迭代的功能预建页面、接口、数据表、依赖或抽象层。
- 已经能够运行的代码优先保留；只做完成当前功能所需的最小修改，不以“顺便重构”为理由重写。
- 代码保持简单；注释只用于解释业务规则、安全边界和不直观的设计原因，不写重复代码表意的注释。
- 第一版必须 Web-first：后台用户在桌面处理 PDF/Excel，收货人员可在手机浏览器补照片和字段。
- 核心金额、数量、重复检测、状态流转和 ready gate 必须由确定性代码完成。
- 所有外部提交和关键裁定保留 human-in-the-loop（人工审批）。
- 本地开发和演示必须能使用合成 fixture 与 mock extractor 完成，不强制付费 API。

### 待验证假设

- 目标客户每周存在足够数量的 upstream supplier claims，能支持至少约 500 美元/月的软件预算。
- 客户现有 ERP/claims 工具没有端到端连接 receiving evidence、supplier follow-up 与 posted AP credit。
- Web 工作台 + 手机响应式 intake 足以验证流程，不需要原生移动端。
- 客户愿意先接受文件上传/CSV，而不是要求首日 ERP 集成。

## 验收摘要

- 详细标准见 [REQUIREMENTS.md](REQUIREMENTS.md)。
- 当前首要验收结果：用合成案例完成“新建 claim → 规则校验 → 缺件/ready → 人工批准 → 导出 claim package → 录入 credit memo → 标记 posted”的 3–5 分钟演示。

## 关键决策

| 日期 | 决策 | 原因 | 状态 |
|---|---|---|---|
| 2026-08-20 | 使用标准项目知识模板 | 保证上下文可恢复和经验可沉淀 | 已确认 |
| 2026-08-20 | 新建独立实现项目，不把代码放入研究项目 | 分离市场证据与产品实现，避免文档/代码耦合 | 已确认 |
| 2026-08-20 | Web-first + 响应式收货 intake，不做原生 App | 核心用户以桌面后台为主，手机只承担轻量证据采集 | 已确认 |
| 2026-08-20 | Next.js Web + Postgres/Storage + 独立 worker | 两人团队可维护，同时避免把长文档处理塞进 Web 请求 | 待实现验证 |
| 2026-08-20 | mock-first extraction，确定性 claim engine 先于 LLM | 没有真实数据/付费 API 也能测试核心正确性 | 已确认 |
| 2026-08-20 | 视觉规格采用桌面表格+右侧 inspector、手机单列 intake | 保留专业 B2B 密度，避免通用卡片式 AI Dashboard | 待用户确认 |
| 2026-08-20 | 首版 UI 默认简体中文，内部 domain enum/代码标识保留英文 | 用户先做中文版；兼顾国内演示与工程可维护性 | 已确认 |
| 2026-08-20 | 后续采用单功能增量开发，不提前实现或重写 | 控制范围、降低回归风险，让每次交付都可运行和验收 | 已确认 |
| 2026-08-20 | 在项目目录初始化独立 Git 仓库，默认分支为 `main` | 隔离项目版本历史，为后续小步提交和安全回退建立基线 | 已确认 |

## 当前风险/阻塞

- 尚未通过真实客户访谈、20 个案例或 2 个付费 pilot；本项目当前是有证据的产品假设，不是已验证 PMF。
- Butter、Northline 等存在相邻/部分直接竞争，必须用更窄的 distributor→upstream supplier→posted AP credit 闭环区别。
- 真实食品 claim 文件可能包含商业敏感数据；生产 pilot 前必须完成 tenant isolation、私有存储、审计和删除流程。

## 下一步

1. 用户确认中文版视觉方案，并指定第一个当前功能。
2. 只为该功能定义验收标准和受影响文件。
3. 完成最小实现、必要注释和与风险相称的测试。
4. 汇报验证结果及明确未实现内容，等待用户决定下一功能。

## 文档导航

- [需求与验收](REQUIREMENTS.md)
- [技术栈与运行方式](TECH_STACK.md)
- [开发记录](DEV_LOG.md)
- [项目踩坑](PITFALLS.md)
- [项目 SOP](SOP.md)
- [项目复盘](RETROSPECTIVE.md)
- [产品决策](docs/PRODUCT_DECISION.md)
- [MVP 规格](docs/MVP_SPEC.md)
- [架构](docs/ARCHITECTURE.md)
- [实施计划](docs/IMPLEMENTATION_PLAN.md)
- [演示脚本](docs/DEMO_SCRIPT.md)
- [设计系统与概念](docs/DESIGN_SYSTEM.md)
