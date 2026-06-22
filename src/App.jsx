import { useState } from "react";
import Header from "./components/Header";
import NavTabs from "./components/NavTabs";
import Screener from "./pages/Screener";
import Chart from "./pages/Chart";
import Fundamentals from "./pages/Fundamentals";
import Portfolio from "./pages/Portfolio";
import MutualFunds from "./pages/MutualFunds";
import Watchlist from "./pages/Watchlist";
import NewsFeed from "./pages/NewsFeed";
import IPOTracker from "./pages/IPOTracker";
import { stocks } from "./data/mockData";

export default function App() {
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState("screener");
  const [liveMode, setLiveMode] = useState(false);
  const [watchlist, setWatchlist] = useState(["TCS", "RELIANCE", "INFY"]);
  const [selStock, setSelStock] = useState(stocks[0]);

  const toggleWatch = (sym) =>
    setWatchlist((p) => p.includes(sym) ? p.filter((s) => s !== sym) : [...p, sym]);

  const theme = { dark, setDark, liveMode, setLiveMode };
  const nav   = { tab, setTab, selStock, setSelStock, watchlist, toggleWatch };

  return (
    <div style={{ background: dark ? "#07101c" : "#eef2f7", minHeight: "100vh" }}>
      <Header theme={theme} />
      <NavTabs nav={nav} />
      {tab === "screener"     && <Screener     theme={theme} nav={nav} />}
      {tab === "chart"        && <Chart        theme={theme} nav={nav} />}
      {tab === "fundamentals" && <Fundamentals theme={theme} nav={nav} />}
      {tab === "portfolio"    && <Portfolio    theme={theme} />}
      {tab === "mf"           && <MutualFunds  theme={theme} />}
      {tab === "watchlist"    && <Watchlist    theme={theme} nav={nav} />}
      {tab === "news"         && <NewsFeed     theme={theme} nav={nav} />}
      {tab === "ipo"          && <IPOTracker   theme={theme} />}
    </div>
  );
}