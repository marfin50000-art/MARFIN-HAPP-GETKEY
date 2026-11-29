const base = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command) {
  if (!base || !token) {
    throw new Error("Redis belum dikonfigurasi");
  }

  const response = await fetch(base, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(command)
  });

  if (!response.ok) throw new Error("Redis request gagal");

  const data = await response.json();
  if (data.error) throw new Error(data.error);

  return data.result;
}

module.exports = { redis };
