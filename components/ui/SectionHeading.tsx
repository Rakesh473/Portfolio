export function SectionHeading({ index, title }: { index: string; title: string }) {
  return (
    <h2 className="section-title">
      <span aria-hidden>{index} /</span> {title}<span className="accent">.</span>
    </h2>
  );
}
