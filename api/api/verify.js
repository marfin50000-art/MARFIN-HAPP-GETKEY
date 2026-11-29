
const { redis } = require("./_redis");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      valid: false,
      message: "Method tidak diizinkan"
    });
  }

  const key = String(
    (req.body && req.body.key) || ""
  ).trim().toUpperCase();

  if (!/^MARFIN-[A-F0-9]{10}$/.test(key)) {
    return res.status(200).json({
      valid: false,
      message: "Format key tidak valid."
    });
  }

  try {
    const raw = await redis([
      "GET",
      `marfin:key:${key}`
    ]);

    if (!raw) {
      return res.status(200).json({
        valid: false,
        message: "Key tidak ditemukan atau kedaluwarsa."
      });
    }

    const data = JSON.parse(raw);

    if (Date.now() >= data.expiresAt) {
      await redis(["DEL", `marfin:key:${key}`]);

      return res.status(200).json({
        valid: false,
        message: "Masa aktif key sudah berakhir."
      });
    }

    return res.status(200).json({
      valid: true,
      expiresAt: data.expiresAt
    });

  } catch (error) {
    return res.status(500).json({
      valid: false,
      message: "Server sedang bermasalah."
    });
  }
};
      
