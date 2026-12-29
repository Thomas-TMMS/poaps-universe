"use strict";
const http = require("node:http");
let windowEnd = 0,
  calls = 0;
const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const reply = (status, data = {}) => {
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };
  try {
    const path = new URL(req.url, "http://localhost").pathname
      .replace(/^\/api(?=\/|$)/, "")
      .replace(/\/$/, "");
    if (req.method === "GET" && (path === "" || path === "/health"))
      return reply(200, {
        ok: true,
        service: "POAPS",
        network: "testnet",
        version: "0.5.2",
      });
    if (path === "/community") return await (await import("./community.mjs")).community(req,res);
    if (!["/chat", "/genesis"].includes(path)) return reply(404);
    if (req.method !== "GET" && req.method !== "POST") return reply(405);
    if (req.method === "POST") {
      if (
        req.headers.origin !== (path === "/chat" ? process.env.POAPS_CHAT_ORIGIN || "https://poaps.net" : "https://poaps.net") ||
        req.headers["content-type"] !== "application/json"
      )
        return reply(403);
      if (Number(req.headers["content-length"]) > 32000) return reply(413);
    }
    if (path === "/chat")
      return await (await import("./chat.mjs")).chat(req, res);
    if (Date.now() > windowEnd) {
      windowEnd = Date.now() + 10000;
      calls = 0;
    }
    if (++calls > 150) return reply(429);
    return await (await import("./api.mjs")).api(req, res);
  } catch {
    if (!res.headersSent) reply(503, { error: "Backend unavailable" });
    else res.end();
  }
});
server.requestTimeout = 20000;
server.headersTimeout = 12000;
server.listen(Number(process.env.PORT) || 3000, "127.0.0.1");
