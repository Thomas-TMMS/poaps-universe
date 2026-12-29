import { useEffect, useRef, useState } from "react";
import type { World, Profile } from "./registry";
import { Surface } from "./Galaxy";
import "./identity.css";

export type Visit = World & { profile?: Profile; allowedLogo?: string };
export function useIdentity(world?: Visit) {
  const [profile, set] = useState(world?.profile);
  const [consent, allow] = useState(world?.allowedLogo);
  const [failed, fail] = useState(false);
  const id = world?.offer.id;
  useEffect(() => {
    if (!id || profile) return;
    let live = true;
    import("./registry")
      .then((r) => (r.profileId ? r.profileFor(id) : undefined))
      .then((p) => {
        if (live) set(p);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [id, profile]);
  if (!world) return;
  let url = "";
  try {
    const u = new URL(profile?.logo ?? "");
    if (u.protocol === "https:" && !u.username && !u.password) url = u.href;
  } catch {}
  const own =
    url &&
    ["https://poaps.net", "https://test.poaps.net"].includes(
      new URL(url).origin,
    );
  const available = url && (own || consent === url);
  return {
    world,
    profile,
    src: available && !failed ? url : "",
    failed,
    onError: () => fail(true),
    external: url && !available ? new URL(url).hostname : "",
    approve: () => allow(url),
  };
}
export type Identity = NonNullable<ReturnType<typeof useIdentity>>;
function Badge({ brand }: { brand: Identity }) {
  return (
    <div className="ciBadge">
      {brand.src ? (
        <img
          alt=""
          src={brand.src}
          referrerPolicy="no-referrer"
          onError={brand.onError}
        />
      ) : (
        <Surface index={brand.world.offer.design - 1} />
      )}
    </div>
  );
}
export function CommunityTitle({
  brand,
  health,
}: {
  brand: Identity;
  health?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { profile: p, world: w } = brand;
  const [links, setLinks] = useState<{ label: string; href: string }[]>([]);
  useEffect(() => {
    if (!p) return;
    let live = true;
    import("./registry").then(({ safeLink }) => {
      if (live)
        setLinks(
          (["website", "twitter", "telegram", "discord"] as const)
            .map((field, i) => ({
              label: ["Website", "X", "Telegram", "Discord"][i],
              href: safeLink(field, p[field]),
            }))
            .filter((l) => !!l.href),
        );
    });
    return () => {
      live = false;
    };
  }, [p]);
  return (
    <>
      <button
        className="ciTitle"
        aria-haspopup="dialog"
        aria-label={
          w.name +
          " community · Planet health " +
          (health === undefined ? "unavailable" : health + "%")
        }
        onClick={() => ref.current?.showModal()}
      >
        <Badge brand={brand} />
        <div className="ciText">
          <strong>{w.name}</strong>
          <div className="ciHealth">
            <div>
              <i
                style={{
                  width: (health ?? 0) + "%",
                  background:
                    health !== undefined && health < 35 ? "#ffaf80" : undefined,
                }}
              />
            </div>
            {health === undefined ? "—" : health + "%"}
          </div>
        </div>
        <div aria-hidden="true">ⓘ</div>
      </button>
      <dialog className="ciDialog" ref={ref} aria-label={w.name + " profile"}>
        <button className="ciClose" onClick={() => ref.current?.close()}>
          Close ×
        </button>
        <Badge brand={brand} />
        <small>COMMUNITY · #{w.offer.id}</small>
        <h2>{w.name}</h2>
        {brand.external && (
          <button onClick={brand.approve}>
            Load logo from {brand.external}
          </button>
        )}
        {brand.failed && <p>Logo unavailable</p>}
        {p?.welcome && <strong>{p.welcome}</strong>}
        <p>
          {p?.description ||
            "Grow your colony and contribute energy to help this planet."}
        </p>
        <div className="ciLinks">
          {links.map((l) => (
            <a
              key={l.label}
              target="_blank"
              rel="noopener noreferrer nofollow"
              href={l.href}
            >
              {l.label} ↗
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
export function RoomTitle({ brand }: { brand?: Identity }) {
  return (
    <div className="ciRoom">
      <div className="ciRoomHead">
        {brand ? (
          <Badge brand={brand} />
        ) : (
          <img width="34" height="34" alt="" src="/favicon.svg" />
        )}
        <div>
          <small>{brand ? "COMMUNITY CHAT" : "GALAXY CHAT"}</small>
          <strong>{brand?.world.name ?? "POAPS Universe"}</strong>
        </div>
      </div>
      {brand?.profile?.welcome && (
        <div className="ciWelcome">{brand.profile.welcome}</div>
      )}
    </div>
  );
}
