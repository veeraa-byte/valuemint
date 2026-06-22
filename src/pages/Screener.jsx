import { useState, useMemo, useEffect, useCallback } from "react";
import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import { stocks as mockStocks, FILTER_GROUPS } from "../data/mockData";

const COLS = [
  { key:"symbol",  label:"Symbol" },
  { key:"price",   label:"Price" },
  { key:"change",  label:"Change%" },
  { key:"mcap",    label:"Mkt Cap" },
  { key:"w52h",    label:"52W High" },
  { key:"w52l",    label:"52W Low" },
  { key:"vol",     label:"Volume" },
];

export default function Screener({ theme, nav }) {
  const { dark, liveMode } = theme;
  const { setSelStock, setTab, watchlist, toggleWatch } = nav;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const [search, setSearch]           = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching]     = useState(false);
  const [liveStocks, setLiveStocks]   = useState([]);
  const [loading, setLoading]         = useState(false);
  const [sortCol, setSortCol]         = useState("mcap");
  const [sortDir, setSortDir]         = useState(-1);
  const [activeFilters, setActiveFilters] = useState({});
  const [showFilters, setShowFilters] = useState(true);
  const [openGroups, setOpenGroups]   = useState(["Valuation","Returns"]);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch live screener data
  const fetchLiveData = useCallback(async () => {
    if (!liveMode) return;
    setLoading(true);
    try {
      const r    = await fetch("/api/screener");
      const data = await r.json();
      if (data.stocks) {
        setLiveStocks(data.stocks);
        setLastUpdated(new Date().toLocaleTimeString("en-IN"));
      }
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [liveMode]);

  useEffect(() => {
    fetchLiveData();
    // Auto-refresh every 60 seconds in live mode
    if (liveMode) {
      const interval = setInterval(fetchLiveData, 60000);
      return () => clearInterval(interval);
    }
  }, [liveMode, fetchLiveData]);

  // Search NSE/BSE stocks by name
  useEffect(() => {
    if (!search || search.length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      if (!liveMode) return;
      setSearching(true);
      try {
        const r = await fetch(`/api/search?q=${search}`);
        const d = await r.json();
        setSearchResults(d.slice(0, 8));
      } catch { setSearchResults([]); }
      setSearching(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, liveMode]);

  const displayStocks = liveMode && liveStocks.length > 0 ? liveStocks : mockStocks;

  const setFilter = (key, side, val) =>
    setActiveFilters(prev => ({ ...prev, [key]: { ...(prev[key] || { min:"", max:"" }), [side]: val } }));
  const clearFilter = key =>
    setActiveFilters(prev => { const n={...prev}; delete n[key]; return n; });
  const toggleGroup = g =>
    setOpenGroups(prev => prev.includes(g) ? prev.filter(x=>x!==g) : [...prev,g]);
  const toggleSort  = col => {
    if (sortCol===col) setSortDir(d=>-d);
    else { setSortCol(col); setSortDir(-1); }
  };

  const activeCount = Object.values(activeFilters).filter(f=>f.min!==""||f.max!=="").length;

  const filtered = useMemo(() => {
    let r = displayStocks.filter(s => {
      if (search && !s.symbol?.includes(search.toUpperCase()) && !s.name?.toLowerCase().includes(search.toLowerCase())) return false;
      for (const [k,v] of Object.entries(activeFilters)) {
        const sv = s[k]; if (sv==null) continue;
        if (v.min!==""&&sv<parseFloat(v.min)) return false;
        if (v.max!==""&&sv>parseFloat(v.max)) return false;
      }
      return true;
    });
    r.sort((a,b)=>{
      const av=a[sortCol]??-Infinity, bv=b[sortCol]??-Infinity;
      return sortDir*(bv-av);
    });
    return r;
  }, [displayStocks, search, activeFilters, sortCol, sortDir]);

  const fmtMcap = v => {
    if (!v) return "—";
    if (v >= 1e12) return `₹${(v/1e12).toFixed(2)}L Cr`;
    if (v >= 1e7)  return `₹${(v/1e7).toFixed(0)} Cr`;
    return `₹${v.toLocaleString()}`;
  };

  const fmtVol = v => {
    if (!v) return "—";
    if (v >= 1e7) return `${(v/1e7).toFixed(2)} Cr`;
    if (v >= 1e5) return `${(v/1e5).toFixed(2)} L`;
    return v.toLocaleString();
  };

  return (
    <div style={{ display:"flex", height:"calc(100vh - 114px)" }}>

      {/* Filter Sidebar */}
      {showFilters && (
        <div style={{ width:236, flexShrink:0, background:t.surface, borderRight:`1px solid ${t.border}`, overflowY:"auto" }}>
          <div style={{ padding:"10px 12px 8px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontWeight:700, fontSize:13, color:t.text }}>
              Filters {activeCount>0&&<span style={{ background:GREEN, color:"#000", borderRadius:10, padding:"1px 7px", fontSize:11, marginLeft:4 }}>{activeCount}</span>}
            </span>
            {activeCount>0&&<button onClick={()=>setActiveFilters({})} style={{ fontSize:11, color:RED, background:"none", border:"none", cursor:"pointer" }}>Clear all</button>}
          </div>
          {FILTER_GROUPS.map(g=>(
            <div key={g.group}>
              <div onClick={()=>toggleGroup(g.group)} style={{ padding:"7px 12px", display:"flex", justifyContent:"space-between", cursor:"pointer", borderTop:`1px solid ${t.border}`, background:openGroups.includes(g.group)?t.surface2:"transparent" }}>
                <span style={{ fontSize:11, fontWeight:700, color:t.muted, textTransform:"uppercase", letterSpacing:"0.06em" }}>{g.group}</span>
                <span style={{ color:t.muted, fontSize:10 }}>{openGroups.includes(g.group)?"▲":"▼"}</span>
              </div>
              {openGroups.includes(g.group)&&g.filters.map(f=>{
                const af=activeFilters[f.key]; const active=af&&(af.min!==""||af.max!=="");
                return(
                  <div key={f.key} style={{ padding:"6px 12px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                      <span style={{ fontSize:11, color:active?GREEN:t.text, fontWeight:active?600:400 }}>{f.label} <span style={{ color:t.muted, fontSize:9 }}>({f.unit})</span></span>
                      {active&&<button onClick={()=>clearFilter(f.key)} style={{ fontSize:10, color:t.muted, background:"none", border:"none", cursor:"pointer" }}>✕</button>}
                    </div>
                    <div style={{ display:"flex", gap:4 }}>
                      <input type="number" placeholder="Min" value={af?.min||""} onChange={e=>setFilter(f.key,"min",e.target.value)}
                        style={{ width:"50%", padding:"3px 6px", borderRadius:5, border:`1px solid ${active?GREEN:t.border}`, background:t.surface2, color:t.text, fontSize:11, outline:"none" }}/>
                      <input type="number" placeholder="Max" value={af?.max||""} onChange={e=>setFilter(f.key,"max",e.target.value)}
                        style={{ width:"50%", padding:"3px 6px", borderRadius:5, border:`1px solid ${active?GREEN:t.border}`, background:t.surface2, color:t.text, fontSize:11, outline:"none" }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Main */}
      <div style={{ flex:1, overflowY:"auto", padding:14, minWidth:0, background:t.bg }}>

        {/* Toolbar */}
        <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap", alignItems:"center" }}>
          <button onClick={()=>setShowFilters(!showFilters)}
            style={{ padding:"6px 12px", borderRadius:8, border:`1px solid ${t.border}`, background:showFilters?GREEN:"transparent", color:showFilters?"#000":t.muted, fontSize:12, cursor:"pointer", fontWeight:600 }}>
            ⚙ Filters
          </button>

          {/* Search with live suggestions */}
          <div style={{ flex:1, minWidth:200, position:"relative" }}>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder={liveMode ? "Search any NSE/BSE stock..." : "Search symbol or company..."}
              style={{ width:"100%", padding:"7px 12px", borderRadius:8, border:`1px solid ${search?GREEN:t.border}`, background:t.surface, color:t.text, fontSize:13, outline:"none", boxSizing:"border-box" }}/>
            {searching && <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", fontSize:11, color:t.muted }}>searching...</span>}

            {/* Live search dropdown */}
            {liveMode && searchResults.length>0 && (
              <div style={{ position:"absolute", top:"100%", left:0, right:0, background:t.surface, border:`1px solid ${t.border}`, borderRadius:10, zIndex:100, boxShadow:"0 8px 32px #00000060", marginTop:4, overflow:"hidden" }}>
                {searchResults.map(s=>(
                  <div key={s.symbol} onClick={async()=>{
                    setSearch(s.symbol);
                    setSearchResults([]);
                    // Fetch this stock and navigate to chart
                    try {
                      const r = await fetch(`/api/stock?symbol=${s.symbol}`);
                      const d = await r.json();
                      if (d.price) { setSelStock({...s, ...d}); setTab("chart"); }
                    } catch {}
                  }}
                    style={{ padding:"10px 14px", cursor:"pointer", display:"flex", justifyContent:"space-between", borderBottom:`1px solid ${t.border}` }}
                    onMouseEnter={e=>e.currentTarget.style.background=t.surface2}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <div>
                      <span style={{ fontWeight:700, color:GREEN, fontSize:13 }}>{s.symbol}</span>
                      <span style={{ color:t.muted, fontSize:12, marginLeft:8 }}>{s.name}</span>
                    </div>
                    <span style={{ fontSize:11, color:BLUE, background:`${BLUE}22`, padding:"2px 8px", borderRadius:10 }}>{s.exchange}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Refresh button */}
          {liveMode && (
            <button onClick={fetchLiveData} disabled={loading}
              style={{ padding:"6px 14px", borderRadius:8, border:`1px solid ${GREEN}`, background:"transparent", color:GREEN, fontSize:12, cursor:"pointer", fontWeight:600 }}>
              {loading ? "⟳ Loading..." : "⟳ Refresh"}
            </button>
          )}

          <span style={{ fontSize:12, color:t.muted, fontWeight:600 }}>{filtered.length} stocks</span>
          {lastUpdated && <span style={{ fontSize:11, color:t.muted }}>Updated: {lastUpdated}</span>}
        </div>

        {/* Live mode banner */}
        {liveMode && loading && (
          <div style={{ background:`${GREEN}15`, border:`1px solid ${GREEN}33`, borderRadius:10, padding:"10px 14px", marginBottom:12, display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:12, height:12, border:`2px solid ${GREEN}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 0.8s linear infinite" }}></div>
            <span style={{ fontSize:13, color:GREEN, fontWeight:600 }}>Fetching live NSE prices for all stocks...</span>
          </div>
        )}

        {/* Table */}
        <div style={{ ...card, overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:t.surface2 }}>
                <th style={{ padding:"9px 10px", color:t.muted, fontWeight:600, borderBottom:`1px solid ${t.border}`, fontSize:11 }}>★</th>
                {COLS.map(c=>(
                  <th key={c.key} onClick={()=>toggleSort(c.key)}
                    style={{ padding:"9px 10px", textAlign:"left", color:sortCol===c.key?GREEN:t.muted, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap", borderBottom:`1px solid ${t.border}`, fontSize:11 }}>
                    {c.label}{sortCol===c.key?(sortDir===-1?" ▼":" ▲"):""}
                  </th>
                ))}
                {!liveMode && <th style={{ padding:"9px 10px", color:t.muted, fontSize:11, borderBottom:`1px solid ${t.border}` }}>ROE%</th>}
                {!liveMode && <th style={{ padding:"9px 10px", color:t.muted, fontSize:11, borderBottom:`1px solid ${t.border}` }}>D/E</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0&&(
                <tr><td colSpan={10} style={{ padding:40, textAlign:"center", color:t.muted }}>
                  {loading ? "Loading live data..." : "No stocks found."}
                </td></tr>
              )}
              {filtered.map(s=>(
                <tr key={s.symbol} style={{ borderBottom:`1px solid ${t.border}` }}
                  onMouseEnter={e=>e.currentTarget.style.background=t.surface2}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{ padding:"8px 10px" }}>
                    <span onClick={()=>toggleWatch(s.symbol)}
                      style={{ cursor:"pointer", color:watchlist.includes(s.symbol)?AMBER:t.muted, fontSize:14 }}>
                      {watchlist.includes(s.symbol)?"★":"☆"}
                    </span>
                  </td>
                  <td style={{ padding:"8px 10px", cursor:"pointer" }} onClick={()=>{ setSelStock(s); setTab("chart"); }}>
                    <div style={{ fontWeight:700, color:GREEN, fontSize:12 }}>{s.symbol}</div>
                    <div style={{ color:t.muted, fontSize:10 }}>{s.name?.slice(0,18)}{s.name?.length>18?"…":""}</div>
                  </td>
                  <td style={{ padding:"8px 10px", fontWeight:700, color:t.text }}>₹{s.price?.toLocaleString("en-IN")}</td>
                  <td style={{ padding:"8px 10px", fontWeight:700, color:(s.change??0)>=0?GREEN:RED }}>
                    {(s.change??0)>=0?"+":""}{s.change?.toFixed(2)??"—"}%
                  </td>
                  <td style={{ padding:"8px 10px", color:t.muted, fontSize:11 }}>{fmtMcap(s.mcap)}</td>
                  <td style={{ padding:"8px 10px", color:GREEN }}>{s.w52h?`₹${s.w52h?.toLocaleString()}`:"—"}</td>
                  <td style={{ padding:"8px 10px", color:RED }}>{s.w52l?`₹${s.w52l?.toLocaleString()}`:"—"}</td>
                  <td style={{ padding:"8px 10px", color:t.muted, fontSize:11 }}>{fmtVol(s.vol)}</td>
                  {!liveMode&&<td style={{ padding:"8px 10px", color:(s.roe??0)>=20?GREEN:(s.roe??0)>=12?AMBER:RED }}>{s.roe??"-"}%</td>}
                  {!liveMode&&<td style={{ padding:"8px 10px", color:(s.de??0)>2?RED:(s.de??0)>0.5?AMBER:GREEN }}>{s.de??"-"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display:"flex", gap:16, marginTop:8, flexWrap:"wrap", alignItems:"center" }}>
          {[[GREEN,"Good"],[AMBER,"Average"],[RED,"Weak"]].map(([c,l])=>(
            <div key={l} style={{ display:"flex", alignItems:"center", gap:4, fontSize:11, color:t.muted }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:c }}></div>{l}
            </div>
          ))}
          <span style={{ fontSize:11, color:t.muted }}>
            · {liveMode ? "🟢 Live NSE/BSE data · Search any stock" : "⚠ Demo mode — toggle LIVE for real data"}
          </span>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}