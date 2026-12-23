import { signGenesis } from "./Wallet";
import { id } from "./planet";
type Proposal = { hash: string; xdr: string; expires: number; fee: number };
async function post(hash: string, signed?: string) {
  const res = await fetch("/api/genesis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hash, signed }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw Error();
  return (await res.json()).status as string;
}
import { useEffect, useState } from "react";
import "./farm.css";
const guestKey = "poaps.genesis.guest.v1";
const blank = {
  plots: [0, 0, 0, 0],
  spent: 0,
  pending: "",
  until: 0,
  last: "",
  count: 0,
};
function load(key: string) {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "null");
    if (
      x?.plots?.length === 4 &&
      Array.isArray(x.plots) &&
      x.plots.every(Number.isFinite) &&
      Number.isSafeInteger(x.count)
    )
      return { ...blank, ...x } as typeof blank;
  } catch {
    /* storage unavailable */
  }
  return blank;
}
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
function Island({ health }: { health: number }) {
  return (
    <svg className="isle" viewBox="0 0 900 690" aria-hidden="true">
      <defs>
        {Object.entries({
          grass: ["#b8e686", "#389a78"],
          rock: ["#796791", "#242044"],
          roof: ["#faffed", "#7eacc8"],
          glass: ["#90fffa", "#18668a"],
          leaf: ["#c2ff76", "#168472"],
          fruit: ["#ffdb85", "#f36b64"],
        }).map(([id, c]) => (
          <linearGradient key={id} id={id} x2=".28" y2="1">
            <stop stopColor={c[0]} />
            <stop offset="1" stopColor={c[1]} />
          </linearGradient>
        ))}
        <g id="tree">
          <ellipse rx="29" ry="10" fill="#143a44" opacity=".32" />
          <path d="M-6 0L-4 -65H6L7 0Z" fill="#735264" />
          {[0, -23, -43].map((y, i) => (
            <path
              key={y}
              transform={"translate(0 " + y + ") scale(" + (1 - i * 0.15) + ")"}
              d="M-34 -24Q-43 -31 0 -81Q43 -31 34 -24Q0 -6 -34 -24"
              fill="url(#leaf)"
              stroke="#397e65"
              strokeWidth="2"
            />
          ))}
        </g>
        <g id="bud">
          <ellipse rx="13" ry="5" fill="#173448" opacity=".35" />
          <path d="M0 0Q-25 -37 0 -20Q25 -37 0 0" fill="#70efcd" />
          <circle cy="-20" r="8" fill="url(#fruit)" />
        </g>
      </defs>
      <path
        d="M27 326L870 326L854 414Q850 439 810 454L505 641Q450 680 390 643L78 458Q45 444 42 412Z"
        fill="url(#rock)"
      />
      {series(24).map((i) => (
        <path
          key={i}
          transform={
            "translate(" +
            (53 + i * 34) +
            " " +
            (380 + Math.min(i, 23 - i) * 19) +
            ")"
          }
          d="M0 0L35 2L19 74Z"
          fill={i % 2 ? "#13133733" : "#efbdff19"}
        />
      ))}
      <g style={{ filter: "saturate(" + (0.47 + health * 0.007) + ")" }}>
        <path
          d="M395 101Q450 77 512 102L839 285Q915 329 828 383L502 574Q450 606 392 575L64 383Q-12 335 62 286Z"
          fill="url(#grass)"
          stroke="#337964"
          strokeWidth="14"
        />
        <path
          d="M132 274L345 159Q425 122 484 152L750 303"
          stroke="#d6f39c"
          strokeWidth="6"
          fill="none"
        />
        <path
          d="M218 244L450 382L675 244M450 207V512"
          fill="none"
          stroke="#edcc94"
          strokeWidth="34"
          strokeLinejoin="round"
        />
        <path
          d="M640 178q-100 44 31 79t40 109q-25 43 47 56l37 -23q-62 -14 -38 -39q66 -74 -58 -119q-88 -23 -25 -44"
          fill="url(#glass)"
          stroke="#c3ffdc"
          strokeWidth="5"
        />
        {series(300).map((i) => {
          const x = 65 + ((i * 123.27) % 770),
            y = 110 + ((i * 67.32) % 460);
          return Math.abs(x - 450) + Math.abs(y - 340) * 1.66 < 386 ? (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={2 + (i % 5)}
              ry={2}
              fill={["#215e6244", "#ffefac88", "#ecff9955"][i % 3]}
            />
          ) : null;
        })}
        {[
          [200, 279],
          [252, 244],
          [291, 214],
          [552, 174],
          [593, 201],
          [119, 339],
          [159, 363],
          [765, 335],
          [808, 351],
          [650, 450],
          [320, 490],
          [356, 515],
        ].map(([x, y], i) => (
          <use
            key={x}
            href="#tree"
            transform={
              "translate(" +
              x +
              " " +
              y +
              ") scale(" +
              (0.58 + (i % 3) * 0.21) +
              ")"
            }
          />
        ))}
        {series(48).map((i) => {
          const x = 143 + ((i * 61) % 612),
            y =
              337 + (229 - Math.abs(x - 450) * 0.56) * (0.77 + (i % 4) * 0.055);
          return (
            <use
              href="#bud"
              key={i}
              transform={
                "translate(" +
                x +
                " " +
                y +
                ") scale(" +
                (0.42 + (i % 5) * 0.09) +
                ")"
              }
            />
          );
        })}
      </g>
      <g transform="translate(437 168)">
        <ellipse cy="12" rx="103" ry="36" fill="#17304c55" />
        <path d="M56 -43V-126" stroke="#c9dbff" strokeWidth="5" />
        <circle cx="56" cy="-126" r="7" fill="#ff9570" />
        <path d="M-85 -42V6Q0 68 85 6V-42" fill="url(#roof)" />
        <ellipse cy="-40" rx="86" ry="30" fill="#284664" />
        <path
          d="M-76 -43A76 76 0 0 1 76 -43Q0 8 -76 -43"
          fill="url(#glass)"
          stroke="#e6fffa"
          strokeWidth="7"
        />
        <path
          d="M-31 -26Q-41 -113 0 -119Q41 -113 31 -26M-60 -82Q0 -48 60 -82"
          fill="none"
          stroke="#d5fffa"
          strokeWidth="4"
        />
        <rect
          x="-24"
          y="-10"
          width="48"
          height="48"
          rx="14"
          fill="#21385d"
          stroke="#edfffa"
          strokeWidth="5"
        />
        <path d="M0 -3V33" stroke="#5feeee" strokeWidth="3" />
      </g>
      <g transform="translate(215 385) skewY(29)">
        <path d="M0 0V43M66 0V43" stroke="#374966" strokeWidth="8" />
        <rect
          x="-16"
          y="-28"
          width="96"
          height="55"
          rx="4"
          fill="#3661a5"
          stroke="#deffff"
          strokeWidth="5"
        />
        <path
          d="M-15 0H80M8 -27V26M32 -27V26M56 -27V26"
          stroke="#88cdfa"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
export default function Farm({
  updated,
  address,
  health,
  status,
  back,
}: {
  updated: () => void;
  address?: string;
  health?: number;
  status: string;
  back: () => void;
}) {
  const key = address ? "poaps.genesis.testnet." + address + ".v1" : guestKey;
  const [result, display] = useState("");
  const [busy, wait] = useState(false);
  const [proposal, prepare] = useState<Proposal>();
  const [state, set] = useState(() => load(key));
  const energy = state.count - state.spent;
  function persist(next: typeof state) {
    localStorage.setItem(key, JSON.stringify(next));
    set(next);
  }
  async function confirm(next: typeof state, tries = 1) {
    for (let i = 0; i < tries; i++) {
      const status = await post(next.pending);
      if (status === "SUCCESS") {
        persist({
          ...next,
          last: next.pending,
          spent: next.spent + 4,
          pending: "",
        });
        updated();
        display("Confirmed · 4 energy used · Genesis updated");
        return;
      }
      if (
        status === "FAILED" ||
        (status === "NOT_FOUND" && Date.now() > next.until * 1000 + 120000)
      ) {
        persist({ ...next, pending: "" });
        display("Failed or expired. No energy used.");
        return;
      }
      if (i + 1 < tries) await new Promise((r) => setTimeout(r, 2000));
    }
    display("Pending · Check status before trying again.");
  }
  async function contribute() {
    if (busy || !address || error) return;
    wait(true);
    let submitted = !!state.pending;
    try {
      if (state.pending) {
        await confirm(state);
        return;
      }
      if (!proposal || energy < 4) return;
      prepare(undefined);
      if (proposal.expires * 1000 < Date.now() + 10000) {
        display("Preview expired. Preview again.");
        return;
      }
      display("Check Genesis · contribute in Varial on Testnet.");
      const signed = await signGenesis(address, proposal.xdr);
      const next = {
        ...state,
        pending: proposal.hash,
        until: proposal.expires,
      };
      persist(next);
      submitted = true;
      display("Waiting for Stellar…");
      const status = await post(next.pending, signed);
      if (["INVALID", "ERROR", "TRY_AGAIN_LATER"].includes(status)) {
        persist(state);
        display("Not accepted. Preview again. No energy used.");
        return;
      }
      await confirm(next, 8);
    } catch {
      display(
        submitted
          ? "Status unknown. Check status again."
          : "Signing cancelled or unavailable. No energy used.",
      );
    } finally {
      wait(false);
    }
  }
  async function simulate() {
    if (!address || busy || energy < 4) return;
    wait(true);
    display("Checking Genesis…");
    try {
      const r = await fetch(
        "/api/genesis?preview=" + encodeURIComponent(address),
        { signal: AbortSignal.timeout(18000), cache: "no-store" },
      );
      if (!r.ok) throw Error();
      const p = await r.json();
      prepare(p);
      if (p.name !== "Genesis" || !Number.isInteger(p.health)) throw Error();
      display(
        "Preview only · " +
          p.health +
          "% health · " +
          p.xp +
          " planet XP · " +
          p.players +
          " players · " +
          p.contributions +
          " contributions. Nothing sent.",
      );
    } catch {
      display(
        "Preview unavailable. Check your Testnet account, cooldown and server, then retry.",
      );
    } finally {
      wait(false);
    }
  }
  const [now, tick] = useState(Date.now),
    [error, warn] = useState(false);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 300);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      warn(true);
    }
  }, [state, key]);
  useEffect(() => {
    const exit = (e: KeyboardEvent) => {
      if (!busy && e.key === "Escape") back();
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [back, busy]);
  return (
    <section className="farm">
      <div className="fbar">
        <button autoFocus disabled={busy} onClick={back}>
          ← Galaxy
        </button>
        <strong>Genesis</strong>
        <span>
          Health {health === undefined ? "—" : health + "%"} · {status}
        </span>
      </div>
      <div className="field">
        <Island health={health ?? 50} />
        {state.plots.map((end, i) => {
          const left = Math.max(0, Math.ceil((end - now) / 1000));
          const action = !end ? "Plant" : left ? left + "s" : "Harvest";
          return (
            <button
              key={i}
              aria-label={"Plot " + (i + 1) + " " + action}
              disabled={left > 0 || busy || !!state.pending}
              className={"plot " + (end && !left ? "ripe" : "")}
              style={{
                left: [50, 36, 64, 50][i] + "%",
                top: [40, 51, 51, 62][i] + "%",
              }}
              onClick={() => {
                const time = Date.now();
                tick(time);
                set((s) => ({
                  ...s,
                  plots: s.plots.map((v, j) =>
                    j === i ? (v ? 0 : time + 15000) : v,
                  ),
                  count: s.count + (end ? 1 : 0),
                }));
              }}
            >
              <svg viewBox="0 0 240 180" aria-hidden="true">
                <path
                  d="M4 85L120 19L236 85V101L120 167L4 101Z"
                  fill="#653e40"
                />
                <path
                  d="M4 85L120 19L236 85L120 151Z"
                  fill="#965a46"
                  stroke={end && !left ? "#ffdb73" : "#ffcb86"}
                  strokeWidth="6"
                />
                {series(5).map((j) => (
                  <path
                    key={j}
                    d={"M" + (26 + j * 19) + " " + (85 + j * 11) + "l92 -53"}
                    stroke="#61383a"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                ))}
                {!!end &&
                  series(9).map((j) => {
                    const a = j % 3,
                      b = Math.floor(j / 3);
                    return (
                      <g
                        key={j}
                        transform={
                          "translate(" +
                          (120 + (a - b) * 31) +
                          " " +
                          (56 + (a + b) * 17) +
                          ") scale(" +
                          (1 - left * 0.046) +
                          ")"
                        }
                      >
                        <path
                          d="M0 0Q-30 -30 -4 -21L0 -38L4 -21Q30 -30 0 0"
                          fill="#8bed85"
                          stroke="#296456"
                          strokeWidth="2"
                        />
                        {!left && (
                          <circle
                            cy="-30"
                            r="12"
                            fill="url(#fruit)"
                            stroke="#ffdfa1"
                            strokeWidth="2"
                          />
                        )}
                      </g>
                    );
                  })}
              </svg>
              <b>{action}</b>
            </button>
          );
        })}
      </div>
      <div className="finfo">
        <strong>Solar berries · 15s</strong>
        <span>
          Lv {1 + Math.floor(state.count / 5)}　{state.count * 10} XP
        </span>
        <div className="farmProgress">
          <div style={{ width: (state.count % 5) * 20 + "%" }} />
        </div>
        <small>
          {error
            ? "Temporary storage only"
            : address
              ? address.slice(0, 4) + "…" + address.slice(-4) + " · Local farm"
              : "Guest farm"}{" "}
          · {50 - (state.count % 5) * 10} XP to level up
        </small>
        {address && (
          <>
            <button
              className="previewButton"
              disabled={busy || error || energy < 4}
              onClick={proposal || state.pending ? contribute : simulate}
            >
              <b>⚡ {energy} energy</b>
              {busy
                ? "Working…"
                : state.pending
                  ? "Check status"
                  : proposal
                    ? "Contribute · 4 energy"
                    : energy < 4
                      ? 4 - energy + " more to preview"
                      : "Preview contribution →"}
            </button>
            {proposal && (
              <small>
                Testnet · Genesis {id.slice(0, 6)}…{id.slice(-6)} · contribute ·
                Max fee {proposal.fee} XLM{" "}
                <button
                  style={{ display: "inline", color: "white" }}
                  onClick={() => {
                    prepare(undefined);
                    display("");
                  }}
                >
                  Cancel
                </button>
              </small>
            )}
            {(state.pending || state.last) && (
              <a
                style={{ color: "#85f2df", fontSize: 12 }}
                target="_blank"
                rel="noreferrer"
                href={
                  "https://stellar.expert/explorer/testnet/tx/" +
                  (state.pending || state.last)
                }
              >
                View {state.pending ? "pending" : "last confirmed"} transaction
                ↗
              </a>
            )}
            <small role="status">
              {result || "Requires 4 energy · No signature or energy spent"}
            </small>
          </>
        )}
      </div>
    </section>
  );
}
