const GREEN = "#00c853";
const MUTED = "#5b7a9e";

const TABS = [
  { id: "screener",     icon: "⚡", label: "Screener" },
  { id: "chart",        icon: "📈", label: "Charts" },
  { id: "fundamentals", icon: "🔬", label: "Fundamentals" },
  { id: "portfolio",    icon: "💼", label: "Portfolio" },
  { id: "mf",           icon: "🏦", label: "Mutual Funds" },
  { id: "watchlist",    icon: "⭐", label: "Watchlist" },
  { id: "news",         icon: "📰", label: "News Feed" },
  { id: "ipo",          icon: "🚀", label: "IPO Tracker" },
];

export default function NavTabs({ nav }) {
  const { tab, setTab, watchlist } = nav;
  return (
    <div style={{ background: "#1a2e44", borderBottom: "1px solid #1e3352", padding: "0 16px", display: "flex", overflowX: "auto" }}>
      {TABS.map(t => (
        <button key={t.id} onClick={() => setTab(t.id)}
          style={{ padding: "11px 16px", border: "none", cursor: "pointer", fontSize: 12,
            fontWeight: tab === t.id ? 700 : 400, background: "transparent",
            color: tab === t.id ? GREEN : MUTED,
            borderBottom: tab === t.id ? `2.5px solid ${GREEN}` : "2.5px solid transparent",
            whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 5 }}>
          {t.icon} {t.label}
          {t.id === "watchlist" && watchlist.length > 0 && (
            <span style={{ background: GREEN, color: "#000", borderRadius: 10, padding: "0 5px", fontSize: 10, fontWeight: 700, marginLeft: 2 }}>
              {watchlist.length}
            </span>
          )}
        </button>
      ))}
    </div>
  );
} 
