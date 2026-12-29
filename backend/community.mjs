import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdirSync } from "node:fs";

const known = new Set();
async function registered(id) {
  if (known.has(id)) return true;
  const {
    Account,
    Contract,
    Networks,
    TransactionBuilder,
    rpc,
    scValToNative,
    nativeToScVal,
  } = await import("@stellar/stellar-sdk");
  const registry = new Contract(
    "CA566CJYVJPNSUS4HDL5XMZH5J2WF2LWMK5SGJAH33BNMFCIRK3BAH75",
  );
  const tx = new TransactionBuilder(
    new Account(
      "GBB7SEKR3UXV5BQYWU74OWV3CXBW53XRW5VGHYTTMZIMWPXZRHUAWPM7",
      "0",
    ),
    { fee: "100", networkPassphrase: Networks.TESTNET },
  )
    .addOperation(
      registry.call("get_planet", nativeToScVal(id, { type: "u32" })),
    )
    .setTimeout(180)
    .build();
  const result = await new rpc.Server("https://soroban-testnet.stellar.org", {
    timeout: 12000,
  }).simulateTransaction(tx);
  if (
    !rpc.Api.isSimulationSuccess(result) ||
    !result.result ||
    scValToNative(result.result.retval)?.offer?.id !== id
  )
    return false;
  known.add(id);
  return true;
}

let db;
function open(local) {
  if (db) return db;
  const dir = process.env.POAPS_DATA_DIR || join(homedir(), ".poaps-community");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const conn = new DatabaseSync(
    join(dir, local ? "local.sqlite" : "test.sqlite"),
  );
  conn.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS worlds(id INTEGER PRIMARY KEY,h INTEGER,n INTEGER,t INTEGER);
    CREATE TABLE IF NOT EXISTS pilots(id INTEGER,p TEXT,t INTEGER,PRIMARY KEY(id,p));`);
  db = conn;
  return db;
}
export function activity(conn, id, p, now) {
  conn.exec(p ? "BEGIN IMMEDIATE" : "BEGIN");
  try {
    let { h, n, t } = conn
      .prepare("SELECT h,n,t FROM worlds WHERE id=?")
      .get(id) || { h: 65, n: 0, t: 0 };
    if (t) h = Math.max(20, h - Math.floor(Math.max(0, now - t) / 60));
    let retry = 0;
    if (p) {
      const last = conn
        .prepare("SELECT t FROM pilots WHERE id=? AND p=?")
        .get(id, p);
      retry = last ? Math.max(0, last.t + 30 - now) : 0;
      if (!retry) {
        h = Math.min(100, h + 5);
        n++;
        t = now;
        conn
          .prepare("INSERT OR REPLACE INTO pilots VALUES(?,?,?)")
          .run(id, p, t);
        conn
          .prepare("INSERT OR REPLACE INTO worlds VALUES(?,?,?,?)")
          .run(id, h, n, t);
      }
    }
    const players = conn
      .prepare("SELECT COUNT(*) AS count FROM pilots WHERE id=?")
      .get(id).count;
    conn.exec("COMMIT");
    return {
      health: h,
      xp: n * 10,
      players,
      contributions: n,
      last_activity: t,
      retry,
    };
  } catch (e) {
    conn.exec("ROLLBACK");
    throw e;
  }
}
let end = 0,
  count = 0;
export async function community(req, res, local = false) {
  const send = (code, data = {}) => {
    res.writeHead(code, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    const raw = new URL(req.url, "http://localhost").searchParams.get("id");
    if (!raw || !/^[1-9]\d{0,9}$/.test(raw) || +raw > 4294967295)
      return send(400);
    let pilot;
    if (req.method === "POST") {
      const origin = local
        ? "http://" + req.headers.host
        : process.env.POAPS_CHAT_ORIGIN || "https://poaps.net";
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      )
        return send(403);
      if (Date.now() > end) {
        end = Date.now() + 10000;
        count = 0;
      }
      if (++count > 30) return send(429);
      let body = "";
      for await (const part of req) {
        body += part;
        if (body.length > 256) return send(413);
      }
      try {
        pilot = JSON.parse(body).pilot;
      } catch {
        return send(400);
      }
      if (typeof pilot !== "string" || !/^[a-f0-9-]{36}$/.test(pilot))
        return send(400);
      if (!(await registered(+raw))) return send(422);
    } else if (req.method !== "GET") return send(405);
    const data = activity(
      open(local),
      +raw,
      pilot,
      Math.floor(Date.now() / 1000),
    );
    send(data.retry ? 429 : 200, data);
  } catch (e) {
    console.warn("Community unavailable", e.message);
    send(503);
  }
}
