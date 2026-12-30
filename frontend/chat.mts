import type { Connect } from "vite";
type Line = { id: number; name: string; text: string; guest: boolean };
const rooms: Record<string, Line[]> = { galaxy: [], genesis: [] };
const recent = new Map<string, number>();
let seq = 0;
export const chat: Connect.NextHandleFunction = async (req, res) => {
  const end = (code: number, data: unknown = {}) => {
    res.writeHead(code, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    const room = new URL(req.url || "/", "http://localhost").searchParams.get(
      "room",
    );
    if (room !== "galaxy" && room !== "genesis" &&
        (!room || !/^planet-[1-9][0-9]{0,9}$/.test(room))) return end(400);
    if (!rooms[room]) {
      if (req.method === "GET") return end(200, []);
      if (Object.keys(rooms).length >= 258) return end(503);
    }
    const lines = rooms[room] ?? [];
    if (req.method === "GET") return end(200, lines);
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json" ||
      !req.headers.origin ||
      new URL(req.headers.origin).host !== req.headers.host
    )
      return end(403);
    let body = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 2048) return end(413);
    }
    const { name, text, guest } = JSON.parse(body);
    // Client-declared mode only. Neither display names nor wallets are authenticated.
    if (typeof guest !== "boolean") return end(400);
    if (guest && room === "galaxy") return end(403);
    if (
      typeof name !== "string" ||
      !/^\w{2,16}$/.test(name) ||
      typeof text !== "string" ||
      !text.trim() ||
      text.length > 250 ||
      /(?:https?|ftp|mailto):|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b|www\.|[\u0000-\u001f\u202a-\u202e]/i.test(
        text,
      )
    )
      return end(400);
    const ip = req.socket.remoteAddress || "local";
    for (const [k, t] of recent) if (Date.now() - t > 5000) recent.delete(k);
    if (recent.has(ip)) return end(429);
    recent.set(ip, Date.now());
    rooms[room] = lines;
    lines.push({ id: ++seq, name, guest, text: text.trim() });
    if (lines.length > 60) lines.shift();
    end(200, lines);
  } catch {
    end(400);
  }
};
