export const crops = [
  {
    id: "solar",
    name: "Solar Berries",
    level: 1,
    seconds: 15,
    cost: 2,
    sale: 5,
    xp: 10,
    energy: 1,
    color: "#ff9862",
    shape: "M-12 0a12 12 0 1 0 24 0a12 12 0 1 0 -24 0",
  },
  {
    id: "lunar",
    name: "Lunar Beans",
    level: 2,
    seconds: 30,
    cost: 5,
    sale: 12,
    xp: 18,
    energy: 2,
    color: "#66caff",
    shape: "M8 -14Q-20 -17 -11 9Q-3 21 5 7Q-5 1 8 -14",
  },
  {
    id: "nebula",
    name: "Nebula Bloom",
    level: 3,
    seconds: 60,
    cost: 10,
    sale: 25,
    xp: 32,
    energy: 3,
    color: "#d58cff",
    shape: "M0 -16L5 -6L16 -7L9 2L13 13L0 8L-13 13L-9 2L-16 -7L-5 -6Z",
  },
  {
    id: "plasma",
    name: "Plasma Moss",
    level: 5,
    seconds: 180,
    cost: 25,
    sale: 60,
    xp: 75,
    energy: 6,
    color: "#8efe86",
    shape: "M-15 8Q-21 -10 -8 -5Q0 -22 8 -5Q22 -10 15 8Z",
  },
  {
    id: "cryo",
    name: "Cryo Crystals",
    level: 8,
    seconds: 600,
    cost: 60,
    sale: 150,
    xp: 180,
    energy: 15,
    color: "#74ffff",
    shape: "M0 -19L11 -3L0 14L-11 -3Z",
  },
  {
    id: "photon",
    name: "Photon Fruit",
    level: 12,
    seconds: 1800,
    cost: 150,
    sale: 400,
    xp: 420,
    energy: 35,
    color: "#ffdf54",
    shape: "M0 -18L14 -7L10 10L0 15L-10 10L-14 -7Z",
  },
];
export const initial = {
  plots: [0, 0, 0, 0, 0, 0],
  jobs: {} as Record<string, number>,
  seeds: Array<string>(6).fill("solar"),
  selected: "solar",
  nickname: "",
  credits: 100,
  xp: 0,
  earned: 0,
  count: 0,
  spent: 0,
  pending: "",
  until: 0,
  last: "",
};
export type Colony = typeof initial;
export const crop = (id: string) => crops.find((c) => c.id === id) ?? crops[0];
export const duration = (s: number) =>
  s < 60
    ? s + "s"
    : Math.floor(s / 60) + "m" + (s % 60 ? " " + (s % 60) + "s" : "");
export function progress(xp: number) {
  const level = Math.floor((1 + Math.sqrt(1 + (8 * xp) / 50)) / 2);
  const start = 25 * level * (level - 1),
    need = level * 50;
  return {
    level,
    remaining: start + need - xp,
    percent: ((xp - start) * 100) / need,
  };
}
export function restore(key: string): Colony {
  const raw =
    localStorage.getItem(key) ??
    localStorage.getItem(key.replace(/\.v3$/, ".v2")) ??
    localStorage.getItem(key.replace(/\.v3$/, ".v1"));
  if (!raw) return initial;
  const x = JSON.parse(raw);
  if (
    !Array.isArray(x?.plots) ||
    ![4, 6].includes(x.plots.length) ||
    !x.plots.every(Number.isFinite) ||
    !Number.isSafeInteger(x.count)
  )
    throw Error("Unreadable save");
  const s = { ...initial, xp: x.count * 10, earned: x.count, ...x };
  if (
    !Array.isArray(s.seeds) ||
    ![4, 6].includes(s.seeds.length) ||
    ![s.credits, s.xp, s.earned, s.spent].every(Number.isSafeInteger)
  )
    throw Error("Unreadable save");
  if (s.plots.length === 4) s.plots = [...s.plots, 0, 0];
  if (s.seeds.length === 4) s.seeds = [...s.seeds, "solar", "solar"];
  return s;
}
export function tend(s: Colony, i: number, now: number): Colony {
  if (i >= 4 && !ready(s, i === 4 ? "west" : "east", now)) return s;
  const end = s.plots[i];
  if (s.pending || end === undefined || end > now) return s;
  const c = crop(end ? s.seeds[i] : s.selected);
  const price =
    c.id === "solar" && s.credits < 2 && s.plots.every((v) => !v) ? 0 : c.cost;
  if (!end && (s.credits < price || progress(s.xp).level < c.level)) return s;
  return {
    ...s,
    plots: s.plots.map((v, j) =>
      j === i
        ? end
          ? 0
          : now + c.seconds * (ready(s, "lab", now) ? 800 : 1000)
        : v,
    ),
    seeds: s.seeds.map((v, j) => (j === i ? c.id : v)),
    credits: s.credits + (end ? c.sale : -price),
    count: s.count + (end ? 1 : 0),
    xp: s.xp + (end ? c.xp : 0),
    earned: s.earned + (end ? c.energy + Number(ready(s, "relay", now)) : 0),
  };
}
export const plans = [
  {
    id: "west",
    name: "West hydroponics",
    cost: 100,
    level: 2,
    time: 20,
    effect: "+1 growing plot",
  },
  {
    id: "east",
    name: "East hydroponics",
    cost: 180,
    level: 3,
    time: 45,
    effect: "+1 growing plot",
  },
  {
    id: "relay",
    name: "Solar relay",
    cost: 250,
    level: 4,
    time: 60,
    effect: "+1 energy per harvest",
  },
  {
    id: "lab",
    name: "Bio lab",
    cost: 450,
    level: 5,
    time: 90,
    effect: "20% faster on new plantings",
  },
];
export function build(s: Colony, id: string, now: number) {
  const p = plans.find((x) => x.id === id);
  if (
    !p ||
    s.pending ||
    s.jobs[id] ||
    s.credits < p.cost ||
    progress(s.xp).level < p.level
  )
    return s;
  return {
    ...s,
    credits: s.credits - p.cost,
    jobs: { ...s.jobs, [id]: now + p.time * 1000 },
  };
}
export function ready(s: Colony, id: string, now: number) {
  return !!s.jobs[id] && s.jobs[id] <= now;
}
