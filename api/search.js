export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Query required" });

  try {
    const url  = `https://query1.finance.yahoo.com/v1/finance/search?q=${q}&lang=en-IN&region=IN&quotesCount=20&newsCount=0`;
    const resp = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" }
    });
    const data = await resp.json();

    const results = (data.quotes || [])
      .filter(q => q.exchange === "NSI" || q.exchange === "BSE")
      .map(q => ({
        symbol:   q.symbol?.replace(".NS","").replace(".BO",""),
        name:     q.longname || q.shortname,
        exchange: q.exchange === "NSI" ? "NSE" : "BSE",
        type:     q.quoteType,
      }));

    return res.status(200).json(results);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}