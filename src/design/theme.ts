import { tokens } from '../theme';
import { ACCENTS, type Application, type DesignSpec, type Theme } from './spec';

const INK = '#0a0a0a';
const PAPER = '#ffffff';

/** An answer from before themes, or one missing a value, falls back to the plain setting. */
const PLAIN: Theme = { ground: 'paper', corners: 'soft', display: 'sans', weight: 'bold', button: 'ink' };

/** Whether black or white reads better on a colour. */
function on(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? INK : PAPER;
}

/** A sketch's BONES settings, worked out to the values a page draws with. */
export function resolve(spec: DesignSpec) {
  const theme = { ...PLAIN, ...spec.theme };
  const accent = ACCENTS[spec.accent] ?? INK;
  const dark = theme.ground === 'ink';
  const ink = dark ? PAPER : INK;
  // The mark is an image and needs plain colours; the page's ground may be a mix.
  const ground = dark ? INK : theme.ground === 'tint' ? `color-mix(in srgb, ${accent} 12%, ${PAPER})` : PAPER;
  const mono = theme.display === 'mono';
  const pixel = theme.display === 'pixel';
  return {
    theme,
    accent,
    ink,
    ground,
    /** The other end, for a reversed panel. */
    reverse: dark ? PAPER : INK,
    reverseInk: dark ? INK : PAPER,
    soft: `color-mix(in srgb, ${ink} 72%, transparent)`,
    muted: `color-mix(in srgb, ${ink} 56%, transparent)`,
    line: `color-mix(in srgb, ${ink} 14%, transparent)`,
    // The BONES radius ramp: sm, lg, full for controls; sm, lg, xl for surfaces.
    control: { sharp: tokens.radius.sm, soft: tokens.radius.md, round: tokens.radius.full }[theme.corners],
    surface: { sharp: tokens.radius.sm, soft: tokens.radius.lg, round: tokens.radius.xl }[theme.corners],
    displayFont: pixel ? tokens.fonts.gaming : mono ? tokens.fonts.mono : tokens.fonts.primary,
    // The mono face has no Semibold or Book, so its two cuts stand in; the pixel face has one cut.
    displayWeight: pixel ? 700 : mono ? (theme.weight === 'bold' ? 500 : 400) : theme.weight === 'bold' ? 600 : 350,
    displayTracking: pixel ? '0.02em' : mono ? '-0.04em' : '-0.02em',
    /** The pixel face draws small for its size, and is not set under 20px. */
    displayScale: pixel ? 1.3 : 1,
    /** A display size for a heading, in px: the pixel face is set larger and tighter to read at the same weight. */
    headline: (px: number) => (pixel ? { fontSize: Math.round(px * 1.5), lineHeight: 1.05 } : {}),
    buttonBg: theme.button === 'accent' ? accent : ink,
    buttonFg: theme.button === 'accent' ? on(accent) : dark ? INK : PAPER,
    onAccent: on(accent),
  };
}

export type Resolved = ReturnType<typeof resolve>;

/** The display face by its BONES role. The pixel face has one cut, so it names no weight. */
export const faceName = (theme: Theme) =>
  theme.display === 'pixel' ? 'pixel' : `${theme.display}, ${theme.weight}`;

/** The settings in words, for the system panel and the download's notes. */
export function settings(spec: DesignSpec, picked: readonly Application[]): [string, string][] {
  const { theme } = resolve(spec);
  const rows: [string, string][] = [
    ['Ground', theme.ground],
    ['Accent', `${spec.accent} ${ACCENTS[spec.accent] ?? ''}`.trim()],
    ['Corners', theme.corners],
    ['Display face', faceName(theme)],
    ['Button', theme.button],
  ];
  if (picked.includes('website')) rows.push(['Layout', spec.site.layout]);
  if (picked.includes('motion')) rows.push(['Motion', `${spec.motion.move}, ${spec.motion.tempo}`]);
  return rows;
}
