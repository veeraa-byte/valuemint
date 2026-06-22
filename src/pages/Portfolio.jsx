import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { getTheme, GREEN, RED, AMBER, BLUE, PURPLE } from "../utils/theme";
import { portfolio } from "../data/mockData";

const PIE_COLORS = [GREEN, "#00897b", BLUE, AMBER, PURPLE];

export default function Portfolio({ theme }) {
  const { dark } = theme;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const totalInvested = portfolio.reduce((s, h) => s + h.qty * h.avg, 0);
  const totalCurrent  = portfolio.reduce((s, h) => s + h.qty * h.ltp, 0);
  const totalPnl      = totalCurrent - totalInvested;
  const pnlPct        = ((totalPnl / totalInvested) * 100).toFixed(2);
  const pieData       = portfolio.map(h => ({ name: h.symbol, value: Math.round(h.qty * h.ltp) }));

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: 16 }}>
        {[
          ["Total Invested",  `₹${Math.round(totalInvested).toLocaleString("en-IN")}`, t.text],
          ["Current Value",   `₹${Math.round(totalCurrent).toLocaleString("en-IN")}`,  t.text],
          ["Total P&L",       `${totalPnl >= 0 ? "+" : ""}₹${Math.round(totalPnl).toLocaleString("en-IN")}`, totalPnl >= 0 ? GREEN : RED],
          ["Returns",         `${pnlPct}%`, totalPnl >= 0 ? GREEN : RED],
          ["Holdings",        "5 Stocks",   BLUE],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 11, color: t.muted, marginBottom: 4 }}>{l}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: c }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>

        {/* Holdings Table */}
        <div style={{ ...card }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: t.surface2 }}>
                {["Symbol", "Qty", "Avg", "LTP", "Invested", "Current", "P&L", "Return"].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", color: t.muted, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${t.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {portfolio.map(h => {
                const inv = h.qty * h.avg;
                const cur = h.qty * h.ltp;
                const pnl = cur - inv;
                const ret = ((pnl / inv) * 100).toFixed(1);
                return (
                  <tr key={h.symbol} style={{ borderBottom: `1px solid ${t.border}` }}
                    onMouseEnter={e => e.currentTarget.style.background = t.surface2}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "9px 12px", fontWeight: 700, color: GREEN }}>{h.symbol}</td>
                    <td style={{ padding: "9px 12px", color: t.text }}>{h.qty}</td>
                    <td style={{ padding: "9px 12px", color: t.text }}>₹{h.avg.toLocaleString()}</td>
                    <td style={{ padding: "9px 12px", fontWeight: 600, color: t.text }}>₹{h.ltp.toLocaleString()}</td>
                    <td style={{ padding: "9px 12px", color: t.muted }}>₹{Math.round(inv).toLocaleString()}</td>
                    <td style={{ padding: "9px 12px", color: t.text }}>₹{Math.round(cur).toLocaleString()}</td>
                    <td style={{ padding: "9px 12px", color: pnl >= 0 ? GREEN : RED, fontWeight: 700 }}>
                      {pnl >= 0 ? "+" : ""}₹{Math.round(pnl).toLocaleString()}
                    </td>
                    <td style={{ padding: "9px 12px", color: pnl >= 0 ? GREEN : RED, fontWeight: 600 }}>
                      {ret > 0 ? "+" : ""}{ret}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Pie Chart */}
          <div style={{ ...card, padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: t.text }}>Allocation</div>
            <ResponsiveContainer width="100%" height={170}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} innerRadius={32}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, ""]} contentStyle={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {pieData.map((p, i) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11 }}>
                  <div style={{ width: 7, height: 7, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }}></div>
                  <span style={{ color: t.muted }}>{p.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sector Mix */}
          <div style={{ ...card, padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: t.text }}>Sector Mix</div>
            {[["IT", 45, BLUE], ["Banking", 28, AMBER], ["NBFC", 15, PURPLE], ["Energy", 12, GREEN]].map(([l, pct, c]) => (
              <div key={l} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 11, color: t.muted }}>{l}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: t.text }}>{pct}%</span>
                </div>
                <div style={{ height: 5, background: t.surface2, borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: c, borderRadius: 3 }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 
