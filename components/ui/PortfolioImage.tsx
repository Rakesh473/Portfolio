import Image from "next/image";

export function PortfolioImage({ src, title }: { src: string; title: string }) {
  return <a href={src} target="_blank" rel="noopener noreferrer" className="portfolio-image"
    aria-label={"Open full image for " + title}>
    <Image unoptimized src={src} width={800} height={560} alt={title} />
  </a>;
}
