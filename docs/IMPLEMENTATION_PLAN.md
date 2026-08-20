# 14 天实施计划

状态：按用户确认的单功能增量执行；当前短缺计算器已编码、通过内置测试并完成本地提交，等待用户指定下一个单一功能。
原则：每一阶段必须有运行/测试证据，不能用页面截图替代正确性。

## 执行方式（2026-08-20 起生效）

- 本文只作为里程碑地图，不代表已授权连续开发全部阶段。
- 实际开发采用单功能增量模式：每次只实现用户当前确认的一个功能，验收后停止。
- 不因为后续阶段在本文出现，就提前创建其代码、接口、数据结构、依赖或抽象。
- 已经能运行的代码以最小修改为原则；非当前功能所必需，不做重写或顺带重构。
- 每个功能必须包含最小验收标准、必要注释、针对性测试，以及“本次不做”清单。
- 每个功能完成后先遍历项目，确认构建产物、依赖、缓存、日志、密钥和临时文件被正确忽略；只提交必要源码、测试、配置、锁文件、文档与设计资产。
- 每个功能使用对应任务说明的本地 Git commit；Codex 报告分支和 SHA，远程推送由用户负责。
- 下一功能只有在用户明确指定，且上一功能本地提交门禁通过后才启动。

## 当前增量记录：短缺索赔金额确定性计算器

### 已实现

- 输入 `orderedQuantity`、`receivedQuantity`、`unitCostCents`（整数分）。
- 计算 `shortageQuantity = orderedQuantity - receivedQuantity`。
- 计算 `claimAmountCents = shortageQuantity × unitCostCents`。
- 非负安全整数输入校验；`receivedQuantity > orderedQuantity` 报错。
- Node 内置测试覆盖正常值、零值、非法负数/小数/超安全整数及实收超过订购。

### 本次明确不做

- 不做 UI、数据库、OCR/LLM、损坏、重复、证据、状态、审批、worker 或外部系统集成。
- `receivedQuantity > orderedQuantity` 仅作为错误返回，不提前设计或实现异常工作流。

### 当前验证状态

- `pnpm test` 已实际通过 7 项测试。
- 新增源码已完成独立 TypeScript 检查；完整 Web 工具链在本次被中断的本地依赖恢复后重新运行，不能用历史 App Shell 结果替代。

## 阶段 1：运行基线与接口契约（Day 1–2）

### 交付

- Next.js TypeScript 脚手架、锁文件、Node version/engines；
- lint/typecheck/test/e2e 命令；
- `packages/claim-engine` 空契约；
- `DocumentExtractor`、repository、clock/id generator interfaces；
- fixtures 目录和 6 个 case manifest；
- `.env.example`，默认 extractor=mock；
- 首个健康页和 CI/local baseline。
- 中文 UI 文案常量/映射和首屏 copy lock；domain enum 仍为英文。

### 验证

- 干净安装可启动；
- lint/typecheck/空测试通过；
- 无 secret 写入 repo；
- mock path 不要求外部账号。

### 停止条件

- 当前机器无法稳定运行目标 Node/浏览器；
- 需要未授权付费服务才能启动；
- 脚手架与 workspace 约束冲突且无法隔离。

## 阶段 2：确定性核心（Day 3–5）

### 交付

- Claim value objects/schema；
- shortage/damage/spoilage 最小规则；
- decimal amount/quantity calculation；
- duplicate key；
- evidence readiness；
- state transition table；
- credit reconciliation；
- 20+ unit tests 和 fixture evaluator。

### 验证

- false-ready=0；
- amount error=0；
- duplicate fixture 被阻止；
- illegal transitions 不改变 state；
- issued-unapplied 不计 recovered。

### 停止条件

- 无法用确定性规则表达“ready”而必须让 LLM 自由判断；
- claim type 差异使一个最小统一 state machine 不成立；
- 合成案例都无法形成可解释 source/rule trace。

## 阶段 3：数据与 Web 主流程（Day 6–9）

### 交付

- Supabase migration/seed/RLS 或先实现 repository contract test；
- claims list/dashboard；
- new claim responsive form；
- claim detail fields/evidence/rules；
- mock extraction job + worker；
- manual correction + audit；
- approve/reject gate。

### 验证

- 每个页面有 loading/error/empty；
- 用户可见 loading/error/empty 文案为简体中文；
- extraction failure 可重试/人工录入；
- 390px intake 可完成；
- server-side 重新校验 tenant/state；
- service role 不进入前端 bundle。

### 停止条件

- 为实现 UI 被迫跳过 domain contract；
- Web 和 worker 共享隐式内存状态、无法恢复；
- 未建立 tenant isolation 就开始用真实文件。

## 阶段 4：Package 与 Credit 闭环（Day 10–11）

### 交付

- approved-only package view/export；
- 显式 `Not sent`；
- supplier outcome/partial approval；
- credit memo record/match；
- issued-unapplied/posted；
- dashboard recovered metrics。

### 验证

- 未批准 case 无法生成 final package；
- package amount 与 engine 一致；
- partial credit 显示余额；
- posted 前 recovered=0；
- 所有操作写 audit。

### 停止条件

- 需要自动发送/ERP write 才能展示价值；
- credit 无法可靠绑定原 claim/invoice；
- recovered 指标包含未入账金额。

## 阶段 5：错误、安全、E2E 与演示（Day 12–14）

### 交付

- 5+ Playwright flows；
- desktop + 390px mobile；
- Auth/RLS/private storage/security checks；
- fixture reset；
- README、架构、限制、演示脚本一致；
- 桌面/手机中文文案与 active concept 一致；
- 运行截图/trace/测试报告；
- 真实 provider adapter 只留接口或最小 spike，不阻塞完成。

### 验证

- clean install/run/test；
- 主流程 3–5 分钟；
- false-ready/amount/duplicate/illegal transition gates 全绿；
- 无外部发送 capability；
- 无真实敏感数据；
- 文档描述与实际状态一致。
- E2E 检查用户主流程无遗漏英文文案（品牌、ID、token、金额格式除外）。

### 停止条件

- 为赶 Demo 删除关键人工审批或错误路径；
- E2E 只能在单一宽屏/开发机运行；
- 需要用真实客户文件证明核心路径。

## 时间与资源分工建议

| 人员 | 主责 |
|---|---|
| 工程师 A | claim-engine、schema、状态、credit、worker/repository |
| 工程师 B | Next.js UI、responsive intake、package、Playwright |
| 业务人员 | fixture/policy、expected verdict、错误 taxonomy、演示/客户验证 |

每天合并前由业务人员审核至少一个 fixture verdict；工程师不能自行发明 supplier rule。

## 实施完成定义

- 不是“页面做完”；
- 不是“模型能提取”；
- 是合成业务案例能够从异常走到 posted credit，所有错误和人工边界可观察，并由自动化测试重复证明。
