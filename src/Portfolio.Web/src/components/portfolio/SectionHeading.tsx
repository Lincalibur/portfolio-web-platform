import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
}

/** Datasheet-style section heading: "02 — Selected work" rule, then title + intro. */
export function SectionHeading({ index, label, title, intro, id }: SectionHeadingProps) {
  return (
    <Reveal className="section-heading">
      <p className="section-heading__rule">
        <span className="section-heading__index">{index}</span>
        <span className="section-heading__label">{label}</span>
      </p>
      <h2 id={id}>{title}</h2>
      {intro && <p className="section-heading__intro">{intro}</p>}
    </Reveal>
  );
}
