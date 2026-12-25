import { randomBytes } from "node:crypto";
import { atomicWrite, derive, readAccount, starter, storeAccount } from "../lib/server/owner";

async function setup() {
  if (readAccount() && !process.argv.includes("--reset")) {
    console.log("Owner already configured. Use npm run admin:setup -- --reset for password recovery.");
    return;
  }
  const password = randomBytes(20).toString("base64url");
  storeAccount(await derive(password));
  atomicWrite(starter, [
    "Portfolio editor   |   http://127.0.0.1:3000/admin",
    "Username: admin",
    "Password: " + password,
    "",
    "Keep this file private. Change your password under Account to retire this password and remove this file.",
  ].join("\n"));
  console.log("Your local sign-in details are in .portfolio-admin/first-login.txt");
}
void setup();
