import type { DesignSpec } from './spec';

/**
 * How a mark arrives: one stylesheet, written once, for the page and for the
 * animated file in the download. The shapes are the mark's own elements, in
 * the order the sketch wrote them.
 */

type Motion = NonNullable<DesignSpec['motion']>;

const SHAPES = /<(rect|circle|ellipse|line|polygon|polyline|path)\b/g;

/** Gives every shape a path length of 1, so one dash rule draws any of them. */
export const drawable = (svg: string) => svg.replace(SHAPES, '<$1 pathLength="1"');

export const shapeCount = (svg: string) => svg.match(SHAPES)?.length ?? 0;

export function timing(motion: Motion, shapes: number) {
  const slow = motion.tempo === 'slow';
  const each = slow ? 900 : 500;
  const gap = motion.move === 'wipe' ? 0 : slow ? 220 : 120;
  return { each, gap, total: each + gap * Math.max(0, shapes - 1) };
}

/** The stylesheet. `scope` is a selector for the element that holds the <svg>. */
export function motionCss(scope: string, motion: Motion, shapes: number): string {
  const { each, gap } = timing(motion, shapes);
  const shape = `${scope} svg > g > *`;
  const delays = Array.from({ length: shapes }, (_, i) => `${shape}:nth-child(${i + 1}) { animation-delay: ${i * gap}ms; }`);
  const rule = {
    draw: `${shape} { stroke-dasharray: 1; animation: mark-draw ${each}ms ease-in-out both; }`,
    rise: `${shape} { animation: mark-rise ${each}ms cubic-bezier(.2,.7,.2,1) both; }`,
    pop: `${shape} { transform-box: fill-box; transform-origin: center; animation: mark-pop ${each}ms cubic-bezier(.3,1.4,.5,1) both; }`,
    wipe: `${scope} svg { animation: mark-wipe ${each}ms cubic-bezier(.6,0,.2,1) both; }`,
  }[motion.move];
  return [
    '@keyframes mark-draw { from { stroke-dashoffset: 1; fill-opacity: 0; } to { stroke-dashoffset: 0; fill-opacity: 1; } }',
    '@keyframes mark-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }',
    '@keyframes mark-pop { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }',
    '@keyframes mark-wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }',
    '@keyframes mark-after { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }',
    rule,
    ...(motion.move === 'wipe' ? [] : delays),
    `@media (prefers-reduced-motion: reduce) { ${scope} svg, ${shape}, ${scope} .after { animation: none !important; } }`,
  ].join('\n');
}

/** The mark as one SVG file that plays on its own when opened. */
export function animatedSvg(painted: string, motion: Motion): string {
  const svg = drawable(painted);
  const css = motionCss(':root', motion, shapeCount(svg)).replaceAll(':root svg > g', 'svg > g').replaceAll(':root svg', 'svg');
  return svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
}
