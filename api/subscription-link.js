Repository navigation
Code
Issues
Pull requests
Actions
Projects
Wiki
Security and quality
Insights
Settings
MARFIN-HAPP-GETKEY/api/api
/
subscription-link.js
in
main

Edit

Preview
Indent mode

Spaces
Indent size

2
Line wrap mode

No wrap
Editing subscription-link.js file contents
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34
35
36
37
38
39
40
41
42
43
44
45
46
47
48
49
50
51
52
53
54
55
56
57
58
59
60
61
62
63
64
65
66
67
68
69
70
71
72
73
const { redis } = require("./_redis");
const crypto = require("crypto");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false });
  }

  try {
    const { key } = req.body || {};

    if (!/^MARFIN-[A-F0-9]{10}$/.test(key || "")) {
      return res.status(400).json({
        success: false,
        message: "Key tidak valid"
      });
    }

    const record = await redis(["GET", `marfin:key:${key}`]);
    const data = typeof record === "string"
      ? JSON.parse(record)
      : record;

    if (!data || !data.expiresAt || Date.now() >= data.expiresAt) {
      return res.status(403).json({
        success: false,
        message: "Key tidak aktif atau kedaluwarsa"
      });
    }

    const token = data.subscriptionToken ||
      crypto.randomBytes(32).toString("hex");

    const updated = {
      ...data,
      subscriptionToken: token
    };

    const ttl = Math.max(
      1,
      Math.ceil((data.expiresAt - Date.now()) / 1000)
    );

    await redis([
      "SET",
      `marfin:key:${key}`,
      JSON.stringify(updated),
      "EX",
      ttl
    ]);

    await redis([
      "SET",
      `marfin:subtoken:${token}`,
      key,
      "EX",
      ttl
    ]);

    return res.status(200).json({
      success: true,
      configured: Boolean(process.env.HAPP_PROVIDER_SUBSCRIPTION_URL),
      subscriptionUrl: `/api/subscription?token=${token}`,
      expiresAt: data.expiresAt
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Kesalahan server"
    });
  }
};
        
Use Control + Shift + m to toggle the tab key moving focus. Alternatively, use esc then tab to move to the next interactive
