import {
  Address,
  Keypair,
  Transaction,
  Contract,
  Networks,
  TransactionBuilder,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";
import { id } from "./genesis.mts";
const server = new rpc.Server("https://soroban-testnet.stellar.org");
export async function preview(address: string) {
  const account = await server.getAccount(address);
  const tx = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      new Contract(id).call("contribute", new Address(address).toScVal()),
    )
    .setTimeout(180)
    .build();
  const res = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(res) || !res.result)
    throw Error("Simulation rejected");
  const p = scValToNative(res.result.retval);
  const ready = rpc.assembleTransaction(tx, res).build();
  if (Number(ready.fee) > 1000000 || p.name !== "Genesis")
    throw Error("Unexpected fee or planet");
  const hash = Buffer.from(ready.hash()).toString("hex");
  const expires = Number(ready.timeBounds?.maxTime);
  for (const [k, v] of proposals)
    if (v.expires < Date.now() / 1000) proposals.delete(k);
  if (proposals.size > 500) throw Error("Too many previews");
  proposals.set(hash, { address, expires });
  return {
    hash,
    expires,
    xdr: ready.toXDR(),
    fee: Number(ready.fee) / 1e7,
    name: p.name,
    health: Number(p.health),
    xp: String(p.xp),
    players: Number(p.players),
    contributions: String(p.contributions),
  };
}

const proposals = new Map<string, { address: string; expires: number }>();
export async function submit(hash: string, signed: string) {
  const entry = proposals.get(hash);
  if (!entry || entry.expires <= Date.now() / 1000)
    return { status: "INVALID" };
  const tx = TransactionBuilder.fromXDR(signed, Networks.TESTNET);
  if (
    !(tx instanceof Transaction) ||
    tx.source !== entry.address ||
    Buffer.from(tx.hash()).toString("hex") !== hash ||
    tx.signatures.length !== 1 ||
    !(await Keypair.fromPublicKey(entry.address).verify(
      tx.hash(),
      tx.signatures[0].signature,
    ))
  )
    return { status: "INVALID" };
  const sent = await server.sendTransaction(tx);
  return { status: sent.status };
}
export async function check(hash: string) {
  const result = await server.getTransaction(hash);
  return { status: result.status };
}
