import { defineConfig, type Connect } from "vite";
import { readPlanet } from "./genesis.mts";
const api: Connect.NextHandleFunction = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end("{}");
    return;
  }
  try {
    res.end(JSON.stringify(await readPlanet()));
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
        s.middlewares.use("/api/genesis", api);
      },
      configurePreviewServer(s) {
        s.middlewares.use("/api/genesis", api);
      },
    },
  ],
});
