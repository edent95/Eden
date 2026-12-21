import React from 'react';

/**
 * Illustrations for `/for/inkfind` (pages/InkfindPlanPage.tsx, styles/pages/inkfind-art.css).
 * Page-local on purpose: the page is unlisted, so these are not in css-art.registry.ts (the registry
 * feeds a public gallery and would become an entry point).
 * Rules (system-story skill): Fibonacci canvases (banner 610 × 233 = 377 golden rectangle + 233 square,
 * seam at 610/φ, stamp on the golden point (377, 144); specimens 144 × 89; spots 144 × 144, 89 × 144,
 * 34 × 34); circles, rounded rectangles, straight polygons and circular arcs only; scenery is flat
 * fills with no outlines, hues are one base turned by the golden angle in OKLCH (`--ia-c0…c5`).
 * The one exception is the tattoo itself: ink lines on skin are the subject, so they are strokes.
 * No words inside the art. Everything animates once when `on` turns true; reduced motion shows the end.
 */

const a11y = (label?: string) => (label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const });
const cls = (base: string, on: boolean) => `${base}${on ? ' is-in' : ''}`;
const polar = (r: number, deg: number): [number, number] => [
  Math.round(r * Math.cos((deg * Math.PI) / 180) * 100) / 100,
  Math.round(r * Math.sin((deg * Math.PI) / 180) * 100) / 100,
];

const Tick: React.FC<{ x: number; y: number; r: number; delay?: number }> = ({ x, y, r, delay = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="ia-pop" style={{ transitionDelay: `${delay}ms` }}>
      <circle r={r} className="ia-f1" />
      <path d={`M${-r * 0.44} 0 L${-r * 0.12} ${r * 0.36} L${r * 0.48} ${-r * 0.32}`} className="ia-glyph" style={{ strokeWidth: Math.max(1.4, r * 0.3) }} />
    </g>
  </g>
);

const Cross: React.FC<{ x: number; y: number; r: number; delay?: number }> = ({ x, y, r, delay = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="ia-pop" style={{ transitionDelay: `${delay}ms` }}>
      <circle r={r} className="ia-f5" />
      <g transform="rotate(45)"><rect x={-r * 0.55} y={-r * 0.14} width={r * 1.1} height={r * 0.28} rx={r * 0.14} className="ia-fp" /></g>
      <g transform="rotate(-45)"><rect x={-r * 0.55} y={-r * 0.14} width={r * 1.1} height={r * 0.28} rx={r * 0.14} className="ia-fp" /></g>
    </g>
  </g>
);

/** Fine-line flower, about 40 wide × 62 tall, origin at the foot of the stem. */
const Flower: React.FC<{ w?: number }> = ({ w = 0.9 }) => (
  <g className="ia-ln" style={{ strokeWidth: w }}>
    <path pathLength={1} className="ia-draw" d="M0 0 L0 -32" />
    <path pathLength={1} className="ia-draw" d="M0 -10 A14 14 0 0 1 -16 -22 A14 14 0 0 1 0 -10 Z" />
    <path pathLength={1} className="ia-draw" d="M0 -18 A14 14 0 0 0 16 -30 A14 14 0 0 0 0 -18 Z" />
    {[0, 60, 120, 180, 240, 300].map((deg) => {
      const [x, y] = polar(8, deg);
      return <circle key={deg} pathLength={1} className="ia-draw" cx={x} cy={y - 46} r="7" />;
    })}
    <circle pathLength={1} className="ia-draw" cx="0" cy="-46" r="3" />
  </g>
);

/* ---------- six style specimens, 144 × 89, a swatch of skin each ---------- */

export type SpecimenKind = 'fine' | 'black' | 'oriental' | 'western' | 'colour' | 'hand';

const SpecimenInk: React.FC<{ kind: SpecimenKind; clip: string }> = ({ kind, clip }) => {
  if (kind === 'fine') return <g transform="translate(72 80)"><Flower /></g>;

  if (kind === 'black') {
    return (
      <g transform="translate(72 44.5)">
        {Array.from({ length: 16 }, (_, i) => {
          const [x, y] = polar(34, i * 22.5);
          return <circle key={i} cx={x} cy={y} r="1.3" className="ia-ink ia-dot" style={{ transitionDelay: `${600 + i * 30}ms` }} />;
        })}
        <circle pathLength={1} r="28" className="ia-ln ia-draw" style={{ strokeWidth: 1.5 }} />
        {Array.from({ length: 8 }, (_, i) => {
          const deg = i * 45 - 90;
          const points = [polar(9, deg), polar(15, deg - 14), polar(26, deg), polar(15, deg + 14)].map((p) => p.join(',')).join(' ');
          return <polygon key={i} points={points} className="ia-ink ia-fade" style={{ fillOpacity: i % 2 ? 0.42 : 1, transitionDelay: `${200 + i * 60}ms` }} />;
        })}
        <circle r="6" className="ia-ink ia-fade" />
      </g>
    );
  }

  if (kind === 'oriental') {
    const rows = [
      { y: 63, xs: [0, 26, 52, 78, 104, 130, 156] },
      { y: 76, xs: [13, 39, 65, 91, 117, 143] },
      { y: 89, xs: [0, 26, 52, 78, 104, 130, 156] },
    ];
    return (
      <g clipPath={`url(#${clip})`}>
        <circle cx="103" cy="30" r="13" className="ia-f0 ia-fade" style={{ transitionDelay: '500ms' }} />
        {rows.map((row) => row.xs.map((x) => (
          <g key={`${row.y}-${x}`} transform={`translate(${x} ${row.y})`}>
            <circle r="13" className="ia-fskin" />
            {[13, 8.5, 4].map((r) => (
              <path key={r} pathLength={1} className="ia-ln ia-draw" style={{ strokeWidth: 1.8 }} d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`} />
            ))}
          </g>
        )))}
      </g>
    );
  }

  if (kind === 'western') {
    return (
      <g transform="translate(72 40)">
        <path className="ia-f1 ia-bold ia-fade" d="M-19 8 A16 16 0 0 1 -38 -6 A16 16 0 0 1 -19 8 Z" />
        <path className="ia-f1 ia-bold ia-fade" d="M19 8 A16 16 0 0 0 38 -6 A16 16 0 0 0 19 8 Z" />
        <path className="ia-f0 ia-bold ia-fade" d="M0 24 L-18.6 2.5 A11 11 0 1 1 0 -9.5 A11 11 0 1 1 18.6 2.5 Z" />
        <g transform="rotate(-7)">
          <polygon className="ia-fpaper ia-bold ia-fade" points="-34,3 -26,9 -34,15 -22,15 -22,3" />
          <polygon className="ia-fpaper ia-bold ia-fade" points="34,3 26,9 34,15 22,15 22,3" />
          <rect className="ia-fpaper ia-bold ia-fade" x="-26" y="1" width="52" height="12" rx="2" />
        </g>
      </g>
    );
  }

  if (kind === 'colour') {
    const petals = ['ia-f4', 'ia-f2', 'ia-f5', 'ia-f0', 'ia-f3'];
    return (
      <g transform="translate(72 40)">
        <path className="ia-wash-stem ia-fade" d="M-3 24 L-8 44" />
        {petals.map((fill, i) => {
          const [x, y] = polar(11, i * 72 - 90);
          return <circle key={fill} cx={x} cy={y} r="12" className={`${fill} ia-wash`} style={{ transitionDelay: `${i * 110}ms` }} />;
        })}
        <circle r="4" className="ia-f3d ia-wash" style={{ transitionDelay: '600ms' }} />
        {[[-34, -18, 2.4, 'ia-f4'], [-42, -6, 1.4, 'ia-f2'], [33, -22, 2, 'ia-f5'], [41, -12, 1.2, 'ia-f0'], [30, 22, 1.8, 'ia-f4'], [-28, 20, 1.3, 'ia-f5']].map(([x, y, r, fill], i) => (
          <circle key={i} cx={x as number} cy={y as number} r={r as number} className={`${fill} ia-wash`} style={{ transitionDelay: `${650 + i * 50}ms` }} />
        ))}
      </g>
    );
  }

  const dots: [number, number][] = [];
  for (let i = -3; i <= 3; i += 1) for (let j = -3; j <= 3; j += 1) if (Math.abs(i) + Math.abs(j) <= 3) dots.push([i * 7, j * 7]);
  for (let x = 32; x <= 58; x += 6.5) dots.push([x, 0], [-x, 0]);
  return (
    <g transform="translate(72 44.5)">
      {dots.map(([x, y], i) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="1.7" className="ia-ink ia-dot" style={{ transitionDelay: `${i * 28}ms` }} />
      ))}
    </g>
  );
};

export const StyleSpecimen: React.FC<{ kind: SpecimenKind; on: boolean }> = ({ kind, on }) => {
  const clip = React.useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 144 89" className={cls('ia ia-specimen', on)} aria-hidden="true">
      <defs><clipPath id={clip}><rect width="144" height="89" rx="13" /></clipPath></defs>
      <rect width="144" height="89" rx="13" className="ia-fskin" />
      <g className="ia-aging"><SpecimenInk kind={kind} clip={clip} /></g>
    </svg>
  );
};

/* ---------- banner, 610 × 233: the studio on the left, the guide on the right ---------- */

export const InkBanner: React.FC<{ on: boolean; label: string }> = ({ on, label }) => (
  <svg viewBox="0 0 610 233" className={cls('ia ia-banner', on)} {...a11y(label)}>
    <rect width="377" height="233" className="ia-bg1" />
    <rect x="377" width="233" height="233" className="ia-bg2" />
    {/* lamp */}
    <circle cx="55" cy="34" r="34" className="ia-f3 ia-glow" />
    <circle cx="55" cy="34" r="21" className="ia-f3" />
    {/* table and ink cups */}
    <rect y="178" width="377" height="55" className="ia-table" />
    {[['ia-f0', 297], ['ia-f4', 316], ['ia-f1', 335]].map(([fill, x]) => (
      <g key={fill as string} transform={`translate(${x} 160)`}>
        <rect width="13" height="18" rx="3" className="ia-fp" />
        <circle cx="6.5" cy="5" r="4" className={fill as string} />
      </g>
    ))}
    {/* arm on the table, tattoo being drawn */}
    <rect x="-21" y="123" width="288" height="55" rx="27.5" className="ia-fskin" />
    <rect x="-21" y="117" width="55" height="67" rx="8" className="ia-f4" />
    <g transform="translate(118 150) rotate(90)"><Flower w={1.1} /></g>
    {/* machine in a gloved hand */}
    <g transform="translate(196 70)">
      <g className="ia-machine">
        <g transform="rotate(22)">
          <rect x="-1" y="55" width="2" height="24" rx="1" className="ia-ink" />
          <rect x="-17" y="0" width="34" height="21" rx="5" className="ia-night" />
          <circle cx="0" cy="10.5" r="6" className="ia-f0" />
          <rect x="-6.5" y="21" width="13" height="34" rx="4" className="ia-f0d" />
          <circle cx="2" cy="34" r="13" className="ia-f4t" />
        </g>
      </g>
    </g>
    {/* the guide on a phone */}
    <rect x="449" y="34" width="89" height="165" rx="13" className="ia-night" />
    <rect x="454" y="42" width="79" height="149" rx="8" className="ia-fp" />
    <g className="ia-row" style={{ transitionDelay: '900ms' }}>
      <rect x="461" y="50" width="65" height="42" rx="5" className="ia-fskin" />
      <circle cx="493.5" cy="71" r="8" className="ia-ink" />
      <circle cx="493.5" cy="71" r="3" className="ia-fskin" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const [x, y] = polar(13, deg);
        return <circle key={deg} cx={493.5 + x} cy={71 + y} r="1.6" className="ia-ink" />;
      })}
    </g>
    <g className="ia-row" style={{ transitionDelay: '1150ms' }}>
      <rect x="461" y="99" width="40" height="5" rx="2.5" className="ia-ink" />
      <rect x="461" y="111" width="65" height="6" rx="3" className="ia-fl" />
      <rect x="474" y="111" width="34" height="6" rx="3" className="ia-f0" />
    </g>
    {[130, 148, 166].map((y, i) => (
      <g key={y} className="ia-row" style={{ transitionDelay: `${1400 + i * 220}ms` }}>
        <circle cx="467" cy={y} r="5" className="ia-f1" />
        <path d={`M${467 - 2.2} ${y} L${467 - 0.6} ${y + 1.8} L${467 + 2.4} ${y - 1.6}`} className="ia-glyph" style={{ strokeWidth: 1.5 }} />
        <rect x="477" y={y - 2} width={i === 1 ? 34 : 44} height="4" rx="2" className="ia-fl" />
      </g>
    ))}
    {/* stamp on the golden point */}
    <circle cx="377" cy="144" r="27" className="ia-f1t" />
    <Tick x={377} y={144} r={21} delay={2100} />
  </svg>
);

/* ---------- how much skin: half sleeve and full sleeve, 89 × 144 ---------- */

export const SleeveArt: React.FC<{ on: boolean; full: boolean }> = ({ on, full }) => (
  <svg viewBox="0 0 89 144" className={cls('ia ia-sleeve', on)} aria-hidden="true">
    <circle cx="44.5" cy="24" r="18" className="ia-fskin" />
    <rect x="27.5" y="21" width="34" height="58" rx="13" className="ia-fskin" />
    <rect x="29.5" y="70" width="30" height="52" rx="13" className="ia-fskin" />
    <rect x="31.5" y="114" width="26" height="28" rx="11" className="ia-fskin" />
    <g className="ia-cover">
      <circle cx="44.5" cy="24" r="18" className="ia-ink" />
      <rect x="27.5" y="21" width="34" height="55" rx="13" className="ia-ink" />
    </g>
    {full ? (
      <g className="ia-cover" style={{ transitionDelay: '450ms' }}>
        <rect x="29.5" y="70" width="30" height="48" rx="13" className="ia-ink" />
      </g>
    ) : null}
  </svg>
);

/* ---------- photo rules, 144 × 144: one that counts, one that does not ---------- */

export const PhotoArt: React.FC<{ on: boolean; good: boolean }> = ({ on, good }) => (
  <svg viewBox="0 0 144 144" className={cls('ia ia-photo', on)} aria-hidden="true">
    <rect width="144" height="144" rx="13" className="ia-bg1" />
    {good ? (
      <>
        <rect x="21" y="21" width="102" height="89" rx="13" className="ia-fskin" />
        <g transform="translate(72 100)"><Flower w={1} /></g>
        <rect x="21" y="116" width="102" height="10" rx="2" className="ia-fp" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={25 + i * 8.5} y="116" width="1" height={i % 2 ? 4 : 6} className="ia-ink" />
        ))}
        <Tick x={121} y={23} r={13} delay={900} />
      </>
    ) : (
      <>
        <g transform="rotate(-15 72 72)">
          <rect x="21" y="27" width="102" height="89" rx="13" className="ia-fskin" />
          <g transform="translate(72 106)" className="ia-blurred"><Flower w={1.6} /></g>
          <rect x="21" y="27" width="102" height="89" rx="13" className="ia-f5 ia-tint" />
          <circle cx="58" cy="56" r="21" className="ia-fp ia-glare" />
        </g>
        <Cross x={121} y={23} r={13} delay={900} />
      </>
    )}
  </svg>
);

/* ---------- small spots, 34 × 34 ---------- */

export type SpotKind = 'design' | 'changes' | 'touchup' | 'deposit';

export const Spot: React.FC<{ kind: SpotKind }> = ({ kind }) => (
  <svg viewBox="0 0 34 34" className="ia ia-spot" aria-hidden="true">
    {kind === 'design' ? (
      <>
        <rect width="34" height="34" rx="8" className="ia-f3t" />
        <rect x="8" y="6" width="15" height="21" rx="2" className="ia-fp" />
        <g transform="translate(22 9) rotate(35)">
          <rect x="-2" y="0" width="4" height="14" rx="1" className="ia-f3" />
          <polygon points="-2,14 2,14 0,18" className="ia-ink" />
        </g>
      </>
    ) : null}
    {kind === 'changes' ? (
      <>
        <rect width="34" height="34" rx="8" className="ia-f2t" />
        <rect x="6" y="9" width="13" height="18" rx="2" className="ia-f2" />
        <rect x="11" y="7" width="13" height="18" rx="2" className="ia-f2d" />
        <rect x="16" y="5" width="13" height="18" rx="2" className="ia-fp" />
      </>
    ) : null}
    {kind === 'touchup' ? (
      <>
        <rect width="34" height="34" rx="8" className="ia-f4t" />
        <polygon points="17,5 10.5,17 23.5,17" className="ia-f4" />
        <circle cx="17" cy="20" r="8" className="ia-f4" />
        <circle cx="14" cy="21" r="2" className="ia-f4t" />
      </>
    ) : null}
    {kind === 'deposit' ? (
      <>
        <rect width="34" height="34" rx="8" className="ia-f1t" />
        <circle cx="14" cy="19" r="8" className="ia-f3d" />
        <circle cx="20" cy="15" r="8" className="ia-f3" />
        <circle cx="20" cy="15" r="5" className="ia-f3t" />
      </>
    ) : null}
  </svg>
);
