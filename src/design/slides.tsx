import { Box, Typography } from '@mui/material';
import type { Application, DesignSpec } from './spec';
import type { Resolved } from './theme';
import { markDataUri, paintMark } from './mark';
import { MotionStage } from './MotionStage';
import { Lockup, Mark } from './Lockup';
import { Devices } from './Devices';
import { Badge, Billboard, Building, Hat, Livery, Pins, Shirt, Station, Sticker, Tote, Tower, Wayfinding } from './mocks';

/** One slide: a ground, the colour of what sits on it, and what sits on it. */
export interface Slide {
  key: string;
  bg: string;
  fg: string;
  /** A slide that is a whole page scrolls inside itself; the others are centred. */
  page?: boolean;
  node: React.ReactNode;
}

interface Sketch {
  spec: DesignSpec;
  mark: string | null;
  look: Resolved;
}

const INK = '#0a0a0a';
const PAPER = '#ffffff';
// One cell of the grid the mark is shown on: the mark is eight cells across.
const CELL = { xs: 26, md: 40 };

function display(look: Resolved) {
  return { fontFamily: look.displayFont, fontWeight: look.displayWeight, letterSpacing: look.displayTracking };
}

const big = { fontSize: { xs: 36, md: 64 }, lineHeight: 1.05, maxWidth: '16ch' } as const;

function identity({ spec, mark, look }: Sketch): Slide[] {
  const id = spec.identity;
  const { ink, ground, accent } = look;
  const own = { bg: ground, fg: ink };
  const bands = [
    [look.reverse, look.reverseInk],
    [ground, ink],
    [accent, look.onAccent],
    [`color-mix(in srgb, ${accent} 12%, ${PAPER})`, INK],
  ];
  return [
    {
      key: 'voice',
      ...own,
      node: (
        <Box sx={{ width: '100%', px: { xs: 3, md: 10 } }}>
          <Typography component="p" sx={{ ...display(look), ...big, mb: 3 }}>
            {id.headline}
          </Typography>
          <Typography variant="subtitle1" sx={{ color: look.soft, maxWidth: '48ch' }}>
            {id.paragraph}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'colour',
      ...own,
      page: true,
      node: (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, minHeight: '100%' }}>
          {bands.map(([fill]) => (
            <Box key={fill} sx={{ bgcolor: fill, minHeight: { xs: '50%', md: '100%' } }} />
          ))}
        </Box>
      ),
    },
    {
      key: 'type',
      ...own,
      node: <Box sx={{ ...display(look), fontSize: { xs: 120, md: 240 }, lineHeight: 1 }}>Aa</Box>,
    },
    {
      key: 'tone',
      ...own,
      node: (
        <Box sx={{ ...display(look), fontSize: { xs: 36, md: 64 }, lineHeight: 1.15, width: '100%', px: { xs: 3, md: 10 } }}>
          {id.tone.slice(0, 3).map((word) => (
            <Box key={word}>{word}</Box>
          ))}
        </Box>
      ),
    },
    {
      key: 'sizes',
      ...own,
      node: (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: { xs: 3, md: 6 } }}>
          {[192, 96, 48, 24, 16].map((size) => (
            <Mark key={size} mark={mark} ink={ink} accent={accent} size={size} />
          ))}
        </Box>
      ),
    },
    {
      key: 'card',
      bg: look.reverse,
      fg: look.reverseInk,
      node: (
        // A card, 85 by 55.
        <Box
          sx={{
            width: 'min(80vw, 520px)',
            aspectRatio: '85 / 55',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: { xs: 2.5, md: 4 },
            bgcolor: ground,
            color: ink,
            borderRadius: `${look.surface}px`,
          }}
        >
          <Lockup name={spec.name} look={look} mark={mark} ink={ink} accent={accent} size={36} />
          <Typography variant="body1" sx={{ color: look.muted }}>
            {spec.descriptor}
          </Typography>
        </Box>
      ),
    },
    {
      key: 'icon',
      ...own,
      node: (
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: { xs: 180, md: 256 },
            height: { xs: 180, md: 256 },
            bgcolor: look.reverse,
            borderRadius: look.theme.corners === 'sharp' ? `${look.surface}px` : '22.5%',
          }}
        >
          <Mark mark={mark} ink={look.reverseInk} accent={accent} size={144} />
        </Box>
      ),
    },
    {
      key: 'principles',
      ...own,
      node: (
        <Box sx={{ width: '100%', px: { xs: 3, md: 10 }, display: 'grid', gap: { xs: 3, md: 5 } }}>
          {id.principles.slice(0, 3).map((principle) => (
            <Box key={principle.title} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: { xs: 0.5, md: 4 }, alignItems: 'baseline' }}>
              <Typography component="p" sx={{ ...display(look), ...look.headline(28), fontSize: look.headline(28).fontSize ?? { xs: 24, md: 32 } }}>
                {principle.title}
              </Typography>
              <Typography variant="subtitle1" sx={{ color: look.soft, maxWidth: '44ch' }}>
                {principle.body}
              </Typography>
            </Box>
          ))}
        </Box>
      ),
    },
  ];
}

/**
 * A sketch as a deck: the logo in black, the logo in white, the logo in colour
 * on its grid, the idea in a sentence, then each application the sketch comes with.
 */
export function slidesFor(sketch: Sketch, picked: readonly Application[]): Slide[] {
  const { spec, mark, look } = sketch;
  const mono = (ink: string) => <Lockup name={spec.name} look={look} mark={mark} ink={ink} accent={ink} size={88} />;
  const grid = `linear-gradient(${look.line} 1px, transparent 1px), linear-gradient(90deg, ${look.line} 1px, transparent 1px)`;

  const slides: Slide[] = [
    { key: 'black', bg: PAPER, fg: INK, node: mono(INK) },
    { key: 'white', bg: INK, fg: PAPER, node: mono(PAPER) },
    {
      key: 'colour-mark',
      bg: look.ground,
      fg: look.ink,
      node: (
        // The mark is eight cells across, and the grid runs to the edges from its corner.
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            backgroundImage: grid,
            backgroundSize: { xs: `${CELL.xs}px ${CELL.xs}px`, md: `${CELL.md}px ${CELL.md}px` },
            backgroundPosition: 'center',
          }}
        >
          {mark && (
            <Box
              component="img"
              alt={`${spec.name} mark`}
              src={markDataUri(paintMark(mark, look.ink, look.accent))}
              sx={{ display: 'block', width: { xs: CELL.xs * 8, md: CELL.md * 8 }, height: { xs: CELL.xs * 8, md: CELL.md * 8 } }}
            />
          )}
        </Box>
      ),
    },
    {
      key: 'idea',
      bg: look.ground,
      fg: look.ink,
      node: (
        <Typography component="p" sx={{ fontSize: { xs: 20, md: 28 }, lineHeight: 1.4, fontWeight: 350, letterSpacing: '-0.01em', maxWidth: '34ch', px: 3 }}>
          {spec.rationale}
        </Typography>
      ),
    },
  ];

  const own = { bg: look.ground, fg: look.ink };
  // A photograph that fills the slide brings its own ground; black shows at its edges in a tall window.
  const scene = { bg: '#0a0a0a', fg: '#ffffff' };
  const pieces: Record<Application, () => Slide[]> = {
    website: () => [{ key: 'site', ...own, node: <Devices {...sketch} /> }],
    motion: () => [{ key: 'motion', ...own, node: <MotionStage {...sketch} /> }],
    billboard: () => [{ key: 'billboard', ...scene, node: <Billboard {...sketch} /> }],
    station: () => [{ key: 'station', ...scene, node: <Station {...sketch} /> }],
    building: () => [{ key: 'building', ...scene, node: <Building {...sketch} /> }],
    wayfinding: () => [{ key: 'wayfinding', bg: '#8d908d', fg: '#0a0a0a', node: <Wayfinding {...sketch} /> }],
    tower: () => [{ key: 'tower', ...scene, node: <Tower {...sketch} /> }],
    livery: () => [{ key: 'livery', ...scene, node: <Livery {...sketch} /> }],
    shirt: () => [{ key: 'shirt', ...own, node: <Shirt {...sketch} /> }],
    hat: () => [{ key: 'hat', ...own, node: <Hat {...sketch} /> }],
    tote: () => [{ key: 'tote', ...own, node: <Tote {...sketch} /> }],
    pins: () => [{ key: 'pins', ...scene, node: <Pins {...sketch} /> }],
    sticker: () => [{ key: 'sticker', ...scene, node: <Sticker {...sketch} /> }],
    badge: () => [{ key: 'badge', bg: look.reverse, fg: look.reverseInk, node: <Badge {...sketch} /> }],
    identity: () => identity(sketch),
  };
  for (const application of picked) slides.push(...pieces[application]());
  return slides;
}
