import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { enabled, owner } from "@/lib/server/remote";
import { cookieName, signedIn } from "@/lib/server/owner";
import { Draft } from "./draft";

export const metadata = { title: "Portfolio preview", robots: { index: false, follow: false } };

export default async function PreviewPage() {
  if (!enabled((await headers()).get("host"))) notFound();
  const account = await owner();
  if (!account || !signedIn(account, (await cookies()).get(cookieName)?.value)) notFound();
  return <Draft />;
}
