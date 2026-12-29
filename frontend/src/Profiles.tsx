import { VitalSigns } from "./PlanetPanel";
import { useEffect, useRef, useState } from "react";
import { signGenesis } from "./Wallet";
import {
  profileId,
  profileFor,
  profilePreview,
  submit,
  search,
  safeLink,
  fields,
  limits,
  type World,
  type Profile,
  type Quote,
} from "./registry";
import "./profiles.css";
const titles = {
  description: "About this community",
  welcome: "Welcome message",
  website: "Website",
  logo: "Logo URL",
  twitter: "X",
  telegram: "Telegram",
  discord: "Discord",
};
const plain = (k: keyof Profile) => k === "description" || k === "welcome";
function useProfile(id: number) {
  const [p, set] = useState<Profile>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    let live = true;
    if (profileId)
      profileFor(id)
        .then((v) => {
          if (live) set(v);
        })
        .catch(() => {
          if (live) fail(true);
        });
    return () => {
      live = false;
    };
  }, [id]);
  return { p, set, failed };
}
function Card({ p }: { p: Profile }) {
  const logo = safeLink("logo", p.logo);
  const [show, reveal] = useState(false);
  return (
    <section className="publicProfile">
      {logo &&
        (show ? (
          <img
            referrerPolicy="no-referrer"
            alt="Community logo"
            width="56"
            height="56"
            src={logo}
          />
        ) : (
          <button onClick={() => reveal(true)}>Load external logo</button>
        ))}
      {p.welcome && <strong>{p.welcome}</strong>}
      {p.description && <p>{p.description}</p>}
      {fields.map((k) =>
        !plain(k) && k !== "logo" && safeLink(k, p[k]) ? (
          <a
            key={k}
            href={safeLink(k, p[k])}
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            {titles[k]} ↗{" "}
          </a>
        ) : null,
      )}
    </section>
  );
}
function Edit({ world, address }: { world: World; address: string }) {
  const { p, set, failed } = useProfile(world.offer.id);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const [phase, stage] = useState("");
  const [busy, lock] = useState(false),
    [note, say] = useState(""),
    [quote, review] = useState<Quote>(),
    [hash, link] = useState("");
  const url = location.origin + location.pathname + "?planet=" + world.offer.id;
  if (!p)
    return (
      <p>
        {!profileId
          ? "Set VITE_PROFILE_CONTRACT_ID after deployment."
          : failed
            ? "Could not verify the profile contract."
            : "Reading Stellar…"}
      </p>
    );
  const invalid = fields.find(
    (k) =>
      new TextEncoder().encode(p[k]).length > limits[k] ||
      (!plain(k) && p[k] && !safeLink(k, p[k])),
  );
  async function save() {
    if (busy || invalid || !p) return;
    lock(true);
    say("");
    link("");
    let sent = false;
    let timer = 0;
    const timeout = new Error("Wallet timeout");
    try {
      if (!quote) {
        stage("Simulating on Stellar…");
        review(await profilePreview(world, address, p));
        return;
      }
      if (Date.now() >= quote.expires * 1000) {
        say("Preview expired. Try again.");
        return;
      }
      stage("Waiting for wallet approval…");
      const signed = await Promise.race([
        signGenesis(address, quote.xdr),
        new Promise<never>((_, reject) => {
          timer = window.setTimeout(
            () => reject(timeout),
            Math.min(90000, quote.expires * 1000 - Date.now()),
          );
        }),
      ]);
      clearTimeout(timer);
      if (!live.current) return;
      if (Date.now() >= quote.expires * 1000) {
        say("Preview expired. Nothing submitted.");
        return;
      }
      stage("Submitting to Stellar…");
      link(quote.hash);
      sent = true;
      const status = await submit(quote, signed, () =>
        stage("Waiting for confirmation…"),
      );
      say(
        status === "SUCCESS"
          ? "Profile published on Stellar Testnet."
          : status === "FAILED"
            ? "Transaction failed."
            : "Check the transaction before retrying.",
      );
    } catch (e) {
      if (e === timeout) {
        say(
          "Wallet timed out. Nothing submitted. Dismiss any pending request before trying again.",
        );
        return;
      }
      say(
        sent
          ? "Confirmation unclear. Check transaction before retrying."
          : "Preview or signature unavailable. Check your wallet and Testnet.",
      );
    } finally {
      clearTimeout(timer);
      if (quote) review(undefined);
      lock(false);
    }
  }
  return (
    <>
      <VitalSigns id={world.offer.id} />
      <div className="ppTools">
        <a href={url} target="_blank" rel="noreferrer">
          Visit planet ↗
        </a>{" "}
        <button
          onClick={() =>
            navigator.clipboard
              .writeText(url)
              .then(() => say("Invite copied"))
              .catch(() => window.prompt("Copy link", url))
          }
        >
          Copy invite
        </button>
      </div>
      <p>
        Public on Stellar Testnet. Previous versions may remain visible. Never
        include private information. Use full HTTPS links.
      </p>
      {fields.map((k) => {
        const Control = plain(k) ? "textarea" : "input";
        return (
          <label key={k}>
            {titles[k]} · {new TextEncoder().encode(p[k]).length}/{limits[k]}{" "}
            bytes
            <Control
              rows={k === "description" ? 4 : 3}
              disabled={busy}
              value={p[k]}
              maxLength={limits[k]}
              placeholder={plain(k) ? "Optional" : "https://"}
              onChange={(e) => {
                review(undefined);
                say("");
                link("");
                set({ ...p, [k]: e.target.value });
              }}
            />
          </label>
        );
      })}
      {invalid && <p>Check {titles[invalid]} length or domain.</p>}
      <h3>Live preview</h3>
      <Card p={p} />
      {quote && (
        <p>
          Testnet · set_profile · #{world.offer.id} {world.name} · Maximum fee{" "}
          {quote.fee} XLM
          <br />
          {profileId}
        </p>
      )}
      <button className="enter" disabled={busy || !!invalid} onClick={save}>
        {busy ? phase : quote ? "Sign and publish" : "Preview update"}
      </button>
      <p role="status">{note}</p>
      {hash && (
        <a
          target="_blank"
          rel="noreferrer"
          href={"https://stellar.expert/explorer/testnet/tx/" + hash}
        >
          View transaction ↗
        </a>
      )}
    </>
  );
}
export function Owner({
  address,
  close,
}: {
  address: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [rows, set] = useState<World[]>([]),
    [index, select] = useState(0),
    [start, page] = useState(0),
    [more, next] = useState(false),
    [state, note] = useState("Reading registry…");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  useEffect(() => {
    let live = true;
    note("Reading registry…");
    search("", start, address)
      .then((list) => {
        if (!live) return;
        set((old) => [...old, ...list.filter((w) => w.owner === address)]);
        next(list.length === 5);
        note(
          !start && !list.length
            ? "No registered planets for this wallet."
            : "",
        );
      })
      .catch(() => {
        if (live) note("Registry unavailable. Reopen to retry.");
      });
    return () => {
      live = false;
    };
  }, [address, start]);
  const w = rows[index];
  return (
    <dialog ref={ref} className="ownerPanel" onCancel={close}>
      <button style={{ float: "right" }} onClick={close}>
        Close ×
      </button>
      <small>STELLAR TESTNET</small>
      <h2>My planets</h2>
      {state}
      {w && (
        <select
          aria-label="Choose planet"
          value={index}
          onChange={(e) => select(Number(e.target.value))}
        >
          {rows.map((r, i) => (
            <option key={r.offer.id} value={i}>
              #{r.offer.id} · {r.name}
            </option>
          ))}
        </select>
      )}
      {more && (
        <button disabled={!!state} onClick={() => page(start + 5)}>
          Load more
        </button>
      )}
      {w && <Edit key={w.offer.id} address={address} world={w} />}
    </dialog>
  );
}
