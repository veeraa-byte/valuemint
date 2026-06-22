export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET");

  const { symbol } = req.query;
  if (!symbol) return res.status(400).json({ error: "Symbol required" });

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS?interval=1d&range=3mo`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json",
      }
    });

    const data = await response.json();
    const q = data?.chart?.result?.[0];
    if (!q) return res.status(404).json({ error: "Stock not found" });

    const meta       = q.meta;
    const timestamps = q.timestamp;
    const closes     = q.indicators.quote[0].close;

    const chartData = timestamps.map((ts, i) => ({
      date:  new Date(ts * 1000).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      price: Math.round(closes[i] ?? closes[i - 1]),
    })).filter(d => d.price);

    return res.status(200).json({
      symbol:        meta.symbol,
      price:         Math.round(meta.regularMarketPrice),
      previousClose: Math.round(meta.previousClose),
      change:        parseFloat(((meta.regularMarketPrice - meta.previousClose) / meta.previousClose * 100).toFixed(2)),
      w52h:          Math.round(meta.fiftyTwoWeekHigh),
      w52l:          Math.round(meta.fiftyTwoWeekLow),
      vol:           meta.regularMarketVolume,
      chartData,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}