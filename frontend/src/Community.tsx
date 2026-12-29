import { useEffect, useState } from "react";
type Stats = {
  health: number;
  xp: number;
  players: number;
  contributions: number;
  last_activity: number;
  retry: number;
};
export function Community({
  onHealth,
  id,
  energy,
  locked,
  lock,
  spend,
}: {
  onHealth:(health?:number)=>void;
  id: number;
  energy: number;
  locked: boolean;
  lock: (b: boolean) => void;
  spend: () => void;
}) {
  const url = "/api/community?id=" + id;
  const [stats, set] = useState<Stats>();
  const [note, say] = useState("");
  const [offline, fail] = useState(false);
  useEffect(() => {
    if (locked) return;
    let live = true;
    async function load() {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw Error();
        const data = await r.json();
        if (live) {
          set(data);
          fail(false);
        }
      } catch {
        if (live) fail(true);
      }
    }
    load();
    const timer = setInterval(load, 10000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [url, locked]);
  useEffect(()=>onHealth(offline?undefined:stats?.health),[stats,offline,onHealth]);
  async function contribute() {
    if (locked || energy < 4) return;
    lock(true);
    say("Checking registration…");
    try {
      const key = "poaps.community.pilot.v1";
      const pilot = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, pilot);
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pilot }),
        signal: AbortSignal.timeout(18000),
      });
      const data = await r.json();
      if (!r.ok) {
        say(
          data.retry
            ? "Cooldown · wait " + data.retry + "s before retrying"
            : "Contribution rejected · check Testnet and backend",
        );
        return;
      }
      if (typeof data.contributions !== "number") throw Error();
      set(data);
      try {
        spend();
        say("Contributed · +10 planet XP · 4 energy used");
      } catch {
        say("Contribution saved, but local energy could not be saved.");
      }
    } catch {
      say("Unconfirmed · check the count before retrying.");
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <small>
        {offline ? (
          "Community server unavailable"
        ) : stats ? (
          <>
            {stats.xp} planet XP · {stats.players} {stats.players===1?"pilot":"pilots"} ·{" "}
            {stats.contributions} {stats.contributions===1?"contribution":"contributions"} · Last{" "}
            {stats.last_activity
              ? new Date(stats.last_activity * 1000).toLocaleString()
              : "—"}
          </>
        ) : (
          "Reading planet…"
        )}
      </small>
      <button
        className="previewButton"
        disabled={locked || energy < 4 || offline || !stats}
        onClick={contribute}
      >
        {locked ? "Sending…" : "Contribute · 4 energy"}
      </button>
      <small role="status">
        {note ||
          "Off-chain preview · No wallet required · Pilots counted by browser"}
      </small>
    </>
  );
}
