import { readPlanet } from "./genesis.mjs";
import { preview, submit, check } from "./preview.mjs";
export const api = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST") {
    try {
      if (
        req.headers["content-type"] !== "application/json" ||
        req.headers.origin !== (process.env.POAPS_CHAT_ORIGIN || "https://poaps.net")
      )
        throw Error();
      let body = "";
      for await (const part of req) {
        body += part;
        if (body.length > 32000) throw Error();
      }
      const { hash, signed } = JSON.parse(body);
      if (typeof hash !== "string" || !/^[a-f0-9]{64}$/.test(hash))
        throw Error();
      res.end(
        JSON.stringify(
          signed === undefined ? await check(hash) : await submit(hash, signed),
        ),
      );
    } catch {
      res.statusCode = 400;
      res.end("{}");
    }
    return;
  }
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end("{}");
    return;
  }
  try {
    const address = new URL(
      req.url || "/",
      "http://localhost",
    ).searchParams.get("preview");
    if (address === null) res.end(JSON.stringify(await cachedPlanet()));
    else if (/^G[A-Z2-7]{55}$/.test(address))
      res.end(JSON.stringify(await preview(address)));
    else {
      res.statusCode = 400;
      res.end("{}");
    }
  } catch (error) {
    console.warn("Genesis RPC call failed");
    res.statusCode = 503;
    res.end("{}");
  }
};

let cached,
  deadline = 0;
function cachedPlanet() {
  if (!cached || Date.now() > deadline) {
    deadline = Date.now() + 5000;
    cached = readPlanet().catch((e) => {
      cached = null;
      throw e;
    });
  }
  return cached;
}
