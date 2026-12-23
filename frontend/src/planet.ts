export type Planet = {
  health: number;
  xp: string;
  players: number;
  contributions: string;
  last_activity: number;
};
export const id = "CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO";
export async function readPlanet(): Promise<Planet> {
  const r = await fetch("/api/genesis", { signal: AbortSignal.timeout(11000) });
  if (!r.ok) throw Error("Stellar RPC unavailable");
  return r.json();
}
