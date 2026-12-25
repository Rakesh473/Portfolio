import { readFileSync } from "node:fs";
import { derive, matches, starter, storeAccount, readAccount } from "../lib/server/owner";

async function run() {
  const input = readFileSync(starter, "utf8");
  const username = /^Username:[ \t]*(.+)$/im.exec(input)?.[1].trim();
  const password = /^Password:[ \t]*(.+)$/im.exec(input)?.[1].trim();
  if (!username || !password || password.length > 256) throw Error("Check the private login file.");
  const account = { ...await derive(password), username, temporary: false };
  storeAccount(account);
  if (!await matches(readAccount()!, password)) throw Error("Account verification failed");
  console.log("Owner verified. Password meets 12-character recommendation:", password.length >= 12);
}
void run();
