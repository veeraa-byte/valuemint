import { useMemo, useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getTheme, GREEN, RED, AMBER, BLUE, genChart } from "../utils/theme";
import { stocks } from "../data/mockData";

export default function Chart({ theme, nav }) {
  const { dark, liveMode } = theme;
  const { selStock, setSelStock } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 16 };

  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  // Fetch live data when liveMode is ON or stock changes
  useEffect(() => {
    if (!liveMode) { setLiveData(null); return; }
    setLoading(true);
    setError("");
    fetch(`/api/stock?symbol=${selStock.symbol}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) { setError(d.error); setLiveData(null); }
        else setLiveData(d);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch live data");
        setLoading(false);
      });
  }, [selStock.symbol, liveMode]);

  const mockChart   = useMemo(() => genChart(selStock.price, 60), [selStock.symbol]);
  const displayPrice  = liveData?.price    ?? selStock.price;
  const displayChange = liveData?.change   ?? selStock.change;
  const displayW52h   = liveData?.w52h     ?? selStock.w52h;
  const displayW52l   = liveData?.w52l     ?? selStock.w52l;
  const displayVol    = liveData?.vol      ?? selStock.vol;
  const displayChart  = liveData?.chartData ?? mockChart;
  const isUp          = displayChange >= 0;

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>

      {/* Stock Selector */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <select value={selStock.symbol}
          onChange={e => { setSelStock(stocks.find(s => s.symbol === e.target.value)); setLiveData(null); }}
          style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 13 }}>
          {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} — {s.name}</option>)}
        </select>

        {/* Live / Demo badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 20, padding: "5px 12px" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: liveMode ? GREEN : AMBER, boxShadow: liveMode ? `0 0 6px ${GREEN}` : "" }}></div>
          <span style={{ fontSize: 12, color: liveMode ? GREEN : AMBER, fontWeight: 600 }}>
            {liveMode ? "LIVE NSE Data" : "Demo Data"}
          </span>
        </div>

        {loading && (
          <span style={{ fontSize: 12, color: t.muted, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ display: "inline-block", width: 14, height: 14, border: `2px solid ${GREEN}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></span>
            Fetching live data...
          </span>
        )}
        {error && <span style={{ fontSize: 12, color: RED }}>⚠ {error} — showing demo data</span>}
      </div>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 10, marginBottom: 14 }}>
        {[
          ["LTP",      `₹${displayPrice.toLocaleString("en-IN")}`,  t.text],
          ["Change",   `${displayChange > 0 ? "+" : ""}${displayChange}%`, isUp ? GREEN : RED],
          ["52W High", `₹${displayW52h?.toLocaleString() ?? "—"}`,  GREEN],
          ["52W Low",  `₹${displayW52l?.toLocaleString() ?? "—"}`,  RED],
          ["Volume",   displayVol?.toLocaleString("en-IN") ?? "—",  t.text],
          ["Mkt Cap",  `${(selStock.mcap / 100).toFixed(0)}K Cr`,   t.text],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, padding: "10px 12px" }}>
            <div style={{ fontSize: 11, color: t.muted, marginBottom: 3 }}>{l}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div style={{ ...card, marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: t.text }}>
            {selStock.symbol} · {selStock.name} · {liveMode ? "3 Month Live Chart" : "60 Day Demo Chart"}
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: isUp ? GREEN : RED }}>
            {displayChange > 0 ? "▲" : "▼"} {Math.abs(displayChange)}%
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={displayChart}>
            <defs>
              <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={isUp ? GREEN : RED} stopOpacity={0.3} />
                <stop offset="95%" stopColor={isUp ? GREEN : RED} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: t.muted }} interval={8} />
            <YAxis tick={{ fontSize: 10, fill: t.muted }} domain={["auto","auto"]} tickFormatter={v => `₹${v.toLocaleString()}`} />
            <Tooltip
              contentStyle={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 12 }}
              formatter={v => [`₹${v.toLocaleString()}`, "Price"]} />
            <Area type="monotone" dataKey="price" stroke={isUp ? GREEN : RED} strokeWidth={2.5} fill="url(#cg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Technical Indicators */}
      <div style={{ ...card }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: t.text }}>Technical Indicators</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(155px,1fr))", gap: 10 }}>
          {[
            ["RSI (14)",       "58.4",                                          "Neutral",        AMBER],
            ["MACD",           "Bullish",                                       "Signal crossover",GREEN],
            ["SMA 20",         `₹${Math.round(displayPrice * 0.98).toLocaleString()}`, "Price above SMA", GREEN],
            ["SMA 50",         `₹${Math.round(displayPrice * 0.93).toLocaleString()}`, "Price above SMA", GREEN],
            ["Bollinger Bands","Middle Band",                                   "Normal volatility",t.muted],
            ["Volume",         "Average",                                       "No significant spike",t.muted],
          ].map(([l, v, d, c]) => (
            <div key={l} style={{ background: t.surface2, border: `1px solid ${t.border}`, borderRadius: 9, padding: "10px 12px" }}>
              <div style={{ fontSize: 11, color: t.muted }}>{l}</div>
              <div style={{ fontWeight: 700, color: c, fontSize: 14, margin: "3px 0 2px" }}>{v}</div>
              <div style={{ fontSize: 10, color: t.muted }}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Spin animation */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}