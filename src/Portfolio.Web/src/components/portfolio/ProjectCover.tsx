import type { ReactNode } from 'react';
import type { ProjectCover as CoverKind } from '../../data/portfolio';

/*
 * Schematic-style illustrations for project cards. Drawn with theme colours
 * (see .pc-* classes in Projects.css) so they work in light and dark mode.
 * viewBox is 400 × 240.
 */

const motifs: Record<CoverKind, ReactNode> = {
  phone: (
    <>
      <rect className="pc-line pc-fill" x="118" y="28" width="96" height="184" rx="16" />
      <rect className="pc-line" x="150" y="38" width="32" height="5" rx="2.5" />
      <path className="pc-soft" d="M130 150h72M130 170h52M130 186h62" />
      <polyline className="pc-accent" points="128,118 146,118 154,96 164,134 172,82 180,118 204,118" />
      <path className="pc-line" d="M232 100a26 26 0 0 1 0 40M244 88a42 42 0 0 1 0 64" />
      <rect className="pc-line pc-fill" x="268" y="84" width="54" height="72" rx="12" />
      <path className="pc-line" d="M281 84V62h28v22M281 156v22h28v-22" />
      <circle className="pc-dot" cx="295" cy="120" r="4" />
    </>
  ),
  pcb: (
    <>
      <rect className="pc-line pc-fill" x="40" y="34" width="320" height="172" rx="10" />
      <rect className="pc-line pc-fill" x="164" y="86" width="72" height="68" rx="3" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <path className="pc-line" d={`M${172 + i * 11} 86v-8M${172 + i * 11} 154v8`} />
          <path className="pc-line" d={`M164 ${94 + i * 10}h-8M236 ${94 + i * 10}h8`} />
        </g>
      ))}
      <path className="pc-soft" d="M156 94H96V60M156 114H112v52H70M244 104h48V64h40M244 134h34v40h52M183 162v28h-60" />
      <path className="pc-accent" d="M244 114h70v-28M200 78V50h88" />
      {[[96, 60], [70, 166], [332, 64], [330, 174], [123, 190], [314, 86], [288, 50]].map(([x, y]) => (
        <circle key={`${x}-${y}`} className="pc-pad" cx={x} cy={y} r="5" />
      ))}
      <circle className="pc-line" cx="58" cy="52" r="6" />
      <circle className="pc-line" cx="342" cy="188" r="6" />
    </>
  ),
  route: (
    <>
      <path className="pc-soft" d="M30 70c60 10 90-30 150-20s110 40 190 20M20 170c80-20 120 20 190 0s110-30 170-10" />
      <path className="pc-accent pc-dash" d="M72 178L132 96L214 140L268 66L338 120" />
      {[[72, 178, '1'], [132, 96, '2'], [214, 140, '3'], [268, 66, '4'], [338, 120, '5']].map(([x, y, n]) => (
        <g key={n}>
          <circle className="pc-line pc-fill" cx={x} cy={y} r="13" />
          <text className="pc-num" x={x} y={Number(y) + 4} textAnchor="middle">
            {n}
          </text>
        </g>
      ))}
    </>
  ),
  browser: (
    <>
      <rect className="pc-line pc-fill" x="52" y="30" width="296" height="180" rx="10" />
      <path className="pc-line" d="M52 56h296" />
      {[68, 80, 92].map((x) => (
        <circle key={x} className="pc-line" cx={x} cy="43" r="3.5" />
      ))}
      <rect className="pc-soft" x="112" y="38" width="176" height="10" rx="5" />
      <rect className="pc-accent-fill" x="72" y="76" width="120" height="14" rx="3" />
      <path className="pc-soft" d="M72 104h150M72 118h120M72 132h136" />
      <rect className="pc-line" x="244" y="76" width="84" height="76" rx="6" />
      <polyline className="pc-accent" points="252,138 270,120 284,128 302,100 320,108" />
      <rect className="pc-line" x="72" y="168" width="76" height="22" rx="5" />
      <rect className="pc-soft" x="160" y="168" width="76" height="22" rx="5" />
    </>
  ),
  lock: (
    <>
      <path className="pc-line" d="M170 112V86a30 30 0 0 1 60 0v26" />
      <rect className="pc-line pc-fill" x="152" y="110" width="96" height="82" rx="10" />
      <circle className="pc-dot" cx="200" cy="144" r="8" />
      <path className="pc-accent" d="M200 152v18" />
      <text className="pc-mono" x="34" y="60">sha256(answer)</text>
      <text className="pc-mono pc-mono--soft" x="34" y="78">9f86d0…0f00a08</text>
      <text className="pc-mono pc-mono--soft" x="270" y="186">track 04 / 04</text>
      <text className="pc-mono" x="270" y="204">unlock → next</text>
    </>
  ),
  chip: (
    <>
      <rect className="pc-line pc-fill" x="150" y="64" width="112" height="112" rx="6" />
      <rect className="pc-soft" x="168" y="82" width="76" height="76" rx="3" />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          className="pc-line"
          d={`M${160 + i * 13} 64v-12M${160 + i * 13} 176v12M150 ${74 + i * 13}h-12M262 ${74 + i * 13}h12`}
        />
      ))}
      <text className="pc-num" x="206" y="124" textAnchor="middle">S3</text>
      <rect className="pc-line pc-fill" x="38" y="96" width="44" height="48" rx="4" />
      <path className="pc-accent" d="M82 110h56M82 130h56" />
      <rect className="pc-line pc-fill" x="320" y="88" width="44" height="64" rx="4" />
      <path className="pc-soft" d="M274 100h46M274 140h46" />
      <path className="pc-line" d="M330 100h24M330 112h24M330 124h24" />
    </>
  ),
  data: (
    <>
      {[60, 112].map((y) => (
        <g key={y}>
          <ellipse className="pc-line pc-fill" cx="104" cy={y} rx="46" ry="12" />
          <path className="pc-line" d={`M58 ${y}v34M150 ${y}v34`} />
          <path className="pc-line" d={`M58 ${y + 34}a46 12 0 0 0 92 0`} />
        </g>
      ))}
      <path className="pc-accent" d="M164 120h56" />
      <path className="pc-accent" d="M212 112l8 8-8 8" />
      <rect className="pc-line pc-fill" x="236" y="60" width="128" height="120" rx="6" />
      <path className="pc-line" d="M236 84h128M236 108h128M236 132h128M236 156h128M280 60v120" />
      <rect className="pc-accent-fill" x="282" y="110" width="80" height="20" />
    </>
  ),
  flow: (
    <>
      {[
        [40, 'E'],
        [160, 'T'],
        [280, 'L'],
      ].map(([x, l]) => (
        <g key={l as string}>
          <rect
            className={l === 'T' ? 'pc-accent pc-fill' : 'pc-line pc-fill'}
            x={x as number}
            y="88"
            width="80"
            height="64"
            rx="8"
          />
          <text className="pc-num pc-num--lg" x={(x as number) + 40} y="128" textAnchor="middle">
            {l}
          </text>
        </g>
      ))}
      <path className="pc-line" d="M122 120h34M242 120h34M150 114l6 6-6 6M270 114l6 6-6 6" />
      <path className="pc-soft" d="M60 152v34h20M60 186h-20M320 152v30M300 182h40M300 194h40" />
      <path className="pc-soft" d="M80 88V56h240v32" />
      <text className="pc-mono pc-mono--soft" x="168" y="48">field_map()</text>
    </>
  ),
  radar: (
    <>
      {[30, 60, 90].map((r) => (
        <circle key={r} className="pc-line" cx="200" cy="120" r={r} />
      ))}
      <path className="pc-soft" d="M200 20v200M100 120h200" />
      <path className="pc-accent-fill pc-sweep" d="M200 120L290 120A90 90 0 0 0 263.6 56.4Z" />
      {[[240, 84], [168, 160], [262, 136], [150, 92]].map(([x, y]) => (
        <circle key={`${x}-${y}`} className="pc-dot" cx={x} cy={y} r="4" />
      ))}
    </>
  ),
  nodes: (
    <>
      <rect className="pc-accent pc-fill" x="160" y="30" width="80" height="34" rx="6" />
      <path className="pc-line" d="M200 64v24M90 88h220M90 88v20M200 88v20M310 88v20" />
      {[50, 160, 270].map((x) => (
        <rect key={x} className="pc-line pc-fill" x={x} y="108" width="80" height="34" rx="6" />
      ))}
      <path className="pc-soft" d="M90 142v24M310 142v24M200 142v24" />
      {[60, 170, 280].map((x) => (
        <g key={x}>
          <rect className="pc-soft" x={x} y="166" width="60" height="12" rx="3" />
          <rect className="pc-soft" x={x} y="186" width="44" height="12" rx="3" />
        </g>
      ))}
    </>
  ),
};

interface ProjectCoverProps {
  kind: CoverKind;
  label: string;
  image?: string;
  alt?: string;
}

export function ProjectCover({ kind, label, image, alt = '' }: ProjectCoverProps) {
  if (image) {
    return (
      <div className="project-cover project-cover--image">
        <img src={image} alt={alt} loading="lazy" />
      </div>
    );
  }

  return (
    <div className="project-cover" aria-hidden="true">
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
        {motifs[kind]}
      </svg>
      <span className="project-cover__label">{label}</span>
    </div>
  );
}
