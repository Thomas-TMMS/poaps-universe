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
  const [until, cooldown] = useState(0);
  const [seconds, tick] = useState(0);
  useEffect(() => {
    if (!until) return;
    const update = () => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      tick(left);
      if (!left) cooldown(0);
    };
    update();
    const timer = setInterval(update, 500);
    return () => clearInterval(timer);
  }, [until]);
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
    if (locked || seconds || energy < 4) return;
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
        if (data.retry > 0) { cooldown(Date.now() + data.retry * 1000); say(""); return; }
        say("Contribution rejected · check Testnet and backend");
        return;
      }
      if (typeof data.contributions !== "number") throw Error();
      set(data);
      cooldown(Date.now() + 30000); // community.mjs limits a pilot to one contribution per 30s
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
      {offline ? <small>Community server unavailable</small> : stats ?
        <div className="planetTotals" key={stats.contributions} title={stats.last_activity ? "Last contribution · "+new Date(stats.last_activity*1000).toLocaleString() : "No contributions yet"}>
          <div><b>{stats.xp}</b>Planet XP</div>
          <div><b>{stats.players}</b>{stats.players===1?"Pilot":"Pilots"}</div>
          <div><b>{stats.contributions}</b>{stats.contributions===1?"Contribution":"Contributions"}</div>
        </div> : <small>Reading planet…</small>}
      <button
        className="previewButton"
        disabled={locked || seconds > 0 || energy < 4 || offline || !stats}
        onClick={contribute}
      >
        {locked ? "Sending…" : seconds ? "Cooldown · "+seconds+"s" : energy < 4 ? "Contribute · Need "+(4-energy)+" more energy" : "Contribute · 4 energy"}
      </button>
      <small role="status">
        {note ||
          "Off-chain preview · No wallet required · Pilots counted by browser"}
      </small>
    </>
  );
}
