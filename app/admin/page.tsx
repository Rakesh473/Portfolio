import { enabled, owner as getOwner, remote } from "@/lib/server/remote";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { existsSync } from "node:fs";
import { cookieName, signedIn, starter } from "@/lib/server/owner";
import { getSite, revision } from "@/lib/server/content";
import { Editor } from "./editor";
import { SignIn } from "./access";
import "./admin.css";

export const metadata = { title: "Portfolio editor", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!enabled((await headers()).get("host"))) notFound();
  const owner = await getOwner();
  if (!owner) notFound();
  const site = await getSite();
  if (!signedIn(owner, (await cookies()).get(cookieName)?.value)) {
    return <SignIn name={site.name} initials={site.initials} />;
  }
  return <Editor initial={site} version={revision(site)} githubEnabled={!!process.env.PORTFOLIO_GITHUB_TOKEN?.trim()}
    temporary={!remote && owner.temporary !== false && existsSync(starter)} />;
}
