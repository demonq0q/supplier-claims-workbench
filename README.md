# ClaimLoop

面向区域食品分销商的供应商索赔工作台。当前仓库只建立了中文版 Next.js Web 运行基线，业务功能尚未实现。

## 本地运行

要求：Node.js 20.9 或更高版本、pnpm 11.22.0。

```powershell
pnpm install
pnpm dev
```

浏览器访问 <http://localhost:3000>。

## 基线检查

```powershell
pnpm lint
pnpm typecheck
pnpm build
```

## 当前范围

- 已包含：Next.js App Router、TypeScript、Tailwind CSS、ESLint 和中文版 App Shell。
- 未包含：索赔列表、规则引擎、数据库、登录、文件上传、外部系统集成和测试框架。
