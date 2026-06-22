const SYMBOLS = [
  "RELIANCE","TCS","HDFCBANK","INFY","SBIN",
  "BAJFINANCE","TATAMOTORS","MARUTI","SUNPHARMA",
  "WIPRO","AXISBANK"
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const results = await Promise.all(
      SYMBOLS.map(async (sym) => {
        try {
          const url = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}.NS?interval=1d&range=1d`;
          const r   = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
          const d   = await r.json();
          const meta = d?.chart?.result?.[0]?.meta;
          if (!meta) return null;
          return {
            symbol: sym,
            price:  Math.round(meta.regularMarketPrice),
            change: parseFloat(((meta.regularMarketPrice - meta.previousClose) / meta.previousClose * 100).toFixed(2)),
            vol:    meta.regularMarketVolume,
          };
        } catch { return null; }
      })
    );

    return res.status(200).json(results.filter(Boolean));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}