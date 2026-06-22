import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import { stocks } from "../data/mockData";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Fundamentals({ theme, nav }) {
  const { dark } = theme;
  const { selStock, setSelStock } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 16 };

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 14 }}>
        <select value={selStock.symbol} onChange={e => setSelStock(stocks.find(s => s.symbol === e.target.value))}
          style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
          {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} — {s.name}</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>

        {/* Overview */}
        <div style={{ ...card, gridColumn: "1/-1" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: t.text }}>{selStock.name}</div>
              <div style={{ color: t.muted, fontSize: 13, marginTop: 2 }}>{selStock.symbol} · NSE · {selStock.sector}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: t.text }}>₹{selStock.price.toLocaleString("en-IN")}</div>
              <div style={{ color: selStock.change >= 0 ? GREEN : RED, fontWeight: 700, fontSize: 15 }}>
                {selStock.change >= 0 ? "+" : ""}{selStock.change}%
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(105px,1fr))", gap: 8 }}>
            {[
              ["P/E", selStock.pe],
              ["Industry P/E", selStock.industryPe],
              ["P/B", selStock.pb],
              ["EPS", `₹${selStock.eps}`],
              ["Div Yield", `${selStock.div}%`],
              ["Mkt Cap", `${(selStock.mcap / 100).toFixed(0)}K Cr`],
              ["EV/EBITDA", selStock.evEbitda || "N/A"],
              ["PEG", selStock.peg],
              ["Earn Yield", `${selStock.earningsYield}%`],
              ["Debt", `${(selStock.debt / 100).toFixed(0)}K Cr`],
            ].map(([l, v]) => (
              <div key={l} style={{ background: t.surface2, borderRadius: 8, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: t.muted, marginBottom: 2 }}>{l}</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: t.text }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Profitability */}
        <div style={{ ...card }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: t.text }}>Profitability</div>
          {[["ROE", selStock.roe, 20, 12], ["ROCE", selStock.roce, 20, 10], ["ROA", selStock.roa, 15, 8]].map(([l, v, g, a]) => (
            <div key={l} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 12, color: t.muted }}>{l}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: v >= g ? GREEN : v >= a ? AMBER : RED }}>{v}%</span>
              </div>
              <div style={{ height: 6, background: t.surface2, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${Math.min(v, 50) / 50 * 100}%`, background: v >= g ? GREEN : v >= a ? AMBER : RED, borderRadius: 3 }}></div>
              </div>
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
            {[
              ["Sales Growth", `${selStock.salesGrowth}%`, selStock.salesGrowth >= 15 ? GREEN : AMBER],
              ["PAT Growth", `${selStock.profitGrowth}%`, selStock.profitGrowth >= 20 ? GREEN : AMBER],
              ["Qtr Sales YoY", `${selStock.yoySalesQ}%`, selStock.yoySalesQ >= 10 ? GREEN : AMBER],
              ["Qtr PAT YoY", `${selStock.yoyProfitQ}%`, selStock.yoyProfitQ >= 15 ? GREEN : AMBER],
            ].map(([l, v, c]) => (
              <div key={l} style={{ background: t.surface2, borderRadius: 8, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: t.muted }}>{l}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: c, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Balance Sheet */}
        <div style={{ ...card }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: t.text }}>Balance Sheet & Risk</div>
          {[
            ["Debt to Equity", selStock.de, selStock.de > 2 ? RED : selStock.de > 0.5 ? AMBER : GREEN],
            ["Current Ratio", selStock.currentRatio || "N/A", selStock.currentRatio >= 2 ? GREEN : selStock.currentRatio >= 1 ? AMBER : RED],
            ["Interest Coverage", selStock.icr || "N/A", selStock.icr >= 5 ? GREEN : selStock.icr >= 2 ? AMBER : RED],
            ["Pledged %", `${selStock.pledged}%`, selStock.pledged === 0 ? GREEN : selStock.pledged < 5 ? AMBER : RED],
            ["Promoter Holding", `${selStock.promoter}%`, selStock.promoter >= 50 ? GREEN : selStock.promoter >= 30 ? AMBER : RED],
            ["Promoter Change", `${selStock.promoterChg > 0 ? "+" : ""}${selStock.promoterChg}%`, selStock.promoterChg > 0 ? GREEN : selStock.promoterChg < 0 ? RED : t.muted],
          ].map(([l, v, c]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: `1px solid ${t.border}` }}>
              <span style={{ fontSize: 12, color: t.muted }}>{l}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: c }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Analyst */}
        <div style={{ ...card, gridColumn: "1/-1" }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: t.text }}>Analyst Consensus</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[["Strong Buy", "32%", GREEN], ["Buy", "28%", "#84cc16"], ["Hold", "25%", AMBER], ["Sell", "10%", AMBER], ["Strong Sell", "5%", RED]].map(([l, p, c]) => (
              <div key={l} style={{ flex: 1, minWidth: 80, background: t.surface2, borderRadius: 10, padding: "12px 10px", textAlign: "center", border: `1px solid ${t.border}` }}>
                <div style={{ color: c, fontWeight: 800, fontSize: 20 }}>{p}</div>
                <div style={{ fontSize: 11, color: t.muted, marginTop: 3 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
} 
