import { useRef, useState } from "react";
import Icon from "./Icon";
import type SignClient from "@walletconnect/sign-client";
const chain = "stellar:testnet";
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID?.trim();
let connection: Promise<SignClient> | undefined;
function client() {
  return (connection ??= import("@walletconnect/sign-client")
    .then(({ default: Client }) =>
      Client.init({
        projectId,
        metadata: {
          name: "POAPS Universe",
          description: "Genesis on Stellar Testnet",
          url: location.origin,
          icons: [location.origin + "/favicon.svg"],
        },
      }),
    )
    .catch((e) => {
      connection = undefined;
      throw e;
    }));
}
let connected: { topic: string; address: string } | undefined;
export async function signGenesis(address: string, xdr: string) {
  const current = connected;
  if (!current || current.address !== address) throw Error();
  const reply = await (
    await client()
  ).request<{ signedXDR: string }>({
    topic: current.topic,
    chainId: chain,
    request: { method: "stellar_signXDR", params: { xdr } },
  });
  if (connected !== current || typeof reply?.signedXDR !== "string")
    throw Error();
  return reply.signedXDR;
}
export default function Wallet({
  onAddress,
}: {
  onAddress: (a?: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const generation = useRef(0);
  const [qr, image] = useState("");
  const [message, say] = useState("");
  const [session, save] = useState<{ topic: string; address: string }>();
  async function disconnect(topic: string) {
    const c = await client();
    await c.disconnect({
      topic,
      reason: { code: 6000, message: "Disconnected by user" },
    });
  }
  async function open() {
    dialog.current?.showModal();
    say("");
    if (session) return;
    if (!projectId) {
      say(
        "Set VITE_WALLETCONNECT_PROJECT_ID in frontend/.env.local and restart Vite.",
      );
      return;
    }
    const id = ++generation.current;
    say("Connecting to WalletConnect…");
    try {
      const c = await client();
      if (generation.current !== id) return;
      const { uri, approval } = await c.connect({
        requiredNamespaces: {
          stellar: {
            chains: [chain],
            methods: ["stellar_signXDR"],
            events: [],
          },
        },
      });
      const pending = approval();
      void pending.catch(() => {});
      if (uri) {
        const code = await (
          await import("qrcode")
        ).toDataURL(uri, { width: 420, margin: 4 });
        if (id === generation.current) {
          image(code);
          say("Scan in Varial on Testnet. Approve the connection only.");
        }
      }
      const s = await pending;
      const account = Object.values(s.namespaces)
        .flatMap((n) => n.accounts)
        .find((a) => /^stellar:testnet:G[A-Z2-7]{55}$/.test(a));
      if (id !== generation.current || !account) {
        await disconnect(s.topic);
        if (id === generation.current)
          say("No Stellar Testnet account. Check Varial and try again.");
        return;
      }
      const clear = ({ topic }: { topic: string }) => {
        if (topic !== s.topic) return;
        save(undefined);
        connected = undefined;
        onAddress();
        say("Session ended or changed. Reconnect to continue.");
        c.off("session_delete", clear);
        c.off("session_expire", clear);
        c.off("session_update", changed);
      };
      const changed = (e: { topic: string }) => {
        if (e.topic === s.topic) {
          clear(e);
          void disconnect(e.topic).catch(() => {});
        }
      };
      c.on("session_delete", clear);
      c.on("session_expire", clear);
      c.on("session_update", changed);
      connected = { topic: s.topic, address: account.split(":")[2] };
      onAddress(account.split(":")[2]);
      save({ topic: s.topic, address: account.split(":")[2] });
      say("");
    } catch {
      if (generation.current === id)
        say(
          "Connection failed, declined or expired. Check your project ID and Testnet, then close and retry.",
        );
    } finally {
      if (generation.current === id) image("");
    }
  }
  return (
    <>
      <button className="wallet" onClick={open}>
        <Icon name="wallet" />
        {session
          ? session.address.slice(0, 4) + "…" + session.address.slice(-4)
          : "Connect Wallet"}
      </button>
      <dialog
        ref={dialog}
        onClose={() => {
          generation.current++;
          image("");
        }}
        style={{
          width: "min(92vw,390px)",
          padding: 24,
          color: "white",
          background: "#0b162b",
          border: "1px solid #375777",
          borderRadius: 22,
          textAlign: "center",
          overflowWrap: "anywhere",
        }}
      >
        <strong style={{ color: "#85f2df" }}>POAPS · Stellar Testnet</strong>
        <h2>{session ? "Wallet connected" : "WalletConnect"}</h2>
        {qr && (
          <img
            src={qr}
            alt="WalletConnect pairing code"
            style={{ width: "100%", borderRadius: 10 }}
          />
        )}
        <p role="status">{message}</p>
        {session && (
          <>
            <p>{session.address}</p>
            <p>
              Farm progress is saved for this address in this browser.
              Contributions require your approval.
            </p>
            <button
              className="enter"
              onClick={async () => {
                try {
                  await disconnect(session.topic);
                  save(undefined);
                  connected = undefined;
                  onAddress();
                  dialog.current?.close();
                } catch {
                  say("Check the session in Varial.");
                }
              }}
            >
              Disconnect
            </button>
          </>
        )}
        <button
          style={{ margin: "12px auto 0", padding: 10, color: "white" }}
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
      </dialog>
    </>
  );
}
