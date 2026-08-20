# 3–5 分钟演示脚本

## 0:00–0:30 — 问题与 Dashboard

打开 `/claims`：

> 这里不是 AI 聊天框，而是供应商索赔工作台。顶部把索赔金额、已批准、已出贷项和已入账分开；只有 AP 已入账才计入已追回金额。

指向不同状态的合成 cases。

## 0:30–1:30 — 正常短缺索赔

打开 `S-001`：

- 订购 20 箱、实收 18 箱、单位成本 $12；
- 文档提取器显示候选字段、来源和置信度；
- 确定性 claim engine 计算 $24；
- 证据完整，界面显示“待人工审核”；
- 强调金额和提交准备度由代码决定，不由 LLM。

人工点击“批准并生成索赔包”。

## 1:30–2:15 — 缺件不会自动推进

打开 `S-002`：

- 金额可以计算；
- 提单/签收凭证缺失；
- 界面显示“缺少证据”，内部 verdict 为 `missing_evidence`；
- “批准并生成索赔包”被服务端 gate 阻止；
- 显示一条具体补件问题。

> 这个产品最重要的不是自动化率，而是不能把不完整的索赔错标为可提交。

## 2:15–2:45 — 重复与状态保护

尝试创建 `X-001`：

- 系统找到与 S-001 相同 duplicate key；
- 链接已有 case；
- 不创建第二笔 claim。

展示 audit timeline 和一次字段修正。

## 2:45–3:30 — 生成索赔包但不发送

回到 approved case：

- 索赔包列出事实、金额、附件和草稿；
- 页面明确“未发送，系统不会自动联系供应商”；
- 下载演示文件；
- 说明首版没有邮件/portal/ERP capability。

## 3:30–4:15 — 贷项已出具不等于已入账

打开 `C-002`：

- Credit memo 已出具；
- 尚未应用到 AP 发票；
- Dashboard“已入账”仍为 $0；
- 人工确认 AP posted 后才计入已追回。

再打开 partial credit，显示原 claim、已 credit 和 remaining balance。

## 4:15–5:00 — 架构与失败路径

简述：

- Web-first，手机只做“上报收货异常”；
- mock extractor 可换真实 OCR/视觉；
- rules/state/audit 与模型分离；
- worker 失败可重试/人工录入；
- 当前只使用 synthetic data。

结束：

> 下一步不是加更多 AI 功能，而是拿 20 个去标识真实 case 复跑这套规则，确认 false-ready、claim volume 和付费 pilot。

## 可用于技术/商业叙事的证据

- 不是套壳：有 domain engine、state machine、worker、RLS、audit、E2E。
- 不是为了 Agent 而 Agent：模型只处理非结构化输入和草案，确定性代码控制风险。
- 不回避失败：缺件、重复、partial、issued-unapplied 都进入 Demo。
- ROI 可归因：posted credit 而不是“AI 节省时间”的模糊数字。
