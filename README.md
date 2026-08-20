# ClaimLoop

面向区域食品分销商的供应商索赔工作台。当前仓库已完成一个最小的“短缺索赔金额确定性计算器”：使用整数分的单位成本计算短缺数量与索赔金额，并校验输入边界。

本仓库当前要求 Node.js 22.6 或更高版本；短缺计算器测试使用 Node 内置测试运行器和 TypeScript 类型剥离（type stripping）。

## 本地运行

要求：Node.js 20.9 或更高版本、pnpm 11.22.0。

```powershell
pnpm install
pnpm dev
```

浏览器访问 <http://localhost:3000>。

## 检查与测试

```powershell
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

## 当前增量范围

- 已包含：Next.js App Router、TypeScript、Tailwind CSS、ESLint、中文版 App Shell，以及 `packages/claim-engine/src/shortage.ts` 中的短缺数量/金额计算和输入校验。
- 输入字段：`orderedQuantity`、`receivedQuantity`、`unitCostCents`；数量与单位成本必须是非负安全整数，金额以整数分计算。
- 已包含：Node 内置测试文件，覆盖正常计算、零值、边界和 `receivedQuantity > orderedQuantity` 错误。
- 当前不包含：UI 输入表单、数据库、OCR/LLM、损坏/重复/证据/状态能力、外部系统集成或自动发送。
- `receivedQuantity > orderedQuantity` 目前只返回输入错误；如何进入未来的异常工作流，尚未实现。

本次纯函数测试不引入额外测试依赖；`pnpm test` 直接调用 Node 内置测试运行器。
