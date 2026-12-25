import "server-only";
import { localOnly, readAccount, storeAccount, type Account } from "./owner";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
export const remote = Boolean(url && token && (!process.env.VERCEL || process.env.VERCEL_ENV === "production"));
export function enabled(host: string | null) {
  return remote ? !!host && !!process.env.PORTFOLIO_OWNER : localOnly(host);
}

export async function redis(...cmd: string[]) {
  if (!remote || !url?.startsWith("https://")) throw Error("Storage unavailable");
  const response = await fetch(url, {
    method: "POST", cache: "no-store", redirect: "error",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(cmd), signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error("Storage unavailable");
  const data = await response.json();
  if (data.error) throw Error("Storage command failed");
  return data.result as string | number | null;
}

export async function owner(): Promise<Account | null> {
  if (!remote) return readAccount();
  const raw = await redis("GET", "portfolio:owner");
  if (raw) return JSON.parse(String(raw));
  const seed = JSON.parse(Buffer.from(process.env.PORTFOLIO_OWNER!, "base64url").toString());
  if (!seed.username || !seed.hash || !seed.salt) throw Error("Invalid owner setup");
  await redis("SET", "portfolio:owner", JSON.stringify(seed), "NX");
  return JSON.parse(String(await redis("GET", "portfolio:owner")));
}

export async function commit(account: Account, original: string) {
  if (!remote) { storeAccount(account); return true; }
  return Boolean(await redis("EVAL",
    "if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1",
    "1", "portfolio:owner", original, JSON.stringify(account)));
}

export async function limited() {
  return Number(await redis("EVAL",
    "local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],60) end return n",
    "1", "portfolio:attempts")) > 5;
}
