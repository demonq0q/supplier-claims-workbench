# ClaimLoop 设计系统与实现清单

状态：中文版视觉概念 v1 为当前方向；App Shell 部分已实现并完成浏览器 QA，完整业务界面待后续增量
当前桌面概念：[`concepts/claimloop-desktop-zh-v1.png`](concepts/claimloop-desktop-zh-v1.png)  
当前手机概念：[`concepts/claimloop-mobile-intake-zh-v1.png`](concepts/claimloop-mobile-intake-zh-v1.png)  
历史英文概念：`claimloop-desktop-v1.png`、`claimloop-mobile-intake-v1.png`

## 1. 视觉方向

- 关键词：calm operations command center、可信、精确、低噪声、可审计。
- 背景：true white，不改成 cream/off-white。
- 结构：桌面为深海军蓝 sidebar + 开放表格 + 右侧 inspector；手机为开放单列表单。
- 主要视觉动机：细竖向 lifecycle rail、evidence→rule source trace、被选中表格行。
- 容器：避免嵌套卡片；使用分隔线、列表、表格、开放区域和一个 inspector。
- 动效：只用于 inspector 进入、状态更新和 validation result；尊重 reduced motion。

## 2. 颜色 token（以概念图为准，实施后通过截图微调）

| Token | 初始值 | 用途 |
|---|---|---|
| `--bg` | `#FFFFFF` | 主背景，必须纯白 |
| `--sidebar` | `#062653` | 左侧导航/主要深色按钮 |
| `--sidebar-active` | `#15457A` | 当前导航 |
| `--text` | `#10213F` | 标题/主要正文 |
| `--muted` | `#5C6575` | 次要文字 |
| `--border` | `#D9DEE7` | 表格/分隔线/输入边框 |
| `--blue` | `#0B57D0` | 链接、选择、当前步骤、主 CTA |
| `--green` | `#1E7A45` | ready、posted、approve、完整证据 |
| `--green-soft` | `#EAF6EE` | ready 状态背景 |
| `--amber` | `#B77900` | missing evidence |
| `--amber-soft` | `#FFF6E3` | missing 背景 |
| `--red` | `#C83E36` | reject/blocked |
| `--selected` | `#EEF4FF` | selected row |

禁止：背景渐变、玻璃拟态、霓虹 glow、暖白替代纯白。

## 3. 字体

- 首选：Geist Sans，fallback `ui-sans-serif, system-ui`。
- 页面标题：32px/40px，700；移动 32px/38px，700。
- Inspector 标题：24px/32px，700。
- Section 标题：18px/26px，650–700。
- Body：14–16px/1.5。
- Table/control chrome：13–14px，500–600；不能依赖浏览器默认 16px。
- 数字金额：tabular numerals，20–26px，650–700。
- Label：13px/18px，600。

## 4. 间距与几何

- Spacing scale：4、8、12、16、20、24、32、40。
- Sidebar：桌面约 192px；Inspector：约 440px；Header：约 80px。
- Table row：约 68px，清晰而不过高。
- Mobile gutter：20px；touch target ≥44px。
- Radius：输入/按钮 4–6px；状态 4px；避免 16–24px 大圆角卡片。
- Border：1px；选中行左侧 2px blue accent。
- Shadow：仅 inspector/header 必要分层，极弱。

## 5. 组件清单

### App shell

- `SidebarNav`：Claims/Credits/Evidence/Audit，outline icons 1.75px；
- `AppHeader`：标题、Search、Filters、New claim；
- `SyntheticDataFooter`：固定说明，不遮挡内容。

### Claims

- `MetricStrip`：开放横向区域，不做四张 card；
- `StatusTabs`；
- `ClaimsTable`：checkbox、columns、selected/hover/focus；
- `StatusLabel`：只用于真实功能状态；
- `EvidenceCount`；
- `ClaimInspector`：header、lifecycle rail、readiness、amount、evidence、timeline、actions；
- `LifecycleRail`：completed/current/future 三种状态；
- `EvidenceTable`：item/status/source/open；
- `ApprovalActions`：Approve package / Reject。

### Mobile intake

- `MobileHeader`：brand + menu；
- `StepProgress`：Issue/Quantity/Evidence；
- `ClaimTypeSelector`：Shortage/Damage/Spoilage；
- `InlineFieldRow`：label/value/validation；
- `AmountBand`；
- `EvidenceRow`：Added/Missing/count + chevron；
- `AddEvidenceButton`；
- `StickySubmitArea`：Save draft claim + Cancel + safety note。

### Common

- Button variants：primary-blue、approve-green、danger-outline、secondary-outline、text；
- Focus ring：2px blue + offset；
- Inline error/alert；
- Empty/loading/skeleton/error states；
- Source link icon；
- Close、search、filter、plus、document、shield、folder、check、warning、chevron icons。

计划使用 Lucide React 仅当图标风格与概念一致；否则实现小型生产级 SVG。引入依赖前按实现门禁确认。

## 6. 允许的首屏文案锁

桌面允许：

- ClaimLoop
- 索赔中心 / 贷项管理 / 证据库 / 审计日志
- 供应商索赔
- 搜索索赔… / 筛选 / 新建索赔
- 索赔金额 / 待审核 / 已出贷项 / 已入账
- 全部 / 待人工审核 / 需专家审核 / 缺少证据 / 已出贷项 / 已入账 / 已驳回
- 索赔单 / 类型 / 供应商 / 金额 / 证据 / 状态 / 账龄
- S-001 / D-001 / S-002 / C-002
- 提交准备度 / 索赔金额 / 证据 / 流程记录
- 采购订单 / 供应商发票 / 收货记录 / 提单 / 签收凭证
- 查看校验明细 / 查看计算明细 / 查看全部证据
- 批准并生成索赔包 / 驳回
- 合成演示数据 · 系统不会自动发送任何内容

手机允许：

- ClaimLoop
- 上报收货异常
- 创建索赔草稿，提交后台人工审核。
- 异常 / 数量 / 证据
- 索赔类型 / 短缺 / 破损 / 变质
- 供应商 / 采购单号 / 供应商发票 / 商品 / SKU / 订购数量 / 实收数量 / 单位成本
- 索赔金额
- 收货记录 / 提单 / 签收凭证 / 现场照片 / 已添加 / 缺失 / 已添加 2 张
- 添加证据 / 保存索赔草稿 / 取消
- 系统不会自动发送给供应商。

品牌名、业务 ID、供应商 token、金额和内部状态 enum 可以保留英文/数字；其余用户主流程文案应为简体中文。实现不得在首屏新增营销口号、badge、proof stats 或解释性 eyebrow。

## 7. 响应式规则

- ≥1280px：sidebar + table + inspector 同屏。
- 900–1279px：sidebar 缩窄，inspector 可变 drawer；table 保持主导。
- <900px：后台 table 可转为压缩 list，但 intake 使用独立单列布局。
- 390px intake：无横向滚动；三个 claim type 同排，必要时减小 icon/text，不改为卡片堆叠。
- Sticky action 不能覆盖 Evidence 最后一行或系统 safe-area。

## 8. 视觉 QA 对照点

最终至少检查：

1. pure white 背景与 navy sidebar 色温；
2. sidebar/table/inspector 宽度与第一视口平衡；
3. table row 高度、selected row、status colors；
4. lifecycle rail 和 evidence source trace；
5. control/table typography，不得浏览器默认；
6. 390px 的 claim type、字段行、evidence、sticky action；
7. 允许文案差异；
8. icon stroke/size/alignment；
9. no-card-grid/no-gradient/no-glassmorphism；
10. 核心交互状态真实变化。

最终 handoff 必须对概念图和浏览器截图各执行 `view_image`，并写 fidelity ledger。

### 8.1 App Shell 实现记录（2026-08-20）

- 已对齐：纯白背景、约 192px 深海军蓝侧栏、中文品牌/标题、开放式四项指标条、细分隔线、安全页脚与桌面信息密度。
- 响应式结果：390px 下仅保留当前导航，指标变为 2×2；实测 `scrollWidth = 390`，无横向滚动。
- 有意未实现：搜索、筛选、新建按钮、状态标签、索赔表格、右侧 inspector、用户菜单、图标和手机 intake 表单；这些不属于本次 App Shell 增量。
- 数据策略：指标展示 `—`，避免在尚无业务数据层时伪造金额或笔数。
- 验证证据：生产模式 1280×720 与 390×844 截图均已和当前概念图通过 `view_image` 对照；浏览器无生产日志。

## 9. Image Gen 生成记录

- 模式：built-in image generation。
- Use case：`ui-mockup`。
- 桌面 Prompt 目标：完整 table-driven claims workbench + selected inspector。
- 手机 Prompt 目标：完整 responsive receiving issue intake。
- 项目内文件：
  - Active: `docs/concepts/claimloop-desktop-zh-v1.png`
  - Active: `docs/concepts/claimloop-mobile-intake-zh-v1.png`
  - History: `docs/concepts/claimloop-desktop-v1.png`
  - History: `docs/concepts/claimloop-mobile-intake-v1.png`
