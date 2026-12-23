import {
  Account,
  Contract,
  Networks,
  TransactionBuilder,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";
export const id = "CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO";
export type Planet = {
  health: number;
  xp: string;
  players: number;
  contributions: string;
  last_activity: number;
};
const server = new rpc.Server("https://soroban-testnet.stellar.org");
export async function readPlanet(): Promise<Planet> {
  // Public simulation source. No keys or signing required.
  const source = new Account(
    "GCFNPR7FJ5LQPJTMHIKJVCY2B6J25TW3IGPDPWGIP3J4COLXOC3GNS52",
    "0",
  );
  const tx = new TransactionBuilder(source, {
    fee: "100",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(new Contract(id).call("get_planet"))
    .setTimeout(60)
    .build();
  const res = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(res) || !res.result)
    throw Error("Simulation unavailable");
  const p = scValToNative(res.result.retval);
  if (
    p.name !== "Genesis" ||
    !Number.isInteger(p.health) ||
    p.health < 0 ||
    p.health > 100
  )
    throw Error("Unexpected planet");
  return {
    ...p,
    xp: String(p.xp),
    contributions: String(p.contributions),
    last_activity: Number(p.last_activity),
  };
}
