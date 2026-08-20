import Link from "next/link";

const navigationItems = ["索赔中心", "贷项管理", "证据库", "审计日志"];
const metricLabels = ["索赔金额", "待审核", "已出贷项", "已入账"];

export default function Home() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="ClaimLoop 首页">
          ClaimLoop
        </Link>

        <nav className="sidebar-nav" aria-label="主导航">
          {navigationItems.map((item, index) =>
            index === 0 ? (
              <Link
                className="nav-item nav-item-active"
                href="/"
                aria-current="page"
                key={item}
              >
                {item}
              </Link>
            ) : (
              <span className="nav-item nav-item-disabled" key={item}>
                {item}
              </span>
            ),
          )}
        </nav>
      </aside>

      <main className="workspace">
        <header className="app-header">
          <h1>供应商索赔</h1>
        </header>

        <section className="metric-strip" aria-label="索赔概览">
          {metricLabels.map((label) => (
            <dl className="metric" key={label}>
              <dt>{label}</dt>
              <dd aria-label="暂无数据">—</dd>
            </dl>
          ))}
        </section>

        <div className="workspace-fill" aria-hidden="true" />

        <footer className="safety-footer">
          合成演示数据 · 系统不会自动发送任何内容
        </footer>
      </main>
    </div>
  );
}
