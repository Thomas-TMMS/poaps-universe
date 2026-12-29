import { lazy, Suspense } from "react";
const Owner = lazy(()=>import("./Profiles").then(m=>({default:m.Owner})));
const PublicProfile = lazy(()=>import("./Profiles").then(m=>({default:m.PublicProfile})));
import { Store } from "./Store";
import Chat from "./Chat";
import Wallet from "./Wallet";
import Farm from "./Farm";
import Icon from "./Icon";
import Sky from "./Sky";
import { useMemo, useRef, useEffect, useState } from "react";
import Globe from "./Globe";
import { id, readPlanet, type Planet } from "./planet";

import { Directory, Surface, sky, orbits as tracksBase } from "./Galaxy";
import type { World } from "./registry";
export default function App() {
  const [address, setAddress] = useState<string>();
  const [ownerOpen, manage] = useState(false);
  useEffect(()=>manage(false),[address]);
  const [rows, updateRows] = useState<World[]>([]);
  const [notice, note] = useState("Reading registry…");
  const [more, setMore] = useState(false);
  const [request, sync] = useState(0);
  const refreshRegistry = () => sync((x) => x + 1);
  const catalog = useMemo(() => sky(rows), [rows]);
  const worlds = catalog.map((p) => p.name);
  const orbits = useMemo(
    () => (rows.length ? [...tracksBase, 0.855] : tracksBase),
    [rows.length],
  );
  useEffect(() => {
    let live = true;
    note("Reading registry…");
    import("./registry")
      .then((r) => r.search("", rows.length))
      .then((page) => {
        if (!live) return;
        if (page.length) updateRows((old) => [...old, ...page]);
        setMore(page.length === 5);
        note("");
      })
      .catch(() => {
        if (live) note("Registry unavailable. Retry below.");
      });
    return () => {
      live = false;
    };
  }, [request]);
  const invite = useRef(new URLSearchParams(location.search).get("planet"));
  const [community, setCommunity] = useState<World>();
  const [farm, land] = useState(false);
  useEffect(() => {
    land(false);
    setCommunity(undefined);
  }, [address]);
  const [directory, browse] = useState(false);
  const [active, select] = useState(-1);
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [data, update] = useState<Planet>();
  const [status, setStatus] = useState("Connecting");
  const [retry, refresh] = useState(0);
  useEffect(() => {
    let stopped = false,
      timer = 0;
    async function poll() {
      let limit = 0;
      try {
        const p = await Promise.race([
          readPlanet(),
          new Promise<never>((_, reject) => {
            limit = window.setTimeout(reject, 12000);
          }),
        ]);
        if (!stopped) {
          update(p);
          setStatus("Live");
        }
      } catch (e) {
        console.warn(String(e));
        if (!stopped) setStatus("Offline");
      } finally {
        clearTimeout(limit);
        if (!stopped) timer = window.setTimeout(poll, 20000);
      }
    }
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [retry]);
  const [menu, toggle] = useState(false);
  const [message, tell] = useState("");
  const viewport = useRef<HTMLElement>(null),
    system = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, z: 1 });
  const motion = useRef(paused);
  const time = useRef(0);
  const [zoom, percent] = useState(100);
  const reset = () => {
    cam.current = { x: 0, y: 0, z: 1 };
  };
  const scale = (factor: number, x = 0, y = 0) => {
    const a = cam.current,
      z = Math.min(3, Math.max(0.65, a.z * factor));
    a.x = x + ((a.x - x) * z) / a.z;
    a.y = y + ((a.y - y) * z) / a.z;
    a.z = z;
  };
  const close = () => {
    browse(false);
    toggle(false);
    select(-1);
    tell("");
  };
  function focusPlanet(i: number) {
    const view = viewport.current;
    const target = system.current?.querySelector<HTMLElement>(".p" + i);
    if (view && target) {
      const box = view.getBoundingClientRect();
      const body = target.getBoundingClientRect();
      const a = cam.current;
      const ratio = 1.35 / a.z;
      const mobile = innerWidth <= 600 && innerHeight > 540;
      a.x =
        (a.x + box.left + box.width / 2 - body.left - body.width / 2) * ratio -
        (mobile ? 0 : Math.min(175, box.width * 0.22));
      a.y =
        (a.y + box.top + box.height / 2 - body.top - body.height / 2) * ratio -
        (mobile ? box.height * 0.25 : 0);
      a.z = 1.35;
    }
    visit(i);
  }
  useEffect(() => {
    const target = invite.current;
    if (!target || notice) return;
    const i = rows.findIndex(w => String(w.offer.id) === target);
    if (i < 0 && more && rows.length < 50 && /^[1-9]\d{0,9}$/.test(target)) {
      refreshRegistry();
      return;
    }
    invite.current = null;
    const url = new URL(location.href);
    url.searchParams.delete("planet");
    history.replaceState(null, "", url);
    if (i >= 0) focusPlanet(i + 20);
    else tell("Planet not found in loaded registrations. Check Explore.");
  }, [rows, notice, more]);
  function visit(i: number) {
    close();
    select(i);
  }
  useEffect(() => {
    motion.current = paused || farm;
  }, [paused, farm]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => tell(""), 4500);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    const v = viewport.current!,
      s = system.current!;
    const planets = Array.from(s.querySelectorAll<HTMLElement>(".planet"));
    const tracks = Array.from(s.querySelectorAll<HTMLElement>(".track"));
    const star = s.querySelector<HTMLElement>(".sun")!;
    const points = new Map<number, { x: number; y: number }>();
    let moved = false,
      dist = 0,
      tx = 0,
      ty = 0,
      w = 0,
      h = 0;
    const resize = new ResizeObserver(() => {
      w = v.clientWidth;
      h = v.clientHeight;
    });
    resize.observe(v);
    function wheel(e: WheelEvent) {
      e.preventDefault();
      const rect = v.getBoundingClientRect();
      scale(
        Math.exp(-e.deltaY * 0.0015),
        e.clientX - rect.left - w / 2,
        e.clientY - rect.top - h / 2,
      );
    }
    function down(e: PointerEvent) {
      if (e.button !== 0) return;
      if (points.size === 0) {
        moved = false;
        tx = e.clientX;
        ty = e.clientY;
      }
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (points.size > 1) {
        moved = true;
        const [a, b] = Array.from(points.values());
        dist = Math.hypot(a.x - b.x, a.y - b.y);
      }
      (e.target as Element).setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      const p = points.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (points.size === 2) {
        const [a, b] = Array.from(points.values());
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist && d > 0) scale(d / dist);
        dist = d;
      } else if (points.size === 1) {
        if (Math.hypot(tx - p.x, ty - p.y) > 5) moved = true;
        if (moved) {
          cam.current.x += dx;
          cam.current.y += dy;
        }
      }
    }
    function up(e: PointerEvent) {
      points.delete(e.pointerId);
      dist = 0;
    }
    function click(e: MouseEvent) {
      if (moved && e.detail) {
        e.stopPropagation();
        return;
      }
      if (!(e.target as Element).closest("button")) close();
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    v.addEventListener("pointerdown", down);
    v.addEventListener("pointermove", move);
    v.addEventListener("pointerup", up);
    v.addEventListener("pointercancel", up);
    v.addEventListener("click", click, true);
    v.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    let frame = 0,
      last = 0,
      previous = "";
    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      if (!w || now - last < 28) return;
      if (!motion.current) time.current += Math.min(70, now - last) / 1000;
      last = now;
      const a = cam.current;
      a.x = Math.max(-w * a.z * 0.64, Math.min(w * a.z * 0.64, a.x));
      a.y = Math.max(-h * a.z * 0.64, Math.min(h * a.z * 0.64, a.y));
      const stamp = [w, h, a.x, a.y, a.z, time.current].join("/");
      if (previous === stamp) return;
      previous = stamp;
      percent(Math.round(a.z * 100));
      s.style.transform = "translate(" + a.x + "px," + a.y + "px)";
      const rx = w * 0.406 * a.z,
        ry = h * 0.38 * a.z;
      const r = Math.min(w * 0.083, h * 0.092, 116) * a.z;
      function pos(el: HTMLElement, x: number, y: number, size: number) {
        el.style.width = size * 2 + "px";
        el.style.height = size * 2 + "px";
        el.style.transform =
          "translate(" + (x - size) + "px," + (y - size) + "px)";
      }
      pos(star, 0, 0, r);
      const angle = w > h ? -0.055 : 0.045;
      tracks.forEach((tr, i) => {
        const f = orbits[i];
        tr.style.width = 2 * f * rx + "px";
        tr.style.height = 2 * f * ry + "px";
        tr.style.transform = "translate(-50%,-50%) rotate(" + angle + "rad)";
      });
      const bodies = planets.map((el, i) => {
        const body = catalog[i],
          f = orbits[body.orbit],
          t = body.phase + time.current * (0.015 - 0.003 * body.orbit);
        const dx = rx * f * Math.cos(t),
          dy = ry * f * Math.sin(t);
        const x = dx * Math.cos(angle) - dy * Math.sin(angle),
          y = dx * Math.sin(angle) + dy * Math.cos(angle);
        const radius = r * (i === 0 ? 0.75 : body.size * 0.0057);
        pos(el, x, y, radius);
        el.style.setProperty("--tilt", Math.atan2(y, x) + "rad");
        return { x, y, radius };
      });
      const labels: { x: number; y: number }[] = [];
      planets.forEach((el, i) => {
        const { x, y, radius } = bodies[i];
        const tag = el.querySelector("span")!;
        const offset = radius + 22;
        const candidates = [
          [0, offset],
          [0, -offset],
          [radius + 63, 0],
          [-radius - 63, 0],
        ];
        let best = Infinity,
          chosen = candidates[0];
        for (const d of candidates) {
          const u = x + d[0],
            v = y + d[1];
          let cost = 0;
          if (Math.abs(u + a.x) > w / 2 - 49 || Math.abs(v + a.y) > h / 2 - 19)
            cost += 10;
          for (const b of [...bodies, { x: 0, y: 0, radius: r }]) {
            if (
              Math.hypot(
                Math.max(0, Math.abs(u - b.x) - 43),
                Math.max(0, Math.abs(v - b.y) - 13),
              ) < b.radius
            )
              cost += 3;
          }
          if (
            labels.some((b) => Math.abs(u - b.x) < 95 && Math.abs(v - b.y) < 33)
          )
            cost += 5;
          if (cost < best) {
            best = cost;
            chosen = d;
          }
        }
        tag.style.left = radius + chosen[0] + "px";
        tag.style.top = radius + chosen[1] + "px";
        const tight =
          i !== 0 &&
          (best > 0 || (w < 700 && a.z < 1.6) || (h < 500 && a.z < 1.3));
        el.dataset.tight = String(tight);
        if (!tight) labels.push({ x: x + chosen[0], y: y + chosen[1] });
      });
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      v.removeEventListener("pointerdown", down);
      v.removeEventListener("pointermove", move);
      v.removeEventListener("pointerup", up);
      v.removeEventListener("pointercancel", up);
      v.removeEventListener("click", click, true);
      v.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
  }, [catalog, orbits]);
  return (
    <>
      {ownerOpen && address && <Suspense fallback={null}><Owner key={address} address={address} close={()=>manage(false)}/></Suspense>}
      <main inert={farm} className={paused ? "paused" : ""}>
        <Sky />
        <header>
          <div className="brand">
            <Icon name="orbit" />
            POAPS <em>Universe</em>
          </div>
          <nav className={menu ? "open" : ""}>
            {["Galaxy", "My Planet", "Missions", "Leaderboard"].map(
              (title, i) => (
                <button
                  key={title}
                  onClick={() => {
                    toggle(false);
                    if (i === 0) {
                      close();
                      reset();
                    } else if (i === 1) { close(); if(address) manage(true); else tell("Connect your wallet to manage your planets."); }
                    else tell(title + " · Coming in a future release");
                  }}
                >
                  {title}
                </button>
              ),
            )}
            <a
              className="demo-link"
              href="https://poaps.net/demo/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="How to play (opens in a new tab)"
              onClick={() => toggle(false)}
            >
              How to play
            </a>
          </nav>
          <Wallet onAddress={setAddress} />
          <button
            className="menu"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </header>
        <section ref={viewport} aria-label="Orbit map">
          <div className="system" ref={system}>
            {orbits.map((w) => (
              <div key={w} className="track" />
            ))}
            <div className="sun">
              <div className="corona" />
              <Globe kind={3} health={100} paused={paused || farm} />
              <svg viewBox="0 0 64 64" aria-label="Stellar">
                <path
                  d="M11 33A21 21 0 0 1 50 21L5 44M53 31A21 21 0 0 1 14 43L59 20M5 35 59 7M5 57 59 29"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                />
              </svg>
            </div>
            {worlds.map((w, i) => (
              <button
                key={i}
                data-owned={i >= 20}
                className={"planet p" + i}
                aria-label={w}
                style={
                  i < 3
                    ? undefined
                    : {
                        background: catalog[i].color,
                        boxShadow: "0 0 17px " + catalog[i].color + "55",
                      }
                }
                aria-pressed={i === active}
                onClick={() => visit(i)}
              >
                {i < 3 ? (
                  <Globe
                    kind={i}
                    health={data?.health ?? 50}
                    paused={paused || farm}
                  />
                ) : (
                  <Surface index={i < 20 ? i : rows[i - 20].offer.design - 1} />
                )}
                {i === 1 && <div className="rings" />}
                {i < 2 && <div className="moon" />}
                <span>{w}</span>
              </button>
            ))}
          </div>
        </section>
        <div className="title">
          <small>
            <i /> STELLAR TESTNET
          </small>
          <h1>Stellar Galaxy</h1>
        </div>
        {directory ? (
          <Directory
            planets={catalog}
            notice={notice}
            more={more}
            refresh={refreshRegistry}
            address={address}
            visit={focusPlanet}
          />
        ) : (
          active < 0 && (
            <button
              className="browse"
              onClick={() => {
                close();
                browse(true);
              }}
            >
              <Icon name="orbit" />
              Explore · {catalog.length}
            </button>
          )
        )}
        <footer>
          <button
            aria-label={paused ? "Resume motion" : "Pause motion"}
            onClick={() => pause(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} />
          </button>
          <button aria-label="Zoom out" onClick={() => scale(0.8)}>
            <Icon name="minus" />
          </button>
          {zoom}%
          <button aria-label="Zoom in" onClick={() => scale(1.25)}>
            <Icon name="plus" />
          </button>
          <button aria-label="Reset view" onClick={reset}>
            <Icon name="focus" />
          </button>
        </footer>
        <div className="legend">Drag to explore　·　Scroll to zoom</div>
        {active >= 0 && (
          <aside>
            <button className="close" aria-label="Close" onClick={close}>
              <Icon name="close" />
            </button>
            <small>
              {active >= 20 ? "REGISTERED" : active ? "DESIGN" : "PLANET"}　
              {String(rows[active - 20]?.offer.id ?? active + 1).padStart(
                2,
                "0",
              )}
              　 /　 {active ? "TESTNET" : "STELLAR"}
            </small>
            <h2>{worlds[active]}</h2>
            {active === 0 ? (
              <>
                <div className="line">
                  <b>{status === "Live" ? "● Live" : status}</b>
                  <button onClick={() => refresh(retry + 1)}>↻ Refresh</button>
                </div>
                {status === "Offline" && (
                  <p>
                    Testnet unavailable.{" "}
                    {data ? "Showing last known values." : "No live data."}
                  </p>
                )}
                <div className="line">
                  Planet health<strong>{data ? data.health + "%" : "—"}</strong>
                </div>
                <div className="bar">
                  <div style={{ width: (data?.health ?? 0) + "%" }} />
                </div>
                {["Planet XP", "Players", "Contributions", "Last activity"].map(
                  (s, i) => (
                    <div className="line" key={s}>
                      {s}
                      <strong>
                        {data
                          ? [
                              data.xp,
                              data.players,
                              data.contributions,
                              new Date(
                                data.last_activity * 1000,
                              ).toLocaleTimeString(),
                            ][i]
                          : "—"}
                      </strong>
                    </div>
                  ),
                )}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"https://lab.stellar.org/r/testnet/contract/" + id}
                >
                  View Stellar contract ↗
                </a>
                <button
                  className="enter"
                  onClick={() => {
                    const node = viewport.current?.querySelector(".p0");
                    if (!node || paused) return land(true);
                    const rect = node.getBoundingClientRect();
                    const x = innerWidth / 2 - rect.x - rect.width / 2;
                    const y = innerHeight / 2 - rect.y - rect.height / 2;

                    const canvas = node.querySelector("canvas");
                    if (!canvas) return land(true);
                    const holder = canvas;
                    const animation = holder.animate(
                      [
                        { translate: "0px 0px", scale: "1" },
                        {
                          translate: x + "px " + y + "px",
                          scale: String(
                            (1.6 * Math.hypot(innerWidth, innerHeight)) /
                              rect.width,
                          ),
                        },
                      ],
                      { duration: 680, easing: "ease-in", fill: "forwards" },
                    );
                    animation.onfinish = () => {
                      land(true);
                      setTimeout(() => animation.cancel(), 540);
                    };
                  }}
                >
                  {address ? "Enter Planet" : "Play as Guest"}{" "}
                  <Icon name="arrow" />
                </button>
              </>
            ) : active >= 20 ? (
              <div className="store">
                <p>
                  {catalog[active].category} ·{" "}
                  {catalog[rows[active - 20].offer.design - 1].name} design ·{" "}
                  {Number(rows[active - 20].offer.price) / 1e7} Testnet XLM
                </p>
                <small>
                  {address === rows[active - 20].owner
                    ? "YOUR PLANET"
                    : "REGISTERED OWNER"}
                </small>
                <p>
                  <code>{rows[active - 20].owner}</code>
                </p>
                <Suspense fallback={null}><PublicProfile key={rows[active-20].offer.id} id={rows[active-20].offer.id}/></Suspense>
                <p>Grow your own colony and chat here. Progress stays in this browser.</p>
                <button className="enter" onClick={()=>{
                  setCommunity(rows[active-20]);
                  land(true);
                }}>{address ? "Enter Planet" : "Play as Guest"} →</button>
                <button className="enter" style={{background:"transparent",color:"#87ebdc",border:"1px solid #366568",marginTop:8}} onClick={async ()=>{
                  const url = new URL(location.pathname, location.origin);
                  url.searchParams.set("planet", String(rows[active-20].offer.id));
                  try {
                    await navigator.clipboard.writeText(url.href);
                    tell("Invite link copied");
                  } catch { window.prompt("Copy invite link",url.href); }
                }}>Copy invite link</button>
                <button
                  className="enter" style={{background:"transparent",color:"#87ebdc",border:"1px solid #366568",marginTop:8}}
                  onClick={() => {
                    close();
                    browse(true);
                  }}
                >
                  Explore planets →
                </button>
              </div>
            ) : (
              <>
                <div className="line">
                  Category<strong>{catalog[active].category}</strong>
                </div>
                <div className="line">
                  Starting size<strong>{catalog[active].size}%</strong>
                </div>
                <div className="line">
                  One-time price
                  <strong>{catalog[active].price} Testnet XLM</strong>
                </div>
                <Store
                  purchased={refreshRegistry}
                  key={String(active) + address}
                  address={address}
                  design={active + 1}
                  price={catalog[active].price}
                  tier={catalog[active].tier}
                />
                <button
                  onClick={() => {
                    close();
                    browse(true);
                  }}
                >
                  Browse all planets →
                </button>
                <button onClick={() => visit(0)}>
                  Explore Genesis <Icon name="arrow" />
                </button>
              </>
            )}
          </aside>
        )}
        {!farm && (
          <Chat name={address ? "Pilot_" + address.slice(-5) : undefined} />
        )}
        {message && (
          <div className="toast" role="status">
            {message}
          </div>
        )}
      </main>
      {farm && (
        <Farm
          community={community}
          key={(community?.offer.id ?? "genesis")+"."+(address ?? "guest")}
          address={address}
          updated={() => refresh((n) => n + 1)}
          health={data?.health}
          status={status}
          back={() => {
            land(false);
            if (!community) select(0);
            setCommunity(undefined);
          }}
        />
      )}
    </>
  );
}
