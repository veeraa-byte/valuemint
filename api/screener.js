// Full NSE stock list - top 50 stocks
const SYMBOLS = [
  "RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK",
  "HINDUNILVR","ITC","SBIN","BHARTIARTL","KOTAKBANK",
  "LT","AXISBANK","ASIANPAINT","MARUTI","TITAN",
  "SUNPHARMA","ULTRACEMCO","BAJFINANCE","WIPRO","HCLTECH",
  "NESTLEIND","TECHM","POWERGRID","NTPC","ONGC",
  "TATAMOTORS","JSWSTEEL","TATASTEEL","ADANIENT","ADANIPORTS",
  "BAJAJFINSV","DIVISLAB","DRREDDY","EICHERMOT","GRASIM",
  "HEROMOTOCO","INDUSINDBK","M&M","CIPLA","COALINDIA",
  "BRITANNIA","BPCL","APOLLOHOSP","BAJAJ-AUTO","SBILIFE",
  "HDFCLIFE","PIDILITIND","TATACONSUM","VEDL","ZOMATO"
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const { search, sector } = req.query;

  try {
    // Fetch all stocks in parallel
    const results = await Promise.allSettled(
      SYMBOLS.map(async (sym) => {
        try {
          const url = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}.NS?interval=1d&range=5d`;
          const r   = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" }
          });
          const d    = await r.json();
          const meta = d?.chart?.result?.[0]?.meta;
          const closes = d?.chart?.result?.[0]?.indicators?.quote?.[0]?.close?.filter(Boolean) || [];
          if (!meta || !meta.regularMarketPrice) return null;

          const price         = parseFloat(meta.regularMarketPrice.toFixed(2));
          const previousClose = parseFloat((meta.chartPreviousClose || meta.previousClose || closes[closes.length - 2] || price).toFixed(2));
          const change        = parseFloat(((price - previousClose) / previousClose * 100).toFixed(2));

          return {
            symbol:  sym,
            name:    meta.longName || meta.shortName || sym,
            price,
            change,
            w52h:    parseFloat((meta.fiftyTwoWeekHigh || 0).toFixed(2)),
            w52l:    parseFloat((meta.fiftyTwoWeekLow  || 0).toFixed(2)),
            vol:     meta.regularMarketVolume || 0,
            mcap:    meta.marketCap || 0,
            exchange:"NSE",
          };
        } catch { return null; }
      })
    );

    const stocks = results
      .filter(r => r.status === "fulfilled" && r.value)
      .map(r => r.value)
      .sort((a, b) => b.mcap - a.mcap);

    return res.status(200).json({ stocks, total: stocks.length });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}