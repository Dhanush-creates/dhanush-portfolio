export default function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const country = req.headers["x-vercel-ip-country"];
  res.json({ country: /^[A-Z]{2}$/.test(country) ? country : null });
}
