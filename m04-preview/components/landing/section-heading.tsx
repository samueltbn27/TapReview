import type { ReactNode } from "react";

export function SectionHeading({
  id, eyebrow, title, intro,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: string;
}) {
  return (
    <header className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {intro && <p className="section-intro">{intro}</p>}
    </header>
  );
}
