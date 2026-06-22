import { useState, useMemo } from "react";
import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import Chip from "../components/Chip";
import { mfs } from "../data/mockData";

export default function MutualFunds({ theme }) {
  const { dark } = theme;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const [mfCat, setMfCat]   = useState("All");
  const [mfSort, setMfSort] = useState("ret1y");

  const cats = ["All", ...new Set(mfs.map(m => m.category))];
  const filtered = useMemo(() =>
    mfs.filter(m => mfCat === "All" || m.category === mfCat)
       .sort((a, b) => b[mfSort] - a[mfSort]),
    [mfCat, mfSort]
  );

  const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
  const riskColor = r =>
    r === "Very High" ? RED : r === "High" ? AMBER : r === "Moderately High" ? BLUE : r === "Moderate" ? "#9c27b0" : GREEN;

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <select value={mfCat} onChange={e => setMfCat(e.target.value)}
          style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={mfSort} onChange={e => setMfSort(e.target.value)}
          style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
          <option value="ret1y">Sort: 1Y Returns</option>
          <option value="ret3y">Sort: 3Y Returns</option>
          <option value="ret5y">Sort: 5Y Returns</option>
          <option value="aum">Sort: AUM</option>
        </select>
        <span style={{ fontSize: 12, color: t.muted }}>{filtered.length} funds</span>
      </div>

      {/* Fund Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12 }}>
        {filtered.map(m => (
          <div key={m.name} style={{ ...card, padding: 16, transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 32px ${GREEN}22`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ flex: 1, marginRight: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, lineHeight: 1.3, color: t.text }}>{m.name}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ background: `${BLUE}22`, color: BLUE, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{m.category}</span>
                  <span style={{ background: `${riskColor(m.risk)}22`, color: riskColor(m.risk), padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{m.risk}</span>
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 10, color: t.muted }}>NAV</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: t.text }}>₹{m.nav}</div>
                <div style={{ color: AMBER, fontSize: 13 }}>{stars(m.rating)}</div>
              </div>
            </div>

            {/* Returns Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6 }}>
              {[["1Y", m.ret1y], ["3Y", m.ret3y], ["5Y", m.ret5y], ["AUM", null]].map(([l, v], i) => (
                <div key={l} style={{ background: t.surface2, borderRadius: 8, padding: "7px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: t.muted, marginBottom: 2 }}>{l}</div>
                  {i < 3
                    ? <div style={{ fontSize: 13, fontWeight: 700, color: v >= 20 ? GREEN : v >= 12 ? AMBER : RED }}>{v}%</div>
                    : <div style={{ fontSize: 11, fontWeight: 700, color: t.text }}>{m.aum >= 10000 ? `${(m.aum / 10000).toFixed(1)}K` : m.aum.toLocaleString()} Cr</div>
                  }
                </div>
              ))}
            </div>

            <button style={{ marginTop: 12, width: "100%", padding: "8px", borderRadius: 8, border: `1px solid ${GREEN}`, background: "transparent", color: GREEN, fontSize: 12, cursor: "pointer", fontWeight: 600, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = GREEN; e.currentTarget.style.color = "#000"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = GREEN; }}>
              View Details →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
} 
