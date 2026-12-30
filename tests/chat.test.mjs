import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { chat as hosted } from "../backend/chat.mjs";
import { chat as local } from "../frontend/chat.mts";

for (const [label, handler] of [["hosted", hosted], ["local", local]]) {
  test(label + " chat routes, room isolation and guest rules", async (t) => {
    const server = createServer(handler);
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    t.after(() => server.close());
    const base = "http://127.0.0.1:" + server.address().port;
    const origin = handler === hosted ? process.env.POAPS_CHAT_ORIGIN || "https://poaps.net" : base;
    const read = room => fetch(base + "/api/chat?room=" + room);
    const post = (room, from = origin) => fetch(base + "/api/chat?room=" + room, {
      method: "POST",
      headers: { origin: from, "content-type": "application/json" },
      body: JSON.stringify({ name: "Pilot", guest: true, text: "Hello" }),
    });
    assert.equal((await read("genesis")).status, 200);
    assert.equal((await read("planet-0")).status, 400);
    assert.equal((await post("genesis", "https://invalid.example")).status, 403);
    assert.equal((await post("galaxy")).status, 403);
    assert.equal((await post("genesis")).status, 200);
    assert.equal((await (await read("genesis")).json())[0].text, "Hello");
    for (const room of ["galaxy", "planet-2"]) {
      assert.deepEqual(await (await read(room)).json(), []);
    }
  });
}
