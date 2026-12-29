const communityPath = new URL("../backend/community.mjs", import.meta.url).href;
const communityApi: Connect.NextHandleFunction = (req,res,next) => { import(communityPath).then(m=>m.community(req,res,true)).catch(next); };
import { chat } from "./chat.mts";
import { defineConfig, type Connect } from "vite";
import { readPlanet } from "./genesis.mts";
import { preview, submit, check } from "./preview.mts";
const api: Connect.NextHandleFunction = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST") {
    try {
      if (
        req.headers["content-type"] !== "application/json" ||
        new URL(req.headers.origin || "").host !== req.headers.host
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
    if (address === null) res.end(JSON.stringify(await readPlanet()));
    else if (/^G[A-Z2-7]{55}$/.test(address))
      res.end(JSON.stringify(await preview(address)));
    else {
      res.statusCode = 400;
      res.end("{}");
    }
  } catch (error) {
    console.warn(String(error));
    res.statusCode = 503;
    res.end("{}");
  }
};
export default defineConfig({
  plugins: [
    {
      name: "genesis-testnet",
      configureServer(s) {
        s.middlewares.use("/api/community", communityApi);
        s.middlewares.use("/api/chat", chat);
        s.middlewares.use("/api/genesis", api);
      },
      configurePreviewServer(s) {
        s.middlewares.use("/api/community", communityApi);
        s.middlewares.use("/api/chat", chat);
        s.middlewares.use("/api/genesis", api);
      },
    },
  ],
});
