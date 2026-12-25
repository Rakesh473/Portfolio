import { Portfolio } from "@/components/Portfolio";
import { getSite } from "@/lib/server/content";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = site.name + " | " + site.headline;
  return { title, description: site.intro, openGraph: { title, description: site.intro } };
}

export default async function Home() {
  return <Portfolio site={await getSite()} />;
}
