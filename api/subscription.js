
const { redis } = require("./_redis");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  try {
    const token = req.query.token;

    if (!/^[a-f0-9]{64}$/.test(token || "")) {
      return res.status(403).send("Token tidak valid");
    }

    const key = await redis(["GET", `marfin:subtoken:${token}`]);

    if (!key) {
      return res.status(403).send("Subscription kedaluwarsa");
    }

    const raw = await redis(["GET", `marfin:key:${key}`]);
    const record = typeof raw === "string" ? JSON.parse(raw) : raw;

    if (!record || Date.now() >= record.expiresAt) {
      return res.status(403).send("Key kedaluwarsa");
    }

    const provider = process.env.HAPP_PROVIDER_SUBSCRIPTION_URL;

    if (!provider) {
      return res.status(503).send("Provider belum dikonfigurasi");
    }

    const url = new URL(provider);

    if (url.protocol !== "https:") {
      return res.status(400).send("Provider harus menggunakan HTTPS");
    }

    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      return res.status(502).send("Provider gagal merespons");
    }

    const body = await response.text();

    if (!body.trim() || body.length > 1000000 ||
        /<html[\s>]/i.test(body)) {
      return res.status(502).send("Feed provider tidak valid");
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");

    return res.status(200).send(body);
  } catch (error) {
    return res.status(500).send("Kesalahan server");
  }
};
