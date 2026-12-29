import { useEffect, useState, useRef } from "react";
import {RoomTitle,type Identity} from "./Identity";
type Line = { id: number; name: string; text: string; guest: boolean };
export default function Chat({
  name,
  guestName,
  planet = false,
  brand,
  localName,
  localRoom = "genesis",
}: {
  name?: string;
  guestName?: string;
  planet?: boolean;
  brand?: Identity;
  localName?: string;
  localRoom?: string;
}) {
  const [fallback] = useState(() => {
    try {
      const key = "poaps.guest.chat";
      const stored = sessionStorage.getItem(key);
      if (stored && /^Pilot_[0-9a-f]{6}$/.test(stored)) return stored;
      const pilot =
        "Pilot_" +
        crypto
          .getRandomValues(new Uint32Array(1))[0]
          .toString(16)
          .padStart(8, "0")
          .slice(0, 6);
      sessionStorage.setItem(key, pilot);
      return pilot;
    } catch {
      return "Visitor";
    }
  });
  const [open, toggle] = useState(false),
    [room, switchTo] = useState(planet ? localRoom : "galaxy");
  return (
    <div className={planet ? "comms" : "comms orbital"}>
      <button
        className="radio"
        onClick={() => toggle(!open)}
        aria-expanded={open}
      >
        ◉ Chat {open ? "−" : "+"}
      </button>
      {open && (
        <section className={brand?"radioPanel ciChat":"radioPanel"} aria-label={brand?(room===localRoom?brand.world.name+" community chat":"Galaxy chat"):"Community chat"}>
          <div>
            {["galaxy", localRoom].map((r) => (
              <button
                key={r}
                aria-pressed={room === r}
                onClick={() => switchTo(r)}
              >
                {r === localRoom ? localName ?? r : r}
              </button>
            ))}
            <button aria-label="Collapse chat" onClick={() => toggle(false)}>
              ×
            </button>
          </div>
          {brand&&<RoomTitle brand={room===localRoom?brand:undefined}/>}
          <Channel
            key={room}
            guest={!name}
            name={
              name || (room === localRoom ? guestName || fallback : undefined)
            }
            room={room}
          />
        </section>
      )}
    </div>
  );
}
function Channel({
  name,
  room,
  guest,
}: {
  guest: boolean;
  name?: string;
  room: string;
}) {
  const url = "/api/chat?room=" + room;
  const [rows, set] = useState<Line[]>([]),
    [error, say] = useState(""),
    [offline, flag] = useState(false),
    [busy, wait] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    async function poll() {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(4500) });
        const list = await r.json();
        if (!Array.isArray(list)) throw Error();
        if (active) {
          set(list);
          flag(false);
        }
      } catch {
        if (active) flag(true);
      }
    }
    void poll();
    const timer = setInterval(poll, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [url]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [rows.at(-1)?.id]);
  return (
    <>
      <small>
        {offline
          ? "Chat offline"
          : "Test chat · Names unverified · Clears on restart"}
      </small>
      <div role="log" ref={log}>
        {!rows.length && <p>No messages yet.</p>}
        {rows.map((l) => (
          <p key={l.id}>
            <b>{l.name}</b>
            {l.guest && <small> · Guest</small>} {l.text}
          </p>
        ))}
      </div>
      {name ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const f = e.currentTarget;
            const text = new FormData(f).get("text");
            wait(true);
            say("");
            try {
              const r = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, text, guest }),
                signal: AbortSignal.timeout(5000),
              });
              if (!r.ok) {
                say(
                  r.status === 429
                    ? "Please wait 5 seconds between messages."
                    : "Use plain text without links.",
                );
                return;
              }
              set(await r.json());
              f.reset();
            } catch {
              say("Check chat connection.");
            } finally {
              wait(false);
            }
          }}
        >
          <input
            name="text"
            required
            maxLength={250}
            disabled={busy}
            placeholder={guest ? "Guest · " + name : "Message as " + name}
            aria-label="Message"
          />
          <button disabled={busy}>Send</button>
        </form>
      ) : (
        <small>Connect to write in Galaxy or write in the planet room.</small>
      )}
      {error && <small role="alert">{error}</small>}
    </>
  );
}
