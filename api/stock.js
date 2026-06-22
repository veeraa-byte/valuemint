export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET");

  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: "Symbol required" });

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS?interval=1d&range=3mo`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
      }
    });

    const data = await response.json();
    const q    = data?.chart?.result?.[0];
    if (!q) return res.status(404).json({ error: "Stock not found" });

    const meta       = q.meta;
    const timestamps = q.timestamp;
    const closes     = q.indicators.quote[0].close;

    const validCloses  = closes.filter(Boolean);
    const currentPrice  = parseFloat((meta.regularMarketPrice || validCloses[validCloses.length - 1]).toFixed(2));
    const previousClose = parseFloat((meta.chartPreviousClose || meta.previousClose || validCloses[validCloses.length - 2]).toFixed(2));
    const change        = previousClose
      ? parseFloat(((currentPrice - previousClose) / previousClose * 100).toFixed(2))
      : 0;

    const chartData = timestamps.map((ts, i) => {
      const rawPrice = closes[i] ?? closes[i - 1];
      if (!rawPrice) return null;
      return {
        date:  new Date(ts * 1000).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        price: parseFloat(rawPrice.toFixed(2)),
      };
    }).filter(Boolean);

    return res.status(200).json({
      symbol:        meta.symbol,
      name:          meta.longName || symbol,
      price:         currentPrice,
      previousClose: previousClose,
      change:        change,
      w52h:          parseFloat(meta.fiftyTwoWeekHigh.toFixed(2)),
      w52l:          parseFloat(meta.fiftyTwoWeekLow.toFixed(2)),
      vol:           meta.regularMarketVolume,
      mcap:          meta.marketCap,
      chartData,
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}