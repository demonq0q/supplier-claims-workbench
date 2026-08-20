# Supplier Claims Workbench：需求与验收

最后更新：2026-08-20

## 背景与问题

- 背景：区域食品分销商的 shortage/damage/spoilage supplier claim 横跨 Receiving、QA、Inventory Control、Purchasing、AP、邮件、PDF、图片和供应商规则。
- 要解决的问题：现有系统往往记录交易，却没有把证据完整性、claim readiness、人工审批、供应商结果和 posted AP credit 连成可审计闭环。
- 为什么现在做：视觉/OCR/LLM 可辅助理解非标准文件，但真正可交付的价值来自确定性金额/证据校验、状态控制和 human-in-the-loop。

## 目标用户与场景

| 用户/角色 | 使用场景 | 当前痛点 | 期望结果 |
|---|---|---|---|
| Claims/Inventory Control Analyst | 收到收货异常，收集证据并准备上游供应商 claim | 文件分散、规则不一致、易漏件/重复/超期 | 在一个 case 中看到事实、证据、缺口和待审草案 |
| AP Manager/Controller | 追踪 claim 结果与 credit memo | approved/issued 不等于 credit 已正确入账 | 把 credit memo 绑定原 claim/invoice，只有 posted 才计 recovered |
| Receiving/QA | 在现场记录短收、破损、变质证据 | 现场采集慢或遗漏关键照片/字段 | 用手机浏览器在 2 分钟内补齐最小证据 |
| 评审者/潜在客户 | 观看 Demo 并判断是否值得 pilot | AI Demo 常只有提取，没有业务闭环和错误闸门 | 看到正常、缺件、重复、credit 未入账等完整状态 |

## 范围

### 当前增量：短缺索赔金额确定性计算器

本次只实现一个纯函数及其边界测试，不扩展到 Web 表单或完整 claim 流程。

- 输入：`orderedQuantity`、`receivedQuantity`、`unitCostCents`（整数分）。
- 输出：`shortageQuantity = orderedQuantity - receivedQuantity` 与 `claimAmountCents = shortageQuantity × unitCostCents`。
- 输入校验：三个值必须是非负安全整数；`receivedQuantity > orderedQuantity` 返回错误。
- 测试：使用 Node 内置测试运行器覆盖正常短缺、无短缺、零单位成本、非法负数/小数/超安全整数和实收超过订购。
- 当前不做：UI、数据库、OCR/LLM、损坏、重复、证据、状态、审批、外部系统和自动发送。

测试不需要额外测试依赖；`pnpm test` 已实际通过 7 项当前规则与边界测试。

### 本阶段必须包含

- Web case list/dashboard，能按状态和金额查看合成 claim。
- 新建 claim 流程：上传/选择合成文档并输入最小字段。
- 可替换的 `DocumentExtractor` 接口；默认 mock extractor，不调用付费模型。
- 纯确定性 claim engine：重复、数量、金额、证据完整性和状态迁移。
- Claim detail：原始字段、source reference、置信度、规则结果和缺件清单。
- 人工修改、批准/驳回并记录 audit event。
- 生成可下载的未发送 claim package。
- Credit memo 录入/匹配，区分 issued-unapplied 与 posted。
- 合成 fixture、单元测试、Playwright 主流程和手机视口验证。

### 本阶段明确不包含

- 原生移动 App、离线同步、摄像头专用 SDK。
- 多租户自助注册、复杂 RBAC、SSO 和计费。
- Gmail/Outlook、ERP/WMS、supplier portal 和 browser agent 集成。
- 自动发送 claim 或 supplier follow-up。
- 真实 OCR/LLM 供应商锁定；只保留可选 adapter。
- 食品品质、合规、法律责任或索赔资格终裁。
- 完整多语言/i18n 平台；首版 UI 只做简体中文，代码和数据枚举保留英文。

## 功能需求

| ID | 需求 | 优先级 | 状态 | 验收标准 |
|---|---|---|---|---|
| FR-001 | 查看 claim 列表与状态汇总 | Must | 待实现 | Given seeded data，进入 `/claims`，能看到至少 ready/missing/submitted/credit-issued/closed 状态和金额 |
| FR-002 | 新建 shortage/damage/spoilage claim | Must | 待实现 | 选择 fixture 或上传文件并填写最小字段后创建 draft case |
| FR-003 | Mock document extraction | Must | 待实现 | 无 API key 时从 fixture JSON 返回字段、source reference、confidence；失败可重试/人工录入 |
| FR-004 | 确定性数量/金额/重复校验 | Must | 部分实现：仅短缺数量/金额与输入边界（7 项测试通过） | 当前覆盖三个输入字段、整数分金额和实收超过订购错误；重复校验及完整 claim schema 仍待实现 |
| FR-005 | Evidence readiness gate | Must | 待实现 | 缺关键证据时不可进入 ready；unknown policy 进入 expert-review |
| FR-006 | 人工修正与审批 | Must | 待实现 | 用户修改字段、批准或驳回后，旧值/新值/用户/时间写入 audit event |
| FR-007 | Claim package 导出 | Must | 待实现 | 仅 approved case 可生成 PDF/HTML package；不会发送外部消息 |
| FR-008 | Credit memo reconciliation | Must | 待实现 | credit 可绑定 claim/invoice；issued 不计 recovered，标记 posted 后才计入 |
| FR-009 | 状态机与非法迁移保护 | Must | 待实现 | 非法状态迁移返回可理解错误并不修改数据 |
| FR-010 | 响应式 receiving intake | Should | 待实现 | 390px 宽度下可完成最小字段和照片/文件选择，无横向滚动 |
| FR-011 | 合成 Demo 数据 | Must | 待实现 | 至少包含正常 shortage、缺 BOL、重复 claim、partial credit、issued-unapplied 五类案例 |
| FR-012 | 外部动作安全边界 | Must | 待实现 | 代码中没有发送邮件、supplier portal submit、payment 或 ERP write capability |

## 非功能需求

> 非功能需求指性能、安全、隐私、可访问性、可靠性、成本等质量要求。

| ID | 类别 | 要求 | 验证方式 | 状态 |
|---|---|---|---|---|
| NFR-001 | 正确性 | False-ready 在合成 eval 中为 0；金额错误为 0 | 规则单元测试 + fixture eval | 待实现 |
| NFR-002 | 可解释性 | 每个 verdict/amount 有规则结果和 source reference | UI/E2E 检查 | 待实现 |
| NFR-003 | 隐私 | 默认只使用合成数据；真实 pilot 文件必须私有存储且有删除路径 | 配置/权限检查 | 待实现 |
| NFR-004 | 多租户安全 | 数据表含 tenant_id；托管模式启用 RLS；前端不暴露 service key | SQL/安全测试 | 待实现 |
| NFR-005 | 降级 | 无模型/数据库云服务时可用本地 mock 完成 Demo | 本地运行验证 | 待实现 |
| NFR-006 | 性能 | 不含异步 extraction，核心页面本地交互 <2 秒；长任务不阻塞请求 | Playwright/日志 | 待实现 |
| NFR-007 | 可访问性 | 键盘可操作、表单有 label、错误不只靠颜色 | 自动+人工检查 | 待实现 |
| NFR-008 | 测试 | ≥20 规则单测、≥5 E2E 主/错流程、桌面和手机视口 | Node test/Playwright | 当前仅有短缺计算 Node 测试；完整目标待实现 |
| NFR-009 | 本地化 | 首版所有用户可见主流程文案为简体中文；内部状态枚举、API 和代码标识保持英文 | 文案锁 + E2E copy check | 待实现 |

## 数据与隐私

- 输入数据：首版仅合成 PO、invoice、receiving report、BOL/POD、photo metadata、claim/credit fixture；后续 pilot 才使用去标识文件。
- 输出数据：claim case、extracted fields、rule results、missing evidence、draft package、audit events、credit reconciliation。
- 敏感信息：真实模式可能含供应商、价格、批次、设施和联系人；禁止银行账号、税号、credentials 和无关个人数据。
- 保存与删除策略：本地 Demo 可一键 reset；托管 pilot 需 tenant-scoped private storage、显式删除和 retention 配置。

## 整体验收清单

- [ ] 核心用户可以完成主流程。
- [ ] 所有 Must 需求通过验证。
- [ ] 已知限制与风险已记录。
- [ ] 运行、测试和恢复方法已记录。

## 需求变更记录

| 日期 | 变更 | 原因 | 影响 |
|---|---|---|---|
| 2026-08-20 | 确定 Web-first 最小纵向切片 | 用户要求立即开展实施；研究结论已收敛 | 新建独立实现项目，先计划后编码 |
