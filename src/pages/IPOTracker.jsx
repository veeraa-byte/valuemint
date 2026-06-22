import { useState, useMemo } from "react";
import { getTheme, GREEN, RED, AMBER, BLUE } from "../utils/theme";
import { ipos } from "../data/mockData";

export default function IPOTracker({ theme }) {
  const { dark } = theme;
  const t = getTheme(dark);
  const card = { background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14 };

  const [ipoFilter, setIpoFilter] = useState("all");

  const filtered = useMemo(() =>
    ipoFilter === "all" ? ipos : ipos.filter(i => i.status === ipoFilter),
    [ipoFilter]
  );

  return (
    <div style={{ padding: 18, maxWidth: 1100, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>🚀 IPO Tracker</div>
        <div style={{ display: "flex", gap: 6 }}>
          {[["all","All"],["open","Open Now"],["upcoming","Upcoming"],["listed","Listed"]].map(([v, l]) => (
            <button key={v} onClick={() => setIpoFilter(v)}
              style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${ipoFilter === v ? GREEN : t.border}`, background: ipoFilter === v ? GREEN : "transparent", color: ipoFilter === v ? "#000" : t.muted, fontSize: 12, cursor: "pointer", fontWeight: ipoFilter === v ? 700 : 400, transition: "all 0.2s" }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* IPO Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 14 }}>
        {filtered.map(ipo => (
          <div key={ipo.company}
            style={{ ...card, padding: 18, transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 32px #00000040"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>

            {/* Company Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: t.surface2, border: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  {ipo.logo}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: t.text }}>{ipo.company}</div>
                  <span style={{ background: `${BLUE}22`, color: BLUE, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{ipo.sector}</span>
                </div>
              </div>
              <div>
                {ipo.status === "open"     && <span style={{ background: `${GREEN}22`, color: GREEN,  padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>🟢 OPEN</span>}
                {ipo.status === "upcoming" && <span style={{ background: `${AMBER}22`, color: AMBER,  padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>⏳ UPCOMING</span>}
                {ipo.status === "listed"   && <span style={{ background: "#9c27b022", color: "#9c27b0", padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>✅ LISTED</span>}
              </div>
            </div>

            {/* Details Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
              {[
                ["Issue Price", `₹${ipo.price}`],
                ["Issue Size",  ipo.issue + " Cr"],
                ["Open Date",   ipo.open],
                ["Close Date",  ipo.close],
                ["Listing Date",ipo.listing],
                ["Subscription",ipo.sub || "—"],
              ].map(([l, v]) => (
                <div key={l} style={{ background: t.surface2, borderRadius: 8, padding: "7px 10px" }}>
                  <div style={{ fontSize: 10, color: t.muted, marginBottom: 2 }}>{l}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{v}</div>
                </div>
              ))}
            </div>

            {/* GMP / Listing Gain */}
            {ipo.status === "listed" ? (
              <div style={{ background: ipo.listingGain >= 0 ? `${GREEN}15` : `${RED}15`, borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 11, color: t.muted }}>Listing Price</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: t.text }}>₹{ipo.listingPrice}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: t.muted }}>Listing Gain</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: ipo.listingGain >= 0 ? GREEN : RED }}>
                    {ipo.listingGain >= 0 ? "+" : ""}{ipo.listingGain}%
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ background: t.surface2, borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 11, color: t.muted }}>GMP (Grey Market)</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: ipo.gmp > 0 ? GREEN : t.muted }}>
                    {ipo.gmp > 0 ? `+₹${ipo.gmp}` : "N/A"}
                  </div>
                </div>
                {ipo.gmp > 0 && (
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: t.muted }}>Est. Return</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: GREEN }}>
                      +{((ipo.gmp / ipo.price) * 100).toFixed(1)}%
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Button */}
            {ipo.status === "open" && (
              <button style={{ marginTop: 12, width: "100%", padding: "9px", borderRadius: 9, border: "none", background: `linear-gradient(135deg,#00a846,${GREEN})`, color: "#000", fontSize: 13, cursor: "pointer", fontWeight: 700 }}>
                Apply Now →
              </button>
            )}
            {ipo.status === "upcoming" && (
              <button style={{ marginTop: 12, width: "100%", padding: "9px", borderRadius: 9, border: `1px solid ${AMBER}`, background: "transparent", color: AMBER, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
                Set Reminder 🔔
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
} 
