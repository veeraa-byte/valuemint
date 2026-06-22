import { useState, useMemo } from "react";
import { getTheme, GREEN, RED, AMBER } from "../utils/theme";
import { newsData } from "../data/mockData";
import { stocks } from "../data/mockData";

const TAGS = ["All","Market","Results","Sector","Macro","Corporate","Regulation","FMCG","Auto","Pharma"];

export default function NewsFeed({ theme, nav }) {
  const { dark } = theme;
  const { setSelStock, setTab } = nav;
  const t = getTheme(dark);

  const [newsTag, setNewsTag]   = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() =>
    newsTag === "All" ? newsData : newsData.filter(n => n.tag === newsTag),
    [newsTag]
  );

  const sentColor = s => s === "positive" ? GREEN : s === "negative" ? RED : AMBER;

  const fullContent = {
    1: "The Reserve Bank of India's Monetary Policy Committee voted unanimously to keep the repo rate unchanged at 6.5% for the seventh consecutive meeting. Governor Shaktikanta Das emphasized a cautious stance amid global uncertainties and domestic inflation pressures. The committee remains focused on withdrawal of accommodation to ensure inflation remains within the 4% target. Banking stocks showed muted reaction as the decision was widely expected by market participants.",
    2: "Reliance Industries reported a consolidated net profit of ₹18,951 crore for Q4 FY25, up 7.3% year-on-year, beating analyst estimates of ₹18,200 crore. Revenue from operations grew 11.4% to ₹2,40,890 crore. The Jio Platforms segment posted strong ARPU growth while Retail segment clocked record revenues. Chairman Mukesh Ambani highlighted the company's focus on new energy and digital businesses as future growth drivers.",
    3: "India's top IT companies including TCS, Infosys, and Wipro are facing increased scrutiny as US technology spending shows signs of slowdown. BFSI and retail verticals, which contribute significantly to Indian IT revenues, are witnessing budget cuts. Analysts have lowered their revenue growth estimates for FY26 to 6-8% from earlier projections of 8-10%. Deal wins remain healthy but ramp-ups are being delayed.",
    4: "Bajaj Finance Limited raised ₹8,000 crore through Non-Convertible Debentures at competitive coupon rates ranging from 7.85% to 8.10% across various tenures. The fundraise was oversubscribed within hours of opening, reflecting strong investor confidence. The proceeds will be used for onward lending and business expansion. The NBFC continues to maintain strong asset quality with GNPA below 1%.",
    5: "Maruti Suzuki India recorded its best-ever monthly sales volume in June 2025 at 2,10,454 units, surpassing the previous record of 2,05,000 units. The growth was driven by strong demand for compact SUVs like Brezza and Grand Vitara. Export volumes also hit a record at 32,000 units. The company expects festive season demand to further boost volumes in Q2 FY26.",
    6: "Sun Pharmaceutical Industries received approval from the US Food and Drug Administration for its generic version of a blockbuster dermatology drug. The drug has an estimated annual market size of $800 million in the US. Following the news, Sun Pharma stock hit a fresh 52-week high of ₹1,950 in intraday trade. The company now has over 120 ANDA filings pending with the USFDA.",
    7: "The Securities and Exchange Board of India proposed sweeping changes to the Futures & Options segment to curb excessive retail speculation. Key proposals include increasing minimum contract sizes, limiting weekly expiries, and mandating upfront premium collection. The move is expected to reduce F&O volumes by 30-40%. Retail traders expressed concerns while institutional players welcomed the regulatory clarity.",
    8: "The Nifty 50 index surged to a fresh all-time high of 24,850 points, driven by sustained foreign institutional investor buying for the eighth consecutive session. FIIs net bought equities worth ₹12,400 crore in a single session. Broader markets also participated with the Nifty Midcap 150 and Smallcap 250 indices hitting record highs. Analysts expect the rally to continue on the back of strong domestic macros.",
  };

  return (
    <div style={{ padding: 18, maxWidth: 960, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: t.text }}>📰 Market News Feed</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {TAGS.map(tag => (
            <button key={tag} onClick={() => setNewsTag(tag)}
              style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${newsTag === tag ? GREEN : t.border}`, background: newsTag === tag ? GREEN : "transparent", color: newsTag === tag ? "#000" : t.muted, fontSize: 12, cursor: "pointer", fontWeight: newsTag === tag ? 700 : 400 }}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* News List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(n => (
          <div key={n.id} onClick={() => setSelected(n)}
            style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 14, padding: 16, display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer", transition: "transform 0.15s, box-shadow 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateX(4px)"; e.currentTarget.style.boxShadow = `-4px 0 0 ${GREEN}`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: t.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0, border: `1px solid ${t.border}` }}>
              {n.img}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ background: `${n.tagColor}22`, color: n.tagColor, padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{n.tag}</span>
                <span style={{ fontSize: 11, color: sentColor(n.sentiment), fontWeight: 600 }}>● {n.sentiment}</span>
                <span style={{ fontSize: 11, color: t.muted, marginLeft: "auto" }}>{n.source} · {n.time}</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, marginBottom: 8, color: t.text }}>{n.title}</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {n.symbol.split(",").map(sym => (
                  <span key={sym} style={{ fontSize: 11, color: GREEN, background: `${GREEN}18`, padding: "2px 8px", borderRadius: 12, fontWeight: 600 }}>{sym}</span>
                ))}
              </div>
            </div>
            <div style={{ color: t.muted, fontSize: 18, flexShrink: 0 }}>›</div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div style={{ position: "fixed", inset: 0, background: "#00000080", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
          onClick={() => setSelected(null)}>
          <div style={{ background: t.surface, borderRadius: 18, padding: 28, maxWidth: 640, width: "100%", maxHeight: "85vh", overflowY: "auto", border: `1px solid ${t.border}` }}
            onClick={e => e.stopPropagation()}>

            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={{ background: `${selected.tagColor}22`, color: selected.tagColor, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{selected.tag}</span>
                <span style={{ fontSize: 12, color: sentColor(selected.sentiment), fontWeight: 600 }}>● {selected.sentiment}</span>
              </div>
              <button onClick={() => setSelected(null)}
                style={{ background: t.surface2, border: `1px solid ${t.border}`, borderRadius: "50%", width: 30, height: 30, cursor: "pointer", color: t.muted, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                ✕
              </button>
            </div>

            {/* Icon + Title */}
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: t.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0, border: `1px solid ${t.border}` }}>
                {selected.img}
              </div>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.4, color: t.text, marginBottom: 6 }}>{selected.title}</div>
                <div style={{ fontSize: 12, color: t.muted }}>{selected.source} · {selected.time}</div>
              </div>
            </div>

            {/* Full Content */}
            <div style={{ fontSize: 14, lineHeight: 1.8, color: t.text, marginBottom: 20, padding: "14px 16px", background: t.surface2, borderRadius: 10, border: `1px solid ${t.border}` }}>
              {fullContent[selected.id] || "Full article content loading..."}
            </div>

            {/* Related Stocks */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: t.muted, fontWeight: 600, marginBottom: 8 }}>RELATED STOCKS</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {selected.symbol.split(",").map(sym => {
                  const found = stocks.find(s => s.symbol === sym);
                  return (
                    <div key={sym} onClick={() => { if (found) { setSelStock(found); setTab("chart"); setSelected(null); } }}
                      style={{ background: t.surface2, border: `1px solid ${found ? GREEN : t.border}`, borderRadius: 10, padding: "8px 14px", cursor: found ? "pointer" : "default" }}>
                      <div style={{ fontWeight: 700, color: GREEN, fontSize: 13 }}>{sym}</div>
                      {found && <div style={{ fontSize: 11, color: found.change >= 0 ? GREEN : RED, fontWeight: 600 }}>{found.change >= 0 ? "+" : ""}{found.change}%</div>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: t.muted }}>Source: {selected.source}</span>
              <button onClick={() => setSelected(null)}
                style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: `linear-gradient(135deg,#00a846,${GREEN})`, color: "#000", fontSize: 13, cursor: "pointer", fontWeight: 700 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}