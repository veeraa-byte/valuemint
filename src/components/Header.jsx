import Logo from "./Logo";

const GREEN = "#00c853", NAVY = "#0d1b2a", NAVY2 = "#1a2e44";
const NAVY3 = "#243b55", AMBER = "#ffab00";

export default function Header({ theme }) {
  const { dark, setDark, liveMode, setLiveMode } = theme;
  const border = dark ? "#1e3352" : "#dde3ee";

  return (
    <div style={{ background: `linear-gradient(135deg,${NAVY},${NAVY2})`, borderBottom: `1px solid ${border}`, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62, position: "sticky", top: 0, zIndex: 200, boxShadow: "0 4px 24px #00000040" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Logo size={46} />
        <div>
          <div>
            <span style={{ fontWeight: 900, fontSize: 22, color: "#e53935" }}>Value</span>
            <span style={{ fontWeight: 900, fontSize: 22, color: GREEN }}>Mint</span>
          </div>
          <div style={{ fontSize: 9, color: "#3d6b9e", letterSpacing: "0.12em", textTransform: "uppercase" }}>
            Insights Today · Wealth Tomorrow
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div onClick={() => setLiveMode(!liveMode)} style={{ display: "flex", alignItems: "center", gap: 6, background: `${NAVY3}cc`, borderRadius: 20, padding: "5px 14px", border: `1px solid ${border}`, cursor: "pointer" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: liveMode ? GREEN : AMBER, boxShadow: liveMode ? `0 0 8px ${GREEN}` : "" }}></div>
          <span style={{ fontSize: 12, color: liveMode ? GREEN : AMBER, fontWeight: 600 }}>{liveMode ? "LIVE" : "DEMO"}</span>
          <div style={{ width: 32, height: 17, borderRadius: 9, background: liveMode ? GREEN : "#1e3352", position: "relative", marginLeft: 4, transition: "background 0.3s" }}>
            <div style={{ position: "absolute", top: 2.5, left: liveMode ? 14 : 2.5, width: 12, height: 12, borderRadius: "50%", background: "#fff", transition: "left 0.3s" }}></div>
          </div>
        </div>
        <div onClick={() => setDark(!dark)} style={{ width: 34, height: 34, borderRadius: 9, background: NAVY3, border: `1px solid ${border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
          {dark ? "☀️" : "🌙"}
        </div>
      </div>
    </div>
  );
} 
