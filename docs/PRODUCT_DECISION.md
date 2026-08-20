# 产品决策：先做什么，为什么先做 Web

日期：2026-08-20  
状态：推荐方案，等待用户确认后编码

## 1. 推荐结论

**新建 Supplier Claims Workbench，先做 Web。**

首版语言：**用户界面默认简体中文**；`claim_status`、`credit_status`、API 字段、测试 fixture 和代码标识继续使用英文，由 UI 映射为中文，不在首版搭建完整 i18n 平台。

一句话理由：后台核心用户要在桌面同时看 PDF、字段、规则、金额、状态和 credit；现场用户只需手机浏览器补证据，因此“桌面工作台 + 响应式 receiving intake”比原生 App 更快形成完整商业闭环。

产品不是一个“上传文件问 AI”的工具，而是：

> 从收货异常到供应商 claim，再到 credit memo 在 AP 中入账的可审核 case system。

## 2. 新建还是扩展

选择新建实现项目，不扩展 `ai-agent-opportunity-research`：

- 研究项目保存市场证据、候选评分和验证材料；
- 本项目保存代码、测试、配置、合成数据和产品决策；
- 两者通过文档引用衔接，不复制整套研究材料；
- 这样可以独立部署、测试和演示，也避免未来更换市场方向污染实现历史。

权威背景入口：[`../../ai-agent-opportunity-research/validation/food-distributor-claims/README.md`](../../ai-agent-opportunity-research/validation/food-distributor-claims/README.md)

## 3. 能力证据缺口

| 能力 | 当前证据 | 实施后要形成的证据 |
|---|---|---|
| B2B 业务建模 | 有研究、状态和 case schema | 可运行 claim state machine、credit reconciliation、audit trail |
| Agent 边界 | 已有“规则优先、人工审批”的设计 | 代码层 `DocumentExtractor` adapter；LLM 不决定 ready/amount/state |
| 正确性 | 有验证指标但无代码 | ≥20 单元测试、false-ready=0、金额错误=0 |
| Web 产品 | 无实现 | 桌面 dashboard/detail/review + 390px receiving intake |
| 异步与失败恢复 | 只有架构判断 | jobs table、worker、retry/manual fallback、状态可观察 |
| 安全与隐私 | 有数据边界文档 | tenant_id/RLS 设计、private storage、audit event、删除路径 |
| 端到端演示 | 有脚本草案 | 3–5 分钟本地运行、合成正常/缺件/重复/credit 未入账案例 |
| 评测 | 无产品 eval | fixture eval、E2E trace、错误 taxonomy 和可复现结果 |

## 4. 候选产品形态比较

| 方案 | 产品 | 优点 | 缺点/风险 | 结论 |
|---|---|---|---|---|
| A | Claim Package Generator：上传文件→生成索赔 PDF | 3–5 天可做，Demo 简单 | 很像通用 Document AI；没有 follow-up/credit close，WTP 弱 | 不推荐作为独立产品；可作为 Workbench 的一个功能 |
| B | **Supplier Claims Workbench：case→evidence→rules→approval→package→credit** | 完整 ROI 闭环；可证明状态、规则、审计、Agent 边界；适合 pilot | 比单页生成器多 1 周工程；需要严格控 scope | **推荐** |
| C | Receiving Mobile App：拍照→现场自动索赔 | 捕获源头，使用直观 | 与 Butter/Northline 更正面竞争；需要现场 adoption、离线/摄像头/权限；没有后台 close | 暂不做原生产品，只把 intake 作为响应式 Web 子流程 |

## 5. 为什么不是先做原生 App

### Web 更适合首版

- Claims/AP/Inventory Control 是主要付费和审核用户，工作发生在桌面；
- 同屏要看文档、字段、校验、金额、状态、credit 和 audit；
- 浏览器部署不需要 MDM、应用商店或现场安装；
- 手机浏览器已经足够完成“选 claim type、填数量、拍/传照片”；
- Playwright 可在桌面和手机视口同时验证；
- 后续真实使用证明需要离线、扫码、推送或高频摄像头操作后，再考虑 PWA/原生。

### 何时才做原生/PWA

必须有客户证据证明至少一项：

- 仓库 Wi-Fi 经常不可用，必须离线；
- 每天大量扫码/相机/条码工作，Web 体验明显不足；
- 需要后台上传、推送或设备级安全策略；
- 现场 adoption 是最大瓶颈，而不是后台 claim close。

## 6. 产品价值单位

首版不要用“AI 自动化率”衡量价值。核心指标：

- ready claim 首次提交完整率；
- 从 receiving exception 到 approved package 的时间；
- open/missing/aging case 数量和金额；
- issued-but-unapplied credit；
- posted credit amount；
- false-ready、duplicate、amount error。

## 7. 最终选择条件

本方案适合立即进入代码实现，但商业上仍保留停止条件：如果客户验证表明每周 claim 量太低、现有 ERP 已闭环、无人给样本或无人愿付至少约 300–500 美元 pilot，则停止扩展，不因已有代码继续加功能。
