import type { World } from "./registry";
import { useState, useEffect, useRef } from "react";
import "./galaxy.css";

const tiers = ["Live", "Standard", "Advanced", "Premium", "Elite"];
const prices = [0, 10, 25, 50, 100];
// Slot order is independent of the display name and price tier.
const catalog: [string, number, string][] = [
  ["Genesis", 0, "#40cfee"],
  ["Thalassa", 3, "#c490ff"],
  ["Ember", 1, "#fa8843"],
  ["Lyra", 2, "#5ad7ca"],
  ["Vesper", 4, "#fea05f"],
  ["Cyrene", 1, "#a3d8ff"],
  ["Aster", 2, "#b98fff"],
  ["Iona", 1, "#ffc45c"],
  ["Orion", 3, "#4cb1ff"],
  ["Rhea", 2, "#e984a9"],
  ["Drift", 1, "#79ddb5"],
  ["Aurelia", 4, "#ffcf72"],
  ["Nix", 1, "#a79aff"],
  ["Terra", 2, "#4acba5"],
  ["Solis", 1, "#ff947b"],
  ["Elysia", 3, "#f192cf"],
  ["Atlas", 2, "#7abaff"],
  ["Mira", 1, "#f4cb92"],
  ["Vega", 2, "#55d8ed"],
  ["Zephyr", 1, "#bcc3dc"],
];
export const planets = catalog.map(([name, tier, color], i) => ({
  name,
  tier,
  color,
  category: tiers[tier],
  price: prices[tier],
  size: [85, 40, 60, 80, 100][tier],
  orbit: i < 4 ? 0 : i < 11 ? 1 : 2,
  phase:
    i < 4
      ? 2.75 + (i * Math.PI) / 2
      : i < 11
        ? 0.35 + ((i - 4) * Math.PI * 2) / 7
        : 0.06 + ((i - 11) * Math.PI * 2) / 9,
}));
export const orbits = [0.42, 0.71, 1];

// Bake small sphere textures once. No additional WebGL contexts for catalog worlds.
export function Surface({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const n = 160,
      img = ctx.createImageData(n, n),
      base = parseInt(planets[index].color.slice(1), 16);
    const rgb = [base >> 16, (base >> 8) & 255, base & 255];
    const a = index * 1.72,
      s = Math.sin(a),
      c = Math.cos(a);
    for (let j = 0; j < n * n; j++) {
      const x = ((j % n) + 0.5) / 80 - 1,
        y = (Math.floor(j / n) + 0.5) / 80 - 1,
        z = Math.sqrt(1 - x * x - y * y);
      if (!Number.isFinite(z)) continue;
      const u = x * c - y * s,
        v = x * s + y * c;
      const f =
        Math.sin(9 * u + 3 * Math.sin(v * 5 + a) + z * 4) +
        0.47 * Math.sin(16 * v - 13 * z + Math.sin(25 * u)) +
        0.18 * Math.cos(39 * u + 21 * v);
      const bands = Math.sin(32 * v + f * 1.7) + 0.4 * Math.cos(78 * v + f);
      const t =
        index % 3 === 0
          ? Math.tanh(f * 3)
          : index % 3 === 1
            ? bands
            : 0.6 * f + 0.35 * bands;
      const light = Math.max(0, 0.68 * z - 0.74 * x - 0.28 * y);
      const shine = Math.pow(1 - z, 3) * 0.65;
      const grain = 0.035 * Math.sin(j * 231.72);
      for (let k = 0; k < 3; k++)
        img.data[4 * j + k] =
          rgb[k] * ((0.79 + 0.19 * t + grain) * (0.14 + light) + shine) +
          Math.max(0, t) * 35 * light +
          7 * k;
      img.data[j * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [index]);
  return <canvas ref={ref} width={160} height={160} />;
}

export function sky(rows: World[]) {
  return [
    ...planets.map((p) => ({
      ...p,
      registration: undefined as World | undefined,
    })),
    ...rows.map((registration, j) => {
      const base = planets[registration.offer.design - 1];
      return {
        ...base,
        registration,
        name: registration.name,
        orbit: 3,
        phase: 2.1 + j * 2.39996323,
      };
    }),
  ];
}
export function Directory({
  planets,
  notice,
  more,
  refresh,

  visit,
  address,
}: {
  planets: ReturnType<typeof sky>;
  notice: string;
  more: boolean;
  refresh: () => void;
  address?: string;
  visit: (i: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const matches = planets
    .map((p, i) => ({ ...p, i }))
    .filter(
      (p) =>
        (filter === "All" ||
          (filter === "Available"
            ? p.tier > 0 && !p.registration
            : filter === "Registered"
              ? !!p.registration
              : filter === "My purchases"
                ? !!address && p.registration?.owner === address
                : p.category === filter)) &&
        p.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <aside className="directory" aria-label="Planet directory">
      <button
        className="close"
        aria-label="Close directory"
        onClick={() => visit(-1)}
      >
        ×
      </button>
      <small>STELLAR TESTNET</small>
      <h2>Explore planets</h2>
      {
        <input
          type="search"
          autoFocus
          aria-label="Search planets"
          placeholder="Search by planet name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length === 1) visit(matches[0].i);
          }}
        />
      }
      <div className="categories">
        {[
          "All",
          "Available",
          "Registered",
          ...(address ? ["My purchases"] : []),
          ...tiers,
        ].map((t) => (
          <button
            key={t}
            aria-pressed={t === filter}
            onClick={() => setFilter(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <p>
        {matches.length} of {planets.length} loaded · Testnet
      </p>
      {notice && <p role="status">{notice}</p>}
      <button className="sync" onClick={refresh}>
        {more ? "Load more registrations" : "Refresh registry ↻"}
      </button>
      {matches.map((p) => (
        <button className="listing" key={p.i} onClick={() => visit(p.i)}>
          <div style={{ backgroundColor: p.color }} />
          <b>{p.name}</b>
          <span>
            {p.registration ? "#" + p.registration.offer.id : p.category}
          </span>
          <strong>
            {p.registration
              ? p.registration.owner === address
                ? "Owned"
                : "Registered"
              : p.price
                ? p.price + " XLM"
                : "Play"}
          </strong>
        </button>
      ))}
      {!matches.length && <p>No match among loaded planets.</p>}
    </aside>
  );
}
