import { useEffect, useState } from "react";
import { Surface } from "./Galaxy";
import Icon from "./Icon";
import {
  safeLink,
  profileFor,
  profileId,
  type World,
  type Profile,
} from "./registry";
import "./planetPanel.css";

type Stats = {
  health: number;
  xp: number;
  players: number;
  contributions: number;
};
export function VitalSigns({ id }: { id: number }) {
  const [stats, set] = useState<Stats>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    let timer = 0;
    async function load() {
      try {
        const r = await fetch("/api/community?id=" + id, {
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) throw Error();
        const d = await r.json();
        if (
          ![d.health, d.xp, d.players, d.contributions].every(Number.isFinite)
        )
          throw Error();
        if (active) {
          set(d);
          fail(false);
        }
      } catch {
        if (active) fail(true);
      }
      if (active) timer = window.setTimeout(load, 15000);
    }
    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);
  const h = stats?.health;
  return (
    <div className="ppVitals">
      <div className="ppRow">
        <span>Planet health</span>
        <strong>{h === undefined ? "—" : h + "%"}</strong>
      </div>
      <div className="ppTrack">
        <div
          style={{
            width: (h ?? 0) + "%",
            background: (h ?? 0) < 35 ? "#ffaf80" : undefined,
          }}
        />
      </div>
      <div className="ppNumbers">
        <div>
          <strong>{stats?.xp ?? "—"}</strong>Planet XP
        </div>
        <div>
          <strong>{stats?.players ?? "—"}</strong>
          {stats?.players === 1 ? "Pilot" : "Pilots"}
        </div>
        <div>
          <strong>{stats?.contributions ?? "—"}</strong>
          {stats?.contributions === 1 ? "Contribution" : "Contributions"}
        </div>
      </div>
      {failed && (
        <span role="status">
          {stats
            ? "Showing last known values"
            : "Stats temporarily unavailable"}
        </span>
      )}
    </div>
  );
}

const paths = {
  website:
    "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M2 12h20 M12 2Q3 12 12 22Q21 12 12 2",
  twitter: "M3 3h5l13 18h-5z M3 21l7-8 M14 10l7-7",
  telegram: "M2 11l20-8-4 18-7-6-4 3 1-5 9-6-7 7",
  discord:
    "M8 5L5 6Q2 11 2 17l5 2 2-3m7-11 3 1q3 5 3 11l-5 2-2-3M6 15q6 4 12 0M6 7q6-3 12 0M9 11v2m6-2v2",
};
export default function PlanetPanel({
  world,
  design,
  address,
  play,
  explore,
  close,
  tell,
}: {
  world: World;
  design: string;
  address?: string;
  play: (profile?: Profile, allowedLogo?:string) => void;
  explore: () => void;
  close: () => void;
  tell: (s: string) => void;
}) {
  const { name, owner, offer } = world;
  const [p, set] = useState<Profile>();
  const [failed, fail] = useState(false);
  const [allow, show] = useState(false),
    [broken, hide] = useState(false);
  useEffect(() => {
    let active = true;
    if (profileId)
      profileFor(offer.id)
        .then((data) => {
          if (active) set(data);
        })
        .catch(() => {
          if (active) fail(true);
        });
    return () => {
      active = false;
    };
  }, [offer.id]);
  const src = p?.logo ? safeLink("logo", p.logo) : "";
  const firstParty =
    src &&
    ["https://poaps.net", "https://test.poaps.net"].includes(
      new URL(src).origin,
    );
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      tell(label + " copied");
    } catch {
      window.prompt("Copy " + label, value);
    }
  }
  return (
    <aside className="ppSheet" aria-label={name + " community"}>
      <div className="ppRow ppHeading">
        <span>STELLAR TESTNET　/　#{offer.id}</span>
        <button aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="ppIdentity">
        <div className="ppBadge">
          {src && (firstParty || allow) && !broken ? (
            <img
              alt=""
              src={src}
              referrerPolicy="no-referrer"
              onError={() => hide(true)}
            />
          ) : (
            <Surface index={offer.design - 1} />
          )}
        </div>
        <div>
          <h2>{name}</h2>
          <button
            className="ppOwner"
            title={owner}
            onClick={() => copy(owner, "Owner address")}
          >
            {address === owner ? "Your planet" : "Owner"} · {owner.slice(0, 5)}…
            {owner.slice(-5)} ⧉
          </button>
        </div>
      </div>
      <VitalSigns id={offer.id} />
      <div className="ppActions">
        <button className="enter" onClick={()=>play(p, allow ? src : undefined)}>
          {address ? "Enter Planet" : "Play as Guest"} <Icon name="arrow" />
        </button>
        <button
          onClick={() =>
            copy(
              location.origin + location.pathname + "?planet=" + offer.id,
              "Invite link",
            )
          }
        >
          Copy invite
        </button>
      </div>
      <div className="ppAbout">
        {failed && <p>Profile unavailable. You can still play.</p>}
        <strong>
          {p?.welcome || "Grow your colony and help keep " + name + " alive."}
        </strong>
        {p?.description && <p>{p.description}</p>}
        <div className="ppLinks">
          {p &&
            (Object.keys(paths) as (keyof typeof paths)[]).map((k) => {
              const link = safeLink(k, p[k]);
              return link ? (
                <a
                  key={k}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d={paths[k]} />
                  </svg>
                  {
                    {
                      website: "Website",
                      twitter: "X",
                      telegram: "Telegram",
                      discord: "Discord",
                    }[k]
                  }
                </a>
              ) : null;
            })}
          {src && !firstParty && !allow && (
            <button onClick={() => show(true)}>Load external logo</button>
          )}
        </div>
      </div>
      <details>
        <summary>Stellar registration</summary>
        <p>
          {design} · {Number(offer.price) / 1e7} Testnet XLM
        </p>
        Registered owner<code>{owner}</code>
        <p>
          Ownership and published profiles are on Stellar Testnet. Planet stats
          are off-chain. Pilots count contributing browsers. Colony progress
          stays in this browser.
        </p>
      </details>
      <button className="ppMore" onClick={explore}>
        Explore planets →
      </button>
    </aside>
  );
}
