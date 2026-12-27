import { useEffect, useState, useRef } from "react";
import { signGenesis } from "./Wallet";
import type { Offer, Quote } from "./registry";
const load = () => import("./registry");
export function Store({
  address,
  purchased,
  design,
  price,
  tier,
}: {
  address?: string;
  purchased: () => void;
  design: number;
  price: number;
  tier: number;
}) {
  const [o, set] = useState<Offer>(),
    [name, type] = useState(""),
    [msg, say] = useState("Reading Testnet…"),
    [q, quote] = useState<Quote>(),
    [busy, lock] = useState(false),
    [hash, link] = useState(""),
    [retry, reload] = useState(0);
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    let live = true;
    load()
      .then((r) => r.offer(design, price, tier))
      .then((v) => {
        if (live) {
          set(v);
          say("");
        }
      })
      .catch(() => {
        if (live) say("Offer unavailable. Check your connection.");
      });
    return () => {
      live = false;
      active.current = false;
    };
  }, [design, price, tier, retry]);
  async function buy() {
    if (!address || !o || busy) return;
    lock(true);
    let submitted = false;
    try {
      if (!q) {
        say("Checking name and simulating…");
        quote(await (await load()).preview(address, name, o));
        say("");
        return;
      }
      if (q.expires * 1000 <= Date.now()) throw Error();
      say("Confirm in your Testnet wallet…");
      const signed = await signGenesis(address, q.xdr);
      if (!active.current) return;
      submitted = true;
      link(q.hash);
      say("Checking transaction…");
      const status = await (await load()).submit(q, signed);
      if (status === "SUCCESS") purchased();
      say(
        status === "SUCCESS"
          ? "Purchase confirmed. See Explore → Registered."
          : status === "FAILED"
            ? "Transaction failed. Check Registered before retrying."
            : "Status unknown. Check Registered before retrying.",
      );
    } catch (e) {
      quote(undefined);
      say(
        submitted
          ? "Confirmation unavailable. Check Registered before retrying."
          : e instanceof Error && e.message === "Name unavailable"
            ? "Name taken or reserved."
            : "Could not complete purchase. Check wallet, funds and current offer.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <div className="store">
      {o && <small>OFFER #{o.id} · STELLAR TESTNET</small>}
      {msg && <p role="status">{msg}</p>}
      {hash ? (
        <a
          target="_blank"
          rel="noreferrer"
          href={"https://stellar.expert/explorer/testnet/tx/" + hash}
        >
          View transaction ↗
        </a>
      ) : (
        !busy &&
        msg &&
        !msg.includes("Reading") && (
          <button
            onClick={() => {
              say("Reading Testnet…");
              set(undefined);
              reload(retry + 1);
            }}
          >
            Refresh offer ↻
          </button>
        )
      )}
      {!address ? (
        <p>Connect a funded Testnet wallet to buy.</p>
      ) : (
        o &&
        !hash && (
          <>
            <input
              aria-label="Planet name"
              placeholder="Your planet name"
              value={name}
              maxLength={24}
              disabled={busy}
              onChange={(e) => {
                type(e.target.value);
                quote(undefined);
                say("");
              }}
            />
            <p>
              Public, permanent name. Use 3–24 letters A–Z or digits with single
              spaces, hyphens or underscores between words.
            </p>
            {q && (
              <p>
                Buy #{o.id} as <b>{name}</b> for {price} Testnet XLM plus up to{" "}
                {q.fee.toFixed(7)} XLM in fees. No resale.
              </p>
            )}
            <button
              className="enter"
              disabled={
                busy ||
                name.length < 3 ||
                !/^[a-z0-9]+(?:[ _-][a-z0-9]+)*$/i.test(name)
              }
              onClick={buy}
            >
              {q ? "Confirm purchase" : "Preview purchase"}
            </button>
          </>
        )
      )}
    </div>
  );
}
