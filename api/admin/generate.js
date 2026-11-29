
const { redis } = require("../_redis");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method tidak diizinkan"
    });
  }

  const token =
    req.headers.authorization?.replace(/^Bearer\s+/i, "") ||
    req.body?.token ||
    req.body?.adminToken ||
    "";

  if (!process.env.ADMIN_TOKEN ||
      token !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({
      success: false,
      message: "Admin token salah"
    });
  }

  const days = Number(
    req.body?.days || req.body?.duration || 1
  );

  if (![1, 2, 7, 30].includes(days)) {
    return res.status(400).json({
      success: false,
      message: "Durasi tidak valid"
    });
  }

  try {
    const key = "MARFIN-" +
      require("crypto").randomBytes(5).toString("hex").toUpperCase();

    const expiresAt = Date.now() +
      days * 24 * 60 * 60 * 1000;

    await redis([
      "SET",
      `marfin:key:${key}`,
      JSON.stringify({ expiresAt }),
      "EX",
      String(days * 86400)
    ]);

    return res.status(200).json({
      success: true,
      key,
      expiresAt,
      message: "Key berhasil dibuat"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal membuat key"
    });
  }
};
      
