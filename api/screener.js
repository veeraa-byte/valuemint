const SYMBOLS = [
  // Large Cap - Nifty 50
  "RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK",
  "HINDUNILVR","ITC","SBIN","BHARTIARTL","KOTAKBANK",
  "LT","AXISBANK","ASIANPAINT","MARUTI","TITAN",
  "SUNPHARMA","ULTRACEMCO","BAJFINANCE","WIPRO","HCLTECH",
  "NESTLEIND","TECHM","POWERGRID","NTPC","ONGC",
  "TATAMOTORS","JSWSTEEL","TATASTEEL","ADANIENT","ADANIPORTS",
  "BAJAJFINSV","DIVISLAB","DRREDDY","EICHERMOT","GRASIM",
  "HEROMOTOCO","INDUSINDBK","M&M","CIPLA","COALINDIA",
  "BRITANNIA","BPCL","APOLLOHOSP","BAJAJ-AUTO","SBILIFE",
  "HDFCLIFE","PIDILITIND","TATACONSUM","VEDL","ZOMATO",
  // Mid Cap
  "DMART","GODREJCP","BERGEPAINT","MUTHOOTFIN","LUPIN",
  "BIOCON","AUROPHARMA","TORNTPHARM","JUBLFOOD","PAGEIND",
  "VOLTAS","HAVELLS","POLYCAB","ASTRAL","LALPATHLAB",
  "METROPOLIS","IPCALAB","ALKEM","GLAXO","PFIZER",
  "ABBOTINDIA","SANOFI","COLPAL","MARICO","DABUR",
  "EMAMILTD","GODREJIND","TATAELXSI","MPHASIS","LTTS",
  "PERSISTENT","COFORGE","SONACOMS","SCHAEFFLER","TIMKEN",
  "CUMMINSIND","THERMAX","GRINDWELL","SKF","FINEORG",
  // Small Cap & Others
  "IRCTC","IRFC","RAILTEL","RVNL","NBCC",
  "HUDCO","PFC","REC","SJVN","NHPC",
  "TATAPOWER","TORNTPOWER","ADANIGREEN","CESC","JSPL",
  "SAIL","NMDC","MOIL","HINDCOPPER","NALCO",
  "BANKBARODA","CANBK","UNIONBANK","IOBK","UCOBANK",
  "FEDERALBNK","IDFCFIRSTB","RBLBANK","KARNATAKA","DCBBANK",
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    // Fetch in batches of 10 to avoid rate limiting
    const batchSize = 10;
    const batches = [];
    for (let i = 0; i < SYMBOLS.length; i += batchSize) {
      batches.push(SYMBOLS.slice(i, i + batchSize));
    }

    const allResults = [];
    for (const batch of batches) {
      const batchResults = await Promise.allSettled(
        batch.map(async (sym) => {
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
              symbol:   sym,
              name:     meta.longName || meta.shortName || sym,
              price,
              change,
              w52h:     parseFloat((meta.fiftyTwoWeekHigh || 0).toFixed(2)),
              w52l:     parseFloat((meta.fiftyTwoWeekLow  || 0).toFixed(2)),
              vol:      meta.regularMarketVolume || 0,
              mcap:     meta.marketCap || 0,
              exchange: "NSE",
            };
          } catch { return null; }
        })
      );
      allResults.push(...batchResults);
      // Small delay between batches
      await new Promise(r => setTimeout(r, 200));
    }

    const stocks = allResults
      .filter(r => r.status === "fulfilled" && r.value)
      .map(r => r.value)
      .sort((a, b) => b.mcap - a.mcap);

    return res.status(200).json({ stocks, total: stocks.length });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}