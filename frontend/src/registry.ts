import {
  Account,
  Address,
  Contract,
  Networks,
  TransactionBuilder,
  Transaction,
  Keypair,
  rpc,
  scValToNative,
  nativeToScVal,
  xdr,
} from "@stellar/stellar-sdk";
const treasury = "GBB7SEKR3UXV5BQYWU74OWV3CXBW53XRW5VGHYTTMZIMWPXZRHUAWPM7";
const native = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const registry = new Contract(
  "CA566CJYVJPNSUS4HDL5XMZH5J2WF2LWMK5SGJAH33BNMFCIRK3BAH75",
);
const server = new rpc.Server("https://soroban-testnet.stellar.org", {
  timeout: 12000,
});
const u = (v: number) => nativeToScVal(v, { type: "u32" });
const str = (v: string) => nativeToScVal(v, { type: "string" });
function build(account: Account, method: string, args: xdr.ScVal[]) {
  return new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(registry.call(method, ...args))
    .setTimeout(180)
    .build();
}
async function read(method: string, ...args: xdr.ScVal[]) {
  const r = await server.simulateTransaction(
    build(new Account(treasury, "0"), method, args),
  );
  if (!rpc.Api.isSimulationSuccess(r) || !r.result)
    throw Error("Registry unavailable");
  return scValToNative(r.result.retval);
}
export type Offer = { id: number; design: number; tier: number; price: bigint };
export type World = { name: string; owner: string; offer: Offer };
export async function offer(
  design: number,
  price: number,
  tier: number,
): Promise<Offer> {
  const o = await read("get_offer", u(design));
  if (o.design !== design || o.price !== BigInt(price * 1e7) || o.tier !== tier)
    throw Error();
  return o;
}
export async function search(
  query: string,
  start: number,
  address?: string,
): Promise<World[]> {
  let ids: number[];
  if (query) {
    const id = await read("find_name", str(query));
    ids = id ? [id] : [];
  } else
    ids = address
      ? await read(
          "get_owned_planets",
          new Address(address).toScVal(),
          u(start),
          u(5),
        )
      : await read("get_planets", u(start), u(5));
  return Promise.all(ids.map((id) => read("get_planet", u(id))));
}
export async function preview(buyer: string, name: string, o: Offer) {
  const cfg = await read("get_config");
  if (cfg.native !== native || cfg.treasury !== treasury) throw Error();
  if (!(await read("is_name_available", str(name))))
    throw Error("Name unavailable");
  const tx = build(await server.getAccount(buyer), "purchase_planet", [
    new Address(buyer).toScVal(),
    u(o.id),
    str(name),
    nativeToScVal(o.price, { type: "i128" }),
  ]);
  const r = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(r) || !r.result) throw Error();
  const p: World = scValToNative(r.result.retval);
  const ready = rpc.assembleTransaction(tx, r).build();
  const fee = Number(ready.fee);
  if (
    p.owner !== buyer ||
    p.name !== name ||
    p.offer.id !== o.id ||
    p.offer.price !== o.price ||
    p.offer.design !== o.design ||
    p.offer.tier !== o.tier ||
    !Number.isSafeInteger(fee) ||
    fee > 1000000
  )
    throw Error();
  return {
    buyer,
    fee: fee / 1e7,
    xdr: ready.toXDR(),
    hash: hex(ready.hash()),
    expires: Number(ready.timeBounds?.maxTime),
  };
}
export type Quote = Awaited<ReturnType<typeof preview>>;
export async function submit(q: Quote, signed: string) {
  const tx = TransactionBuilder.fromXDR(signed, Networks.TESTNET);
  if (
    !(tx instanceof Transaction) ||
    hex(tx.hash()) !== q.hash ||
    tx.source !== q.buyer ||
    tx.signatures.length !== 1 ||
    !(await Keypair.fromPublicKey(q.buyer).verify(
      tx.hash(),
      tx.signatures[0].signature,
    )) ||
    Date.now() >= q.expires * 1000
  )
    throw Error();
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") return "FAILED";
  for (let i = 0; i < 15; i++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const r = await server.getTransaction(q.hash);
    if (r.status !== "NOT_FOUND") return r.status;
  }
  return "UNKNOWN";
}
function hex(bytes: Uint8Array) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
