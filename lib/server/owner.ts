import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

export const privateDir = path.resolve(".portfolio-admin");
export const starter = path.join(privateDir, "first-login.txt");
const accountPath = path.join(privateDir, "owner.json");

export type Account = {
  username?: string;
  temporary?: boolean;
  salt: string;
  hash: string;
  session?: { digest: string; expires: number };
};

export function localOnly(host: string | null) {
  return !process.env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host || "");
}

export function atomicWrite(file: string, data: string) {
  mkdirSync(path.dirname(file), { recursive: true });
  const temp = file + "." + randomUUID() + ".tmp";
  writeFileSync(temp, data, { mode: 0o600, flag: "wx" });
  renameSync(temp, file);
}

export function readAccount(): Account | null {
  return existsSync(accountPath) ? JSON.parse(readFileSync(accountPath, "utf8")) : null;
}

export function storeAccount(account: Account) {
  atomicWrite(accountPath, JSON.stringify(account));
  if (!account.session || account.temporary === false) {
    const seed = { username: account.username ?? "admin", hash: account.hash, salt: account.salt };
    atomicWrite(path.join(privateDir, "vercel-owner.txt"), Buffer.from(JSON.stringify(seed)).toString("base64url"));
  }
}

export function derive(password: string, salt = randomBytes(16).toString("hex")): Promise<Account> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 ** 2 },
      (err, key) => err ? reject(err) : resolve({ salt, hash: key.toString("hex") }));
  });
}

export async function matches(account: Account, password: string) {
  const candidate = await derive(password, account.salt);
  return timingSafeEqual(Buffer.from(candidate.hash), Buffer.from(account.hash));
}

export const cookieName = "portfolio_owner";
export const lifetime = 8 * 60 * 60;
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export function startSession(account: Account) {
  const token = randomBytes(32).toString("hex");
  account.session = { digest: digest(token), expires: Date.now() + lifetime * 1000 };
  return token;
}

export function signedIn(account: Account, token?: string) {
  return Boolean(token && account.session && account.session.expires > Date.now() &&
    timingSafeEqual(Buffer.from(account.session.digest), Buffer.from(digest(token))));
}
