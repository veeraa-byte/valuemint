import { useState, useEffect } from "react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { getTheme, GREEN, RED, AMBER, BLUE, genChart } from "../utils/theme";
import { stocks } from "../data/mockData";

export default function Watchlist({ theme, nav }) {
  const { dark, liveMode } = theme;
  const { watchlist, toggleWatch, setSelStock, setTab } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const [scriptInput, setScriptInput]     = useState("");
  const [error, setError]                 = useState("");
  const [success, setSuccess]             = useState("");
  const [suggestions, setSuggestions]     = useState([]);
  const [searching, setSearching]         = useState(false);

  const watchStocks = stocks.filter(s => watchlist.includes(s.symbol));

  // Search suggestions — local mock + live API
  useEffect(() => {
    if (scriptInput.length < 1) { setSuggestions([]); return; }

    // Always show local mock matches first
    const localMatches = stocks.filter(s =>
      !watchlist.includes(s.symbol) &&
      (s.symbol.includes(scriptInput.toUpperCase()) ||
       s.name.toLowerCase().includes(scriptInput.toLowerCase()))
    ).slice(0, 5);

    setSuggestions(localMatches);

    // Also search live API if in live mode
    if (liveMode && scriptInput.length >= 2) {
      setSearching(true);
      const timer = setTimeout(async () => {
        try {
          const r = await fetch(`/api/search?q=${scriptInput}`);
          const d = await r.json();
          if (Array.isArray(d)) {
            const liveMatches = d
              .filter(s => !watchlist.includes(s.symbol))
              .slice(0, 6)
              .map(s => ({
                symbol: s.symbol,
                name:   s.name,
                sector: s.exchange || "NSE",
                price:  null,
                change: null,
              }));
            // Merge local + live, remove duplicates
            const merged = [...localMatches];
            liveMatches.forEach(ls => {
              if (!merged.find(m => m.symbol === ls.symbol)) merged.push(ls);
            });
            setSuggestions(merged.slice(0, 8));
          }
        } catch {}
        setSearching(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [scriptInput, liveMode, watchlist]);

  const addScript = async (sym) => {
    const cleanSym = sym.trim().toUpperCase();

    // Check in mock stocks first
    const found = stocks.find(s => s.symbol === cleanSym || s.name.toLowerCase() === sym.toLowerCase());

    if (found) {
      if (watchlist.includes(found.symbol)) {
        setError(`${found.symbol} already in watchlist.`);
        setSuccess(""); return;
      }
      toggleWatch(found.symbol);
      setSuccess(`✓ ${found.symbol} added!`);
      setError(""); setScriptInput(""); setSuggestions([]);
      return;
    }

    // Try live API for unknown stocks
    if (liveMode) {
      try {
        const r = await fetch(`/api/stock?symbol=${cleanSym}`);
        const d = await r.json();
        if (d.price) {
          toggleWatch(cleanSym);
          setSuccess(`✓ ${cleanSym} added from NSE!`);
          setError(""); setScriptInput(""); setSuggestions([]);
          return;
        }
      } catch {}
    }

    setError(`"${sym}" not found. Try a valid NSE symbol.`);
    setSuccess("");
  };

  const handleSuggestionClick = (s) => {
    addScript(s.symbol);
  };

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>⭐ My Watchlist</div>
        <div style={{ fontSize: 13, color: t.muted, marginTop: 2 }}>
          {watchlist.length} script{watchlist.length !== 1 ? "s" : ""} tracked
        </div>
      </div>

      {/* Add Script Panel */}
      <div style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: GREEN }}>＋ Add Script</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
            <input
              value={scriptInput}
              onChange={e => { setScriptInput(e.target.value); setError(""); setSuccess(""); }}
              onKeyDown={e => { if (e.key === "Enter" && scriptInput.trim()) addScript(scriptInput.trim()); }}
              placeholder="Type symbol or company (e.g. INFY, Wipro, Dhan)..."
              style={{ width: "100%", padding: "9px 14px", borderRadius: 9, border: `1.5px solid ${scriptInput ? GREEN : t.border}`, background: t.surface2, color: t.text, fontSize: 13, outline: "none", boxSizing: "border-box" }}
            />
            {searching && (
              <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: t.muted }}>
                searching...
              </span>
            )}

            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: t.surface, border: `1px solid ${t.border}`, borderRadius: 10, zIndex: 200, overflow: "hidden", boxShadow: "0 8px 32px #00000060", marginTop: 4 }}>
                {suggestions.map(s => (
                  <div key={s.symbol} onClick={() => handleSuggestionClick(s)}
                    style={{ padding: "10px 14px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.border}` }}
                    onMouseEnter={e => e.currentTarget.style.background = t.surface2}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div>
                      <span style={{ fontWeight: 700, color: GREEN, fontSize: 13 }}>{s.symbol}</span>
                      <span style={{ color: t.muted, fontSize: 12, marginLeft: 8 }}>{s.name}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {s.price && (
                        <span style={{ fontSize: 12, fontWeight: 600, color: t.text }}>₹{s.price}</span>
                      )}
                      {s.change !== null && s.change !== undefined && (
                        <span style={{ fontSize: 11, color: s.change >= 0 ? GREEN : RED }}>
                          {s.change >= 0 ? "+" : ""}{s.change}%
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: GREEN, background: `${GREEN}18`, padding: "2px 8px", borderRadius: 10, fontWeight: 600 }}>
                        + Add
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => { if (scriptInput.trim()) addScript(scriptInput.trim()); }}
            style={{ padding: "9px 22px", borderRadius: 9, border: "none", background: `linear-gradient(135deg,#00a846,${GREEN})`, color: "#000", fontSize: 13, cursor: "pointer", fontWeight: 700, whiteSpace: "nowrap" }}>
            + Add Script
          </button>
        </div>

        {error   && <div style={{ marginTop: 8, color: RED,   fontSize: 12, fontWeight: 500 }}>⚠ {error}</div>}
        {success && <div style={{ marginTop: 8, color: GREEN, fontSize: 12, fontWeight: 600 }}>{success}</div>}

        {/* Quick Add */}
        <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: t.muted }}>Quick add:</span>
          {stocks.filter(s => !watchlist.includes(s.symbol)).slice(0, 6).map(s => (
            <span key={s.symbol} onClick={() => addScript(s.symbol)}
              style={{ background: t.surface2, border: `1px solid ${t.border}`, color: t.muted, padding: "3px 10px", borderRadius: 20, fontSize: 11, cursor: "pointer", fontWeight: 500 }}
              onMouseEnter={e => { e.currentTarget.style.color = GREEN; e.currentTarget.style.borderColor = GREEN; }}
              onMouseLeave={e => { e.currentTarget.style.color = t.muted; e.currentTarget.style.borderColor = t.border; }}>
              {s.symbol}
            </span>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {watchlist.length === 0 ? (
        <div style={{ ...card, padding: 60, textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⭐</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, color: t.text }}>Your watchlist is empty</div>
          <div style={{ color: t.muted, fontSize: 13 }}>Type a symbol above or use Quick Add to get started.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
          {watchStocks.map(s => {
            const cd = genChart(s.price, 14);
            const up = cd[cd.length - 1].price >= cd[0].price;
            return (
              <div key={s.symbol} style={{ ...card, padding: 16, position: "relative", transition: "transform 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "none"}>

                {/* Remove Button */}
                <button onClick={() => toggleWatch(s.symbol)}
                  style={{ position: "absolute", top: 10, right: 10, width: 26, height: 26, borderRadius: "50%", border: `1px solid ${t.border}`, background: t.surface2, color: RED, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}
                  onMouseEnter={e => { e.currentTarget.style.background = RED; e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = t.surface2; e.currentTarget.style.color = RED; }}>
                  ✕
                </button>

                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10, paddingRight: 28 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: GREEN }}>{s.symbol}</div>
                    <div style={{ color: t.muted, fontSize: 12, marginTop: 1 }}>{s.name}</div>
                    <span style={{ background: `${BLUE}22`, color: BLUE, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600, marginTop: 4, display: "inline-block" }}>
                      {s.sector}
                    </span>
                  </div>
                  <div style={{ marginLeft: "auto", textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: t.text }}>₹{s.price?.toLocaleString("en-IN")}</div>
                    <div style={{ color: s.change >= 0 ? GREEN : RED, fontWeight: 700, fontSize: 13 }}>
                      {s.change >= 0 ? "+" : ""}{s.change}%
                    </div>
                  </div>
                </div>

                {/* Mini Chart */}
                <ResponsiveContainer width="100%" height={60}>
                  <AreaChart data={cd}>
                    <defs>
                      <linearGradient id={`wg${s.symbol}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={up ? GREEN : RED} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={up ? GREEN : RED} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="price" stroke={up ? GREEN : RED} strokeWidth={2} fill={`url(#wg${s.symbol})`} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>

                {/* Key Ratios */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 10 }}>
                  {[["P/E", s.pe], ["ROE", `${s.roe}%`], ["Div", `${s.div}%`]].map(([l, v]) => (
                    <div key={l} style={{ background: t.surface2, borderRadius: 7, padding: "6px 8px", textAlign: "center" }}>
                      <div style={{ fontSize: 10, color: t.muted }}>{l}</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: t.text }}>{v}</div>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => { setSelStock(s); setTab("chart"); }}
                    style={{ flex: 1, padding: "7px", borderRadius: 8, border: `1px solid ${GREEN}`, background: "transparent", color: GREEN, fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                    📈 Chart
                  </button>
                  <button onClick={() => { setSelStock(s); setTab("fundamentals"); }}
                    style={{ flex: 1, padding: "7px", borderRadius: 8, border: `1px solid ${t.border}`, background: "transparent", color: t.muted, fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                    🔬 Fundamentals
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}