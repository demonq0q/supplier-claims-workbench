# Supplier Claims Workbench：项目踩坑记录

> 只记录本项目特有，或尚未证明可跨项目复用的问题。确认具有跨项目价值后，在全局踩坑日志新增精炼条目，并保留本页的项目证据链接。

### PP-20260820-001：先做漂亮上传页，后补规则与状态机

- 日期：2026-08-20
- 状态：候选 / 待实现验证
- 环境/版本：Supplier Claims Workbench MVP 规划
- 触发条件：文档 AI Demo 容易从上传、OCR 和聊天界面开始。
- 症状：演示能“读文件”，却不能稳定处理重复、金额、缺件、非法状态迁移和 credit posted，无法形成可信业务闭环。
- 根因：把 LLM 输出当产品核心，把确定性业务控制当后续工程。
- 解决：实施顺序强制为接口契约→纯 claim engine→测试→UI→extractor；ready/amount/state 不由 LLM 决定。
- 预防：没有 20 个规则测试和 false-ready=0，不进入 UI 完成声明。
- 验证：待实现阶段验证。
- 是否升级到全局：否；当前项目特定。

### PP-20260820-002：远程存在但本地 GitHub 凭据已失效

- 日期：2026-08-20
- 状态：待解决
- 环境/版本：Windows、Git 2.55.0.windows.3、GitHub CLI。
- 触发条件：模块提交后向 HTTPS `origin` 执行 `git push`。
- 症状：Git 返回 `SEC_E_NO_CREDENTIALS`；`gh auth status` 显示当前账号 token 无效，GitHub API 返回 401。
- 根因：本机保存的 GitHub CLI 凭据已失效；代码、分支和远端引用本身没有冲突。
- 解决：通过 `gh auth login -h github.com` 的安全交互流程重新认证，随后重新执行 `git push`；不得在聊天、文档或仓库中粘贴 token。
- 预防：每个模块提交前同时检查 `git remote -v` 与 `gh auth status`，避免在提交后才发现推送凭据失效。
- 验证：待重新认证后，以 `git push` 成功、upstream SHA 与本地 `HEAD` 一致为完成证据。
- 是否升级到全局：否；当前仅有本项目一次触发证据。

## 新条目模板

```markdown
### PP-YYYYMMDD-NNN：问题标题

- 日期：YYYY-MM-DD
- 状态：待验证 / 已验证 / 已解决 / 已废弃
- 环境/版本：
- 触发条件：
- 症状：
- 根因：未知时写“待确认”
- 解决：
- 预防：
- 验证：命令、测试或证据
- 是否升级到全局：否 / 候选 / 是（附链接）
```
