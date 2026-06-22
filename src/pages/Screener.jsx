import { useState, useMemo } from "react";
import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import Chip from "../components/Chip";
import { stocks, FILTER_GROUPS } from "../data/mockData";

const COLS = [
  { key:"symbol",       label:"Symbol" },
  { key:"price",        label:"Price" },
  { key:"mcap",         label:"Mkt Cap" },
  { key:"pe",           label:"P/E" },
  { key:"pb",           label:"P/B" },
  { key:"roe",          label:"ROE%" },
  { key:"roce",         label:"ROCE%" },
  { key:"salesGrowth",  label:"Sales Gr%" },
  { key:"profitGrowth", label:"PAT Gr%" },
  { key:"de",           label:"D/E" },
  { key:"div",          label:"Div%" },
  { key:"promoter",     label:"Promoter%" },
  { key:"ret3m",        label:"3M%" },
  { key:"ret6m",        label:"6M%" },
];

export default function Screener({ theme, nav }) {
  const { dark } = theme;
  const { setSelStock, setTab, watchlist, toggleWatch } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const [search, setSearch]               = useState("");
  const [sector, setSector]               = useState("All");
  const [activeFilters, setActiveFilters] = useState({});
  const [sortCol, setSortCol]             = useState("mcap");
  const [sortDir, setSortDir]             = useState(-1);
  const [showFilters, setShowFilters]     = useState(true);
  const [openGroups, setOpenGroups]       = useState(["Valuation", "Returns"]);

  const sectors      = ["All", ...new Set(stocks.map(s => s.sector))];
  const activeCount  = Object.values(activeFilters).filter(f => f.min !== "" || f.max !== "").length;

  const setFilter = (key, side, val) =>
    setActiveFilters(prev => ({ ...prev, [key]: { ...(prev[key] || { min: "", max: "" }), [side]: val } }));

  const clearFilter = key =>
    setActiveFilters(prev => { const n = { ...prev }; delete n[key]; return n; });

  const toggleGroup = g =>
    setOpenGroups(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const toggleSort = col => {
    if (sortCol === col) setSortDir(d => -d);
    else { setSortCol(col); setSortDir(-1); }
  };

  const filtered = useMemo(() => {
    let r = stocks.filter(s => {
      if (search && !s.symbol.includes(search.toUpperCase()) && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (sector !== "All" && s.sector !== sector) return false;
      for (const [k, v] of Object.entries(activeFilters)) {
        const sv = s[k];
        if (sv == null) continue;
        if (v.min !== "" && sv < parseFloat(v.min)) return false;
        if (v.max !== "" && sv > parseFloat(v.max)) return false;
      }
      return true;
    });
    r.sort((a, b) => {
      const av = a[sortCol] ?? -Infinity;
      const bv = b[sortCol] ?? -Infinity;
      return sortDir * (bv - av);
    });
    return r;
  }, [search, sector, activeFilters, sortCol, sortDir]);

  return (
    <div style={{ display: "flex", height: "calc(100vh - 114px)" }}>

      {/* Sidebar Filters */}
      {showFilters && (
        <div style={{ width: 236, flexShrink: 0, background: t.surface, borderRight: `1px solid ${t.border}`, overflowY: "auto" }}>
          <div style={{ padding: "10px 12px 8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: t.text }}>
              Filters {activeCount > 0 && (
                <span style={{ background: GREEN, color: "#000", borderRadius: 10, padding: "1px 7px", fontSize: 11, marginLeft: 4 }}>
                  {activeCount}
                </span>
              )}
            </span>
            {activeCount > 0 && (
              <button onClick={() => setActiveFilters({})} style={{ fontSize: 11, color: RED, background: "none", border: "none", cursor: "pointer" }}>
                Clear all
              </button>
            )}
          </div>

          {FILTER_GROUPS.map(g => (
            <div key={g.group}>
              <div onClick={() => toggleGroup(g.group)}
                style={{ padding: "7px 12px", display: "flex", justifyContent: "space-between", cursor: "pointer", borderTop: `1px solid ${t.border}`, background: openGroups.includes(g.group) ? t.surface2 : "transparent" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{g.group}</span>
                <span style={{ color: t.muted, fontSize: 10 }}>{openGroups.includes(g.group) ? "▲" : "▼"}</span>
              </div>
              {openGroups.includes(g.group) && g.filters.map(f => {
                const af = activeFilters[f.key];
                const active = af && (af.min !== "" || af.max !== "");
                return (
                  <div key={f.key} style={{ padding: "6px 12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontSize: 11, color: active ? GREEN : t.text, fontWeight: active ? 600 : 400 }}>
                        {f.label} <span style={{ color: t.muted, fontSize: 9 }}>({f.unit})</span>
                      </span>
                      {active && (
                        <button onClick={() => clearFilter(f.key)} style={{ fontSize: 10, color: t.muted, background: "none", border: "none", cursor: "pointer" }}>✕</button>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <input type="number" placeholder="Min" value={af?.min || ""}
                        onChange={e => setFilter(f.key, "min", e.target.value)}
                        style={{ width: "50%", padding: "3px 6px", borderRadius: 5, border: `1px solid ${active ? GREEN : t.border}`, background: t.surface2, color: t.text, fontSize: 11, outline: "none" }} />
                      <input type="number" placeholder="Max" value={af?.max || ""}
                        onChange={e => setFilter(f.key, "max", e.target.value)}
                        style={{ width: "50%", padding: "3px 6px", borderRadius: 5, border: `1px solid ${active ? GREEN : t.border}`, background: t.surface2, color: t.text, fontSize: 11, outline: "none" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: 14, minWidth: 0, background: t.bg }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={() => setShowFilters(!showFilters)}
            style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: showFilters ? GREEN : "transparent", color: showFilters ? "#000" : t.muted, fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
            ⚙ Filters
          </button>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search symbol or company..."
            style={{ flex: 1, minWidth: 140, padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13, outline: "none" }} />
          <select value={sector} onChange={e => setSector(e.target.value)}
            style={{ padding: "7px 10px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
            {sectors.map(s => <option key={s}>{s}</option>)}
          </select>
          <span style={{ fontSize: 12, color: t.muted, fontWeight: 600 }}>{filtered.length} stocks</span>
        </div>

        {/* Active Filter Pills */}
        {activeCount > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            {Object.entries(activeFilters).filter(([, v]) => v.min !== "" || v.max !== "").map(([key, range]) => {
              const fm = FILTER_GROUPS.flatMap(g => g.filters).find(f => f.key === key);
              return (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 4, background: `${GREEN}18`, color: GREEN, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
                  {fm?.label}: {range.min || "*"}–{range.max || "*"}{fm?.unit}
                  <button onClick={() => clearFilter(key)} style={{ background: "none", border: "none", cursor: "pointer", color: GREEN, padding: 0 }}>✕</button>
                </div>
              );
            })}
          </div>
        )}

        {/* Table */}
        <div style={{ ...card, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: t.surface2 }}>
                <th style={{ padding: "9px 10px", color: t.muted, fontWeight: 600, borderBottom: `1px solid ${t.border}`, fontSize: 11 }}>★</th>
                {COLS.map(c => (
                  <th key={c.key} onClick={() => toggleSort(c.key)}
                    style={{ padding: "9px 10px", textAlign: "left", color: sortCol === c.key ? GREEN : t.muted, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", borderBottom: `1px solid ${t.border}`, fontSize: 11 }}>
                    {c.label}{sortCol === c.key ? (sortDir === -1 ? " ▼" : " ▲") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={15} style={{ padding: 40, textAlign: "center", color: t.muted }}>No stocks match your filters.</td></tr>
              )}
              {filtered.map(s => (
                <tr key={s.symbol} style={{ borderBottom: `1px solid ${t.border}` }}
                  onMouseEnter={e => e.currentTarget.style.background = t.surface2}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "8px 10px" }}>
                    <span onClick={() => toggleWatch(s.symbol)}
                      style={{ cursor: "pointer", color: watchlist.includes(s.symbol) ? AMBER : t.muted, fontSize: 14 }}>
                      {watchlist.includes(s.symbol) ? "★" : "☆"}
                    </span>
                  </td>
                  <td style={{ padding: "8px 10px", cursor: "pointer" }} onClick={() => { setSelStock(s); setTab("chart"); }}>
                    <div style={{ fontWeight: 700, color: GREEN, fontSize: 12 }}>{s.symbol}</div>
                    <div style={{ color: t.muted, fontSize: 10 }}>{s.name.slice(0, 15)}{s.name.length > 15 ? "…" : ""}</div>
                  </td>
                  <td style={{ padding: "8px 10px", fontWeight: 700, color: t.text }}>₹{s.price.toLocaleString("en-IN")}</td>
                  <td style={{ padding: "8px 10px", color: t.muted, fontSize: 11 }}>{s.mcap >= 100000 ? `${(s.mcap / 100000).toFixed(1)}L` : `${(s.mcap / 100).toFixed(0)}K`} Cr</td>
                  <td style={{ padding: "8px 10px", color: s.pe > s.industryPe ? RED : GREEN, fontWeight: 600 }}>{s.pe}</td>
                  <td style={{ padding: "8px 10px", color: t.text }}>{s.pb}</td>
                  <td style={{ padding: "8px 10px", color: s.roe >= 20 ? GREEN : s.roe >= 12 ? AMBER : RED, fontWeight: 600 }}>{s.roe}%</td>
                  <td style={{ padding: "8px 10px", color: s.roce >= 20 ? GREEN : s.roce >= 10 ? AMBER : RED }}>{s.roce}%</td>
                  <td style={{ padding: "8px 10px", color: s.salesGrowth >= 15 ? GREEN : s.salesGrowth >= 8 ? AMBER : RED }}>{s.salesGrowth}%</td>
                  <td style={{ padding: "8px 10px", color: s.profitGrowth >= 20 ? GREEN : s.profitGrowth >= 10 ? AMBER : RED }}>{s.profitGrowth}%</td>
                  <td style={{ padding: "8px 10px", color: s.de > 2 ? RED : s.de > 0.5 ? AMBER : GREEN }}>{s.de}</td>
                  <td style={{ padding: "8px 10px", color: s.div >= 2 ? GREEN : t.muted }}>{s.div > 0 ? `${s.div}%` : "—"}</td>
                  <td style={{ padding: "8px 10px", color: t.text }}>{s.promoter > 0 ? `${s.promoter}%` : "—"}</td>
                  <td style={{ padding: "8px 10px", color: s.ret3m >= 5 ? GREEN : s.ret3m >= 0 ? AMBER : RED, fontWeight: 600 }}>{s.ret3m > 0 ? "+" : ""}{s.ret3m}%</td>
                  <td style={{ padding: "8px 10px", color: s.ret6m >= 10 ? GREEN : s.ret6m >= 0 ? AMBER : RED }}>{s.ret6m > 0 ? "+" : ""}{s.ret6m}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 16, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
          {[[GREEN, "Good"], [AMBER, "Average"], [RED, "Weak"]].map(([c, l]) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: t.muted }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: c }}></div>{l}
            </div>
          ))}
          <span style={{ fontSize: 11, color: t.muted }}>· Click ☆ to watchlist · Click symbol for chart</span>
        </div>
      </div>
    </div>
  );
}