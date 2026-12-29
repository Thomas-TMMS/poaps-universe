import {CommunityTitle, useIdentity, type Visit} from "./Identity";
import { Community } from "./Community";
import ColonyView from "./ColonyView";
import Chat from "./Chat";
import Sky from "./Sky";
import { build, plans, ready } from "./game/colony";
import "./expansion.css";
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
import "./harvest.css";
import {
  crop,
  crops,
  duration,
  progress,
  restore,
  tend,
  initial,
} from "./game/colony";
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
function Island({
  brand,
  health,
  size,
  panel,
}: {
  health: number;
  size: number;
  brand?: ReturnType<typeof useIdentity>;
  panel: boolean;
}) {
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
      <g className="terrain" style={{ transform: "scale(" + size + ")" }}>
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
            d="M648 181C655 244 827 238 791 327Q770 368 798 401L770 416Q730 369 756 319C790 261 618 248 614 162"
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
            [249, 222],
            [283, 200],
            [314, 184],
            [558, 178],
            [586, 189],
            [86, 347],
            [121, 370],
            [157, 393],
            [839, 345],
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
                (0.46 + (i % 3) * 0.1) +
                ")"
              }
            />
          ))}
          {series(12).map((i) => {
            const x = 341 + ((i * 73) % 218),
              y =
                337 +
                (229 - Math.abs(x - 450) * 0.56) * (0.77 + (i % 4) * 0.055);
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
                  (0.4 + (i % 5) * 0.06) +
                  ")"
                }
              />
            );
          })}
        </g>
        <g transform="translate(450 170) scale(.93)">
          <ellipse cy="12" rx="103" ry="36" fill="#17304c55" />
          <path d="M56 -43V-126" stroke="#c9dbff" strokeWidth="5" />
          {brand && <g transform="translate(58 -121)">
            <path d="M0 0 Q20 -7 45 0 T94 0 L85 26 L94 52 Q70 59 45 52 T0 52Z"
              fill="#102741" stroke="#83f5de" strokeWidth="2"/>
            <path d="M5 0V50" stroke="#42b7b3" strokeWidth="3"/>
            {brand.src ? <foreignObject x="20" y="4" width="44" height="44">
              <img alt="" src={brand.src} width="44" height="44" style={{objectFit:"contain"}} referrerPolicy="no-referrer" onError={brand.onError}/>
            </foreignObject> : <text x="42" y="36" textAnchor="middle" fill="#91f5db" fontSize="28" fontWeight="bold">{Array.from(brand.world.name)[0] || "✦"}</text>}
          </g>}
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
        <g
          visibility={panel ? "visible" : "hidden"}
          transform="translate(208 393) skewY(29) scale(.78)"
        >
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
      </g>
    </svg>
  );
}
export default function Farm({
  community,
  updated,
  address,
  health,
  status,
  back,
}: {
  community?: Visit;
  updated: () => void;
  address: string | undefined;
  health?: number;
  status: string;
  back: () => void;
}) {
  const brand = useIdentity(community);
  const [sharedHealth,updateHealth]=useState<number>();
  const key = community ? "poaps.community.testnet."+community.offer.id+"."+(address ?? "guest")+".v1" : address
    ? "poaps.genesis.testnet." + address + ".v3"
    : "poaps.genesis.guest.v3";
  const [result, display] = useState("");
  const [busy, wait] = useState(false);
  const [proposal, prepare] = useState<Proposal>();
  const [save] = useState(() => {
    try {
      return restore(key);
    } catch {
      return null;
    }
  });
  const [state, set] = useState(save ?? initial);
  const [menu, show] = useState(""),
    [notice, notify] = useState("");
  const selected = crop(state.selected),
    rank = progress(state.xp);
  const rescue = state.credits < 2 && state.plots.every((v) => !v);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => notify(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const [now, tick] = useState(Date.now),
    [error, warn] = useState(false);
  const speed = ready(state, "lab", now) ? 0.8 : 1,
    bonus = Number(ready(state, "relay", now));
  const energy = state.earned - state.spent;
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
    if (community || busy || !address || error) return;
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
    if (community || !address || busy || energy < 4) return;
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
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 300);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!save) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      warn(true);
    }
  }, [state, key, save]);
  useEffect(() => {
    const exit = (e: KeyboardEvent) => {
      if (
        !busy &&
        e.key === "Escape" &&
        !document.querySelector(".radioPanel, .ciDialog[open]")
      ) {
        if (menu) show("");
        else back();
      }
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [back, busy, menu]);
  if (!save)
    return (
      <section className="farm">
        <button onClick={back}>← Galaxy</button>Storage unavailable or
        unreadable. Save left untouched.
      </section>
    );
  return (
    <section className="farm">
      <Sky />
      <div className="farMoon" aria-hidden="true" />
      <div className={brand?"fbar ciBar":"fbar"}>
        <button autoFocus disabled={busy} onClick={back}>
          ← Galaxy
        </button>
        <button className="pilot" disabled={busy} onClick={() => show("pilot")}>
          {state.nickname || "Set callsign"} ✎
        </button>
        {brand ? <CommunityTitle brand={brand} health={sharedHealth}/> :
          <span>Genesis · {health === undefined ? "—" : health + "%"} · {status}</span>}
      </div>
      <div className="station">
        <div className="telemetry">
          <strong>LV {rank.level}</strong>
          <span className="pilotXp" title={rank.remaining+" XP to next level"}>{state.xp} XP
            <progress max={100} value={rank.percent} aria-label="Level progress"/>
          </span>
          <b>◈ {state.credits} CR</b>
          <span>⚡ {energy}</span>
        </div>
        <div className="tools">
          <Chat
            planet
            brand={brand}
            localName={community?.name}
            localRoom={community ? "planet-"+community.offer.id : undefined}
            guestName={state.nickname}
            name={
              address
                ? state.nickname || "Pilot_" + address.slice(-5)
                : undefined
            }
          />
          <button disabled={busy} onClick={() => show("build")}>
            ⬡ Build {plans.filter((p) => ready(state, p.id, now)).length}/
            {plans.length}
          </button>
          <button disabled={busy} onClick={() => show("seeds")}>
            ✦ Seeds
          </button>
        </div>
      </div>
      <ColonyView>
        <Island
          brand={brand}
          panel={!state.jobs.relay}
          health={health ?? 50}
          size={
            0.88 +
            0.06 * Number(ready(state, "west", now)) +
            0.06 * Number(ready(state, "east", now))
          }
        />
        {plans.map((p, i) =>
          state.jobs[p.id] && (!ready(state, p.id, now) || i > 1) ? (
            <button
              key={p.id}
              className={"module mod" + i}
              disabled={busy}
              onClick={() => show("build")}
            >
              {ready(state, p.id, now) && (
                <svg aria-hidden="true" viewBox="0 0 80 64">
                  {i === 2 ? (
                    <g stroke="#bafcff" strokeWidth="2">
                      <path fill="#183c57" d="M25 61L40 12L55 61Z" />
                      <circle cx="40" cy="12" r="6" fill="#ffda59" />
                      <path
                        fill="none"
                        d="M24 24Q12 13 24 2M56 2Q68 13 56 24M30 19Q24 12 30 6M50 6Q56 12 50 19"
                      />
                    </g>
                  ) : (
                    <g stroke="#d6fff9" strokeWidth="2">
                      <path
                        fill="#183350"
                        d="M12 40L42 26L70 40V55L40 63L12 53Z"
                      />
                      {[24, 40, 56].map((x, i) => (
                        <rect
                          key={x}
                          x={x - 6}
                          y={i === 1 ? 4 : 17}
                          width="12"
                          height={i === 1 ? 45 : 28}
                          rx="6"
                          fill="#57e4b7"
                        />
                      ))}
                    </g>
                  )}
                </svg>
              )}
              {ready(state, p.id, now)
                ? i === 2
                  ? "⚡ Relay"
                  : "⚗ Bio lab"
                : "⬡ " + duration(Math.ceil((state.jobs[p.id] - now) / 1000))}
            </button>
          ) : null,
        )}
        {state.plots.map((end, i) => {
          if (i >= 4 && !ready(state, i === 4 ? "west" : "east", now))
            return null;
          const left = Math.max(0, Math.ceil((end - now) / 1000));
          const plant = end ? crop(state.seeds[i]) : selected;
          const action = !end ? "Plant" : left ? duration(left) : "Harvest";
          return (
            <button
              key={i}
              aria-label={"Plot " + (i + 1) + " " + action + " " + plant.name}
              disabled={left > 0 || busy || !!state.pending}
              className={"plot " + (end && !left ? "ripe" : "")}
              style={{
                left: [50, 39, 61, 50, 28, 72][i] + "%",
                top: [41.8, 50.6, 50.6, 59.4, 41.8, 41.8][i] + "%",
              }}
              onClick={() => {
                const time = Date.now();
                tick(time);
                const next = tend(state, i, time);
                if (next === state) {
                  show("seeds");
                  return;
                }
                set(next);
                const level = progress(next.xp).level;
                const unlock = crops
                  .filter((c) => c.level === level)
                  .map((c) => c.name)
                  .join(", ");
                notify(
                  level > rank.level
                    ? "Level " +
                        level +
                        (unlock ? " · " + unlock + " unlocked" : "")
                    : end
                      ? "+" +
                        plant.sale +
                        " CR · +" +
                        plant.xp +
                        " XP · +" +
                        (plant.energy + bonus) +
                        " energy"
                      : "",
                );
              }}
            >
              <svg viewBox="0 0 240 180" aria-hidden="true">
                <path d="M4 85L120 19L236 85V94L120 160L4 94Z" fill="#653e40" />
                <path
                  d="M4 85L120 19L236 85L120 151Z"
                  fill={i >= 4 ? "#246379" : "#915748"}
                  stroke={end && !left ? "#ffdb73" : "#ffcb86"}
                  strokeWidth="6"
                />
                {series(5).map((j) => (
                  <path
                    key={j}
                    d={"M" + (26 + j * 19) + " " + (85 + j * 11) + "l92 -53"}
                    stroke={i >= 4 ? "#153349" : "#61383a"}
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
                          (1 - Math.min(1, left / plant.seconds) * 0.68) +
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
                          <g transform="translate(0 -30)">
                            <path
                              d={plant.shape}
                              fill={plant.color}
                              stroke="#fff9cc"
                              strokeWidth="1.6"
                            />
                            <ellipse
                              cx="-3"
                              cy="-4"
                              rx="3"
                              ry="2"
                              fill="#ffffffaa"
                            />
                          </g>
                        )}
                      </g>
                    );
                  })}
              </svg>
              <b>{action}</b>
            </button>
          );
        })}
      </ColonyView>
      <div className="finfo">
        <div className="quick">
          {crops
            .filter((c) => c.level <= rank.level)
            .map((c) => (
              <button
                key={c.id}
                title={c.name+" · "+duration(c.seconds * speed)+" · "+(rescue && c.id==="solar"?0:c.cost)+" CR"}
                aria-label={c.name}
                aria-pressed={state.selected === c.id}
                disabled={busy}
                onClick={() => set({ ...state, selected: c.id })}
              >
                <svg viewBox="-22 -22 44 44" width="32">
                  <path d={c.shape} fill={c.color} />
                  <circle cx="-3" cy="-4" r="3" fill="#ffffff85" />
                </svg>
                <span>
                  {c.name}
                  <br />
                  <small>
                    {duration(c.seconds * speed)} ·{" "}
                    {rescue && c.id === "solar" ? 0 : c.cost} CR
                  </small>
                </span>
              </button>
            ))}
          <button
            className="seedPick"
            disabled={busy}
            onClick={() => show("seeds")}
          >
            All seeds ↗
          </button>
        </div>
        <small>
          {selected.name} · {duration(selected.seconds * speed)} ·{" "}
          {rescue && selected.id === "solar"
            ? "Free rescue seed"
            : selected.cost + " CR / seed"}{" "}
          · Auto-sell +{selected.sale} CR
        </small>
        <small>
          {error
            ? "Temporary storage only"
            : !address
              ? "Guest · Saved in this browser only"
              : address.slice(0, 4) +
                "…" +
                address.slice(-4) +
                " · Saved on this device"}
        </small>
        {notice && <output key={notice}>{notice}</output>}
        {menu && (
          <dialog
            className="seedMenu"
            ref={(d) => {
              if (d && !d.open) d.showModal();
            }}
            onCancel={() => show("")}
          >
            <button
              className="closeSeeds"
              aria-label="Close"
              onClick={() => show("")}
            >
              ×
            </button>
            {menu === "build" ? (
              <>
                <h2>Construction</h2>
                <p>{state.credits} Credits · Builds finish while away.</p>
                {plans.map((p) => (
                  <button
                    key={p.id}
                    aria-pressed={!!state.jobs[p.id]}
                    disabled={
                      busy ||
                      !!state.pending ||
                      !!state.jobs[p.id] ||
                      rank.level < p.level ||
                      state.credits < p.cost
                    }
                    onClick={() => {
                      set(build(state, p.id, Date.now()));
                      notify(p.name + " · construction started");
                      show("");
                    }}
                  >
                    <span>
                      <b>{p.name}</b>
                      <br />
                      {p.effect} · {duration(p.time)}
                    </span>
                    <strong>
                      {ready(state, p.id, now)
                        ? "Online"
                        : state.jobs[p.id]
                          ? duration(Math.ceil((state.jobs[p.id] - now) / 1000))
                          : rank.level < p.level
                            ? "Lv " + p.level
                            : "Build · " + p.cost + " CR"}
                    </strong>
                  </button>
                ))}
              </>
            ) : menu === "pilot" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = String(
                    new FormData(e.currentTarget).get("name") || "",
                  ).trim();
                  set({ ...state, nickname: n });
                  show("");
                }}
              >
                <h2>Colony callsign</h2>
                <p>
                  {address
                    ? "Local to this wallet and browser"
                    : "Guest callsign on this browser"}
                </p>
                <input
                  aria-label="Callsign"
                  name="name"
                  maxLength={16}
                  required
                  pattern="[a-zA-Z0-9_]{2,16}"
                  title="2–16 letters A-Z, digits or underscores"
                  defaultValue={state.nickname}
                  placeholder="Thomas_TMMS"
                />
                <button className="previewButton">Save callsign</button>
              </form>
            ) : (
              <>
                <h2>Seed vault</h2>
                <p>
                  Lv {rank.level} · {state.credits} Credits · Select once, then
                  tap empty plots.
                </p>
                {crops.map((c) => (
                  <button
                    key={c.id}
                    aria-pressed={c.id === state.selected}
                    disabled={
                      rank.level < c.level ||
                      (state.credits < c.cost && !(rescue && c.id === "solar"))
                    }
                    onClick={() => {
                      set({ ...state, selected: c.id });
                      show("");
                    }}
                  >
                    <svg viewBox="-22 -22 44 44" width="38">
                      <path fill={c.color} d={c.shape} />
                    </svg>
                    <span>
                      <b>{c.name}</b> · {duration(c.seconds * speed)}
                      <br />
                      {c.sale} CR sale · {c.xp} XP · {c.energy + bonus} ⚡
                    </span>
                    <strong>
                      {rank.level < c.level
                        ? "Lv " + c.level
                        : rescue && c.id === "solar"
                          ? "Free"
                          : c.cost + " CR"}
                    </strong>
                  </button>
                ))}
              </>
            )}
          </dialog>
        )}
        {community && <Community onHealth={updateHealth} id={community.offer.id} energy={energy} locked={busy} lock={wait} spend={()=>persist({...state,spent:state.spent+4})} />}
        {!community && !address && (
          <small>
            Guest progress stays separate. Return to Galaxy and connect a wallet
            to play on Testnet.
          </small>
        )}
        {!community && address && (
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
