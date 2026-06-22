import { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import { stocks } from "../data/mockData";
import { genChart } from "../utils/theme";

export default function Chart({ theme, nav }) {
  const { dark } = theme;
  const { selStock, setSelStock } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 16 };

  const chartData = useMemo(() => genChart(selStock.price, 60), [selStock.symbol]);
  const isUp = chartData[chartData.length - 1]?.price >= chartData[0]?.price;

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <select value={selStock.symbol} onChange={e => setSelStock(stocks.find(s => s.symbol === e.target.value))}
          style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
          {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} — {s.name}</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 10, marginBottom: 14 }}>
        {[
          ["LTP", `₹${selStock.price.toLocaleString("en-IN")}`, t.text],
          ["Change", `${selStock.change > 0 ? "+" : ""}${selStock.change}%`, selStock.change >= 0 ? GREEN : RED],
          ["52W High", `₹${selStock.w52h?.toLocaleString()}`, GREEN],
          ["52W Low", `₹${selStock.w52l?.toLocaleString()}`, RED],
          ["Volume", selStock.vol?.toLocaleString("en-IN"), t.text],
          ["Mkt Cap", `${(selStock.mcap / 100).toFixed(0)}K Cr`, t.text],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 11, color: t.muted, marginBottom: 3 }}>{l}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ ...card, marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: t.text }}>
          {selStock.symbol} · {selStock.name} · 60 Day Chart
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isUp ? GREEN : RED} stopOpacity={0.3} />
                <stop offset="95%" stopColor={isUp ? GREEN : RED} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: t.muted }} interval={8} />
            <YAxis tick={{ fontSize: 10, fill: t.muted }} domain={["auto", "auto"]} tickFormatter={v => `₹${v.toLocaleString()}`} />
            <Tooltip contentStyle={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }} formatter={v => [`₹${v.toLocaleString()}`, "Price"]} />
            <Area type="monotone" dataKey="price" stroke={isUp ? GREEN : RED} strokeWidth={2.5} fill="url(#cg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ ...card }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: t.text }}>Technical Indicators</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(155px,1fr))", gap: 10 }}>
          {[
            ["RSI (14)", "58.4", "Neutral", AMBER],
            ["MACD", "Bullish", "Signal crossover", GREEN],
            ["SMA 20", `₹${Math.round(selStock.price * 0.98).toLocaleString()}`, "Price above", GREEN],
            ["SMA 50", `₹${Math.round(selStock.price * 0.93).toLocaleString()}`, "Price above", GREEN],
            ["Bollinger Bands", "Middle Band", "Normal volatility", t.muted],
            ["Volume", "Average", "No significant spike", t.muted],
          ].map(([l, v, d, c]) => (
            <div key={l} style={{ background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 9, padding: "10px 12px" }}>
              <div style={{ fontSize: 11, color: t.muted }}>{l}</div>
              <div style={{ fontWeight: 700, color: c, fontSize: 14, margin: "3px 0 2px" }}>{v}</div>
              <div style={{ fontSize: 10, color: t.muted }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 
