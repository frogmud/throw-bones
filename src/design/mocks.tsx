import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import type { DesignSpec } from './spec';
import type { Resolved } from './theme';
import { markDataUri, paintMark } from './mark';

/**
 * The logo out in the world, on photographs of blank things (public/assets/mocks).
 * Two kinds: a cutout is a white product on a clear ground, tinted to a brand
 * colour and set on the slide; a scene is a whole photograph that fills the
 * slide, with the brand laid onto its blank surface. Every position is a
 * percentage of the photograph, measured from it, and every size is taken from
 * the photograph's width (cqw), so a mock is the same picture at any size.
 */

interface Sketch {
  spec: DesignSpec;
  mark: string | null;
  look: Resolved;
}

const INK = '#0a0a0a';
const PAPER = '#ffffff';
const src = (name: string) => `/assets/mocks/${name}.webp`;
const layer = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' } as const;

/** Black cloth is never quite black: this keeps the folds. */
const cloth = (color: string) => (color === INK ? '#1b1b1d' : color);

interface PhotoProps {
  name: string;
  ratio: number;
  label: string;
  /** A scene covers the slide in a wide window. A tall photograph can stand the slide's full height. Anything else is held whole, with air. */
  fill?: boolean | 'height';
  /** A box inside the slide's width, for two photographs side by side. */
  sx?: SxProps<Theme>;
  children?: React.ReactNode;
}

function Photo({ name, ratio, label, fill = false, sx, children }: PhotoProps) {
  const whole = `min(${fill ? '100vw' : '88vw'}, calc((100dvh - ${fill ? 48 : 150}px) * ${ratio}))`;
  return (
    <Box
      role="img"
      aria-label={label}
      sx={[
        {
          position: 'relative',
          flexShrink: 0,
          width: whole,
          aspectRatio: `${ratio}`,
          containerType: 'inline-size',
          // What is laid on the photograph blends with the photograph and nothing behind it.
          isolation: 'isolate',
          overflow: 'hidden',
          ...(fill === true && {
            '@media (min-aspect-ratio: 5/4)': { width: `max(100vw, calc((100dvh - 48px) * ${ratio}))` },
          }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box component="img" alt="" src={src(name)} sx={layer} />
      {children}
    </Box>
  );
}

/** Dyes a cutout: the colour multiplies into the white product and stops at its edge. `clip` keeps it to a part (top right bottom left, %). */
function Dye({ name, color, clip }: { name: string; color: string; clip?: [number, number, number, number] }) {
  if (color === PAPER) return null;
  return (
    <Box
      sx={{
        ...layer,
        bgcolor: cloth(color),
        mixBlendMode: 'multiply',
        maskImage: `url(${src(name)})`,
        maskSize: '100% 100%',
        WebkitMaskImage: `url(${src(name)})`,
        WebkitMaskSize: '100% 100%',
        ...(clip && { clipPath: `inset(${clip.map((n) => `${n}%`).join(' ')})` }),
      }}
    />
  );
}

/** A part of the photograph, by its edges in %: left, top, right, bottom. It is its own measure for what is inside it. */
function Area({ box, sx, children }: { box: [number, number, number, number]; sx?: SxProps<Theme>; children?: React.ReactNode }) {
  const [left, top, right, bottom] = box;
  return (
    <Box
      sx={[
        { position: 'absolute', left: `${left}%`, top: `${top}%`, width: `${right - left}%`, height: `${bottom - top}%`, containerType: 'inline-size' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}

/** The mark, centred on a point of the photograph, `width` % of it across. */
function Art({ mark, ink, accent, at, width, sx }: { mark: string | null; ink: string; accent: string; at: [number, number]; width: number; sx?: SxProps<Theme> }) {
  if (!mark) return null;
  return (
    <Box
      component="img"
      alt=""
      src={markDataUri(paintMark(mark, ink, accent))}
      sx={[
        { position: 'absolute', left: `${at[0]}%`, top: `${at[1]}%`, width: `${width}%`, aspectRatio: '1', transform: 'translate(-50%, -50%)' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}

const face = (look: Resolved) => ({
  fontFamily: look.displayFont,
  fontWeight: look.displayWeight,
  letterSpacing: look.displayTracking,
  lineHeight: 1,
});

/** Mark and name on one line. `size` is the height of the mark in cqw of whatever measures it. */
function Sign({ spec, mark, look, ink, accent, size, sx }: Sketch & { ink: string; accent?: string; size: number; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[{ display: 'flex', alignItems: 'center', gap: `${size * 0.3}cqw`, color: ink }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {mark && (
        <Box component="img" alt="" src={markDataUri(paintMark(mark, ink, accent ?? look.accent))} sx={{ width: `${size}cqw`, height: `${size}cqw`, flexShrink: 0 }} />
      )}
      <Box sx={{ ...face(look), fontSize: `${size * 0.62 * look.displayScale}cqw`, whiteSpace: 'nowrap' }}>{spec.name}</Box>
    </Box>
  );
}

/** A flat fill laid into a blank surface, keeping the photograph's light. */
const paint = (color: string) => ({ bgcolor: cloth(color), mixBlendMode: 'multiply' }) as const;

/** The size of a line of display type for a space, by how long the line is. */
const fit = (text: string, sizes: [number, number, number]) => (text.length > 24 ? sizes[2] : text.length > 16 ? sizes[1] : sizes[0]);

export function Billboard(sketch: Sketch) {
  const { spec, look } = sketch;
  const face_: [number, number, number, number] = [14.97, 13.38, 85.03, 60.45];
  return (
    <Photo name="billboard" ratio={1.5} fill label={`${spec.name} billboard: ${spec.line}`}>
      <Area box={face_} sx={paint(look.reverse)} />
      <Area box={face_} sx={{ color: look.reverseInk }}>
        <Box sx={{ ...face(look), position: 'absolute', left: '6%', top: '11%', width: '60%', fontSize: `${fit(spec.line, [10, 8.2, 6.8]) * look.displayScale}cqw`, lineHeight: 1.02 }}>
          {spec.line}
        </Box>
        <Sign {...sketch} ink={look.reverseInk} size={5.4} sx={{ position: 'absolute', left: '6%', bottom: '10%' }} />
        <Art mark={sketch.mark} ink={look.reverseInk} accent={look.accent} at={[81, 50]} width={26} />
      </Area>
    </Photo>
  );
}

export function Station(sketch: Sketch) {
  const { spec, look } = sketch;
  const panel: [number, number, number, number] = [36.59, 16.41, 63.15, 74.32];
  return (
    <Photo name="station" ratio={1.5} fill label={`${spec.name} poster in a station: ${spec.line}`}>
      {/* The panel is lit from behind, so the colour is laid in whole. */}
      <Area box={panel} sx={{ bgcolor: look.ground, color: look.ink, opacity: 0.97 }}>
        <Art mark={sketch.mark} ink={look.ink} accent={look.accent} at={[50, 30]} width={56} />
        <Box sx={{ ...face(look), position: 'absolute', left: '9%', right: '9%', top: '58%', fontSize: `${fit(spec.line, [15, 12.5, 10.5]) * look.displayScale}cqw`, lineHeight: 1.04 }}>
          {spec.line}
        </Box>
        <Sign {...sketch} ink={look.ink} size={7} sx={{ position: 'absolute', left: '9%', bottom: '5%' }} />
      </Area>
    </Photo>
  );
}

export function Building(sketch: Sketch) {
  const { spec } = sketch;
  return (
    <Photo name="building" ratio={1.5} fill label={`${spec.name} sign on a building`}>
      {/* Letters stood off the wall: always dark, with the shadow they would throw. */}
      <Box sx={{ position: 'absolute', left: '4%', right: '8%', top: '44%', display: 'flex', justifyContent: 'center', transform: 'translateY(-50%)', filter: 'drop-shadow(0.18cqw 0.3cqw 0.18cqw rgba(0, 0, 0, 0.4))' }}>
        <Sign {...sketch} ink="#1b1b1d" size={8} />
      </Box>
    </Photo>
  );
}

export function Wayfinding(sketch: Sketch) {
  const { spec, look } = sketch;
  const totem: [number, number, number, number] = [37.01, 10.94, 62.6, 90.36];
  const arrows = ['↑', '→', '←', '↑'];
  return (
    <Photo name="wayfinding" ratio={2 / 3} fill="height" label={`${spec.name} wayfinding sign`}>
      <Area box={totem} sx={paint(look.reverse)} />
      <Area box={totem} sx={{ color: look.reverseInk }}>
        <Box sx={{ position: 'absolute', left: 0, right: 0, top: 0, height: '2.2%', bgcolor: look.accent }} />
        <Art mark={sketch.mark} ink={look.reverseInk} accent={look.accent} at={[50, 13]} width={46} />
        <Box sx={{ ...face(look), position: 'absolute', left: '8%', right: '8%', top: '23%', textAlign: 'center', fontSize: `${Math.min(13, 110 / Math.max(6, spec.name.length)) * look.displayScale}cqw` }}>
          {spec.name}
        </Box>
        <Box sx={{ position: 'absolute', left: '10%', right: '10%', top: '36%', display: 'grid', rowGap: '5cqw', pt: '6cqw', borderTop: '0.6cqw solid currentColor', fontSize: '9.5cqw', lineHeight: 1.1, fontWeight: 500 }}>
          {spec.site.nav.slice(0, 4).map((place, i) => (
            <Box key={place} sx={{ display: 'flex', justifyContent: 'space-between', gap: '4cqw' }}>
              <span>{place}</span>
              <span aria-hidden>{arrows[i]}</span>
            </Box>
          ))}
        </Box>
      </Area>
    </Photo>
  );
}

export function Tower(sketch: Sketch) {
  const { spec, look } = sketch;
  return (
    <Photo name="water-tower" ratio={1.5} fill label={`${spec.name} on a water tower`}>
      {/* Painted on the tank: the paint takes the tank's light. */}
      <Box sx={{ position: 'absolute', left: '35%', width: '31%', top: '15%', height: '27%', display: 'grid', placeItems: 'center', alignContent: 'center', rowGap: '1cqw', mixBlendMode: 'multiply', opacity: 0.92, color: INK }}>
        {sketch.mark && (
          <Box component="img" alt="" src={markDataUri(paintMark(sketch.mark, INK, look.accent))} sx={{ width: '9.5cqw', height: '9.5cqw' }} />
        )}
        <Box sx={{ ...face(look), fontSize: `${Math.min(3.6, 34 / Math.max(8, spec.name.length)) * look.displayScale}cqw` }}>{spec.name}</Box>
      </Box>
    </Photo>
  );
}

export function Livery(sketch: Sketch) {
  const { spec, look } = sketch;
  return (
    <Photo name="van" ratio={1.5} fill label={`${spec.name} van livery`}>
      <Box sx={{ position: 'absolute', left: '17.5%', top: '39%', width: '42%', mixBlendMode: 'multiply', opacity: 0.94 }}>
        <Sign {...sketch} ink={INK} size={5.2} />
        <Box sx={{ mt: '1.6cqw', color: INK, opacity: 0.7, fontSize: '1.5cqw', lineHeight: 1.3 }}>{spec.line}</Box>
      </Box>
      {/* A band of the accent along the sill. */}
      <Box sx={{ position: 'absolute', left: '14.7%', width: '47.2%', top: '63.6%', height: '2.4%', ...paint(look.accent) }} />
    </Photo>
  );
}

export function Shirt(sketch: Sketch) {
  const { spec, look } = sketch;
  const color = look.reverse;
  // The two photographs carry wide margins, so they sit closer than their edges.
  const side = { width: 'var(--side)' } as const;
  return (
    <Box sx={{ '--side': 'min(56vw, calc((100dvh - 110px) * 1.5))', display: 'flex', justifyContent: 'center', alignItems: 'center', '& > :last-child': { ml: 'calc(var(--side) * -0.26)' } }}>
      <Photo name="shirt-front" ratio={1.5} label={`${spec.name} t-shirt, front`} sx={side}>
        <Dye name="shirt-front" color={color} />
        <Art mark={sketch.mark} ink={look.reverseInk} accent={look.accent} at={[49.4, 37]} width={14.5} sx={{ opacity: 0.94 }} />
      </Photo>
      <Photo name="shirt-back" ratio={1.5} label={`${spec.name} t-shirt, back: ${spec.line}`} sx={side}>
        <Dye name="shirt-back" color={color} />
        <Box sx={{ ...face(look), position: 'absolute', left: '36%', right: '36%', top: '27%', textAlign: 'center', color: look.reverseInk, opacity: 0.94, fontSize: `${fit(spec.line, [4.2, 3.6, 3]) * look.displayScale}cqw`, lineHeight: 1.08 }}>
          {spec.line}
        </Box>
      </Photo>
    </Box>
  );
}

export function Hat({ spec, mark, look }: Sketch) {
  return (
    <Photo name="hat" ratio={1.5} label={`${spec.name} hat`}>
      <Dye name="hat" color={look.reverse} />
      <Art mark={mark} ink={look.reverseInk} accent={look.accent} at={[50, 39]} width={14} sx={{ opacity: 0.94 }} />
    </Photo>
  );
}

export function Tote({ spec, mark, look }: Sketch) {
  return (
    <Photo name="tote" ratio={2 / 3} fill="height" label={`${spec.name} tote bag`}>
      {/* The bag is the accent, and the mark on it is one colour. */}
      <Dye name="tote" color={look.accent} />
      <Art mark={mark} ink={look.onAccent} accent={look.onAccent} at={[49.8, 62]} width={30} sx={{ opacity: 0.92 }} />
      <Box sx={{ ...face(look), position: 'absolute', left: '18%', right: '18%', top: '79%', textAlign: 'center', color: look.onAccent, opacity: 0.92, fontSize: `${Math.min(6.4, 60 / Math.max(8, spec.name.length)) * look.displayScale}cqw` }}>
        {spec.name}
      </Box>
    </Photo>
  );
}

export function Pins({ spec, mark, look }: Sketch) {
  // Each enamel face: centre x, centre y, and width, in % of the photograph's width and height.
  const pin = (cx: number, cy: number, width: number, bg: string, ink: string, accent: string) => (
    <Box
      sx={{ position: 'absolute', left: `${cx}%`, top: `${cy}%`, width: `${width}%`, aspectRatio: '1', transform: 'translate(-50%, -50%)' }}
    >
      {bg !== PAPER && <Box sx={{ ...layer, borderRadius: '50%', ...paint(bg) }} />}
      <Art mark={mark} ink={ink} accent={accent} at={[50, 50]} width={58} />
    </Box>
  );
  return (
    <Photo name="pins" ratio={1.5} fill label={`${spec.name} enamel pins`}>
      {pin(51.3, 32.96, 30.4, look.reverse, look.reverseInk, look.accent)}
      {pin(32.78, 75.44, 21, look.accent, look.onAccent, look.onAccent)}
      {pin(66.73, 76.76, 12.2, look.ground, look.ink, look.accent)}
    </Photo>
  );
}

export function Sticker({ spec, mark, look }: Sketch) {
  const sticker = (at: [number, number], width: number, turn: number, bg: string, ink: string, round: boolean) => (
    <Box
      sx={{
        position: 'absolute',
        left: `${at[0]}%`,
        top: `${at[1]}%`,
        width: `${width}%`,
        aspectRatio: '1',
        transform: `translate(-50%, -50%) rotate(${turn}deg)`,
        bgcolor: bg,
        // Die-cut with a white edge, lying on the metal.
        border: `${width * 0.045}cqw solid ${PAPER}`,
        borderRadius: round ? '50%' : `${width * 0.16}cqw`,
        boxShadow: '0 0.15cqw 0.5cqw rgba(0, 0, 0, 0.28)',
      }}
    >
      <Art mark={mark} ink={ink} accent={look.accent} at={[50, 50]} width={62} />
    </Box>
  );
  return (
    <Photo name="laptop" ratio={1.5} fill label={`${spec.name} stickers on a laptop`}>
      {sticker([57, 42], 17, -7, PAPER, INK, false)}
      {sticker([33, 62], 11, 9, INK, PAPER, true)}
    </Photo>
  );
}

export function Badge(sketch: Sketch) {
  const { spec, look } = sketch;
  return (
    <Photo name="badge" ratio={2 / 3} fill="height" label={`${spec.name} work badge for ${spec.staff.name}, ${spec.staff.title}`}>
      {/* The strap is the accent; the card is the brand's ground. */}
      <Dye name="badge" color={look.accent} clip={[0, 0, 73, 0]} />
      <Dye name="badge" color={look.ground} clip={[38, 0, 0, 0]} />
      <Area box={[23.05, 47.5, 76.37, 94.73]} sx={{ color: look.ink }}>
        <Sign {...sketch} ink={look.ink} size={10} sx={{ position: 'absolute', left: '10%', top: '2%' }} />
        {/* Where the photograph goes. */}
        <Box component="svg" viewBox="0 0 100 100" sx={{ position: 'absolute', left: '10%', top: '19%', width: '44%', borderRadius: `${Math.min(look.surface, 8)}px`, bgcolor: look.line }}>
          <circle cx="50" cy="40" r="17" fill={look.muted} />
          <path d="M16 100 C16 70 84 70 84 100 Z" fill={look.muted} />
        </Box>
        <Box sx={{ position: 'absolute', left: '10%', right: '8%', top: '58%' }}>
          <Box sx={{ ...face(look), fontSize: `${Math.min(10, 120 / Math.max(10, spec.staff.name.length)) * look.displayScale}cqw`, lineHeight: 1.05, mb: '3cqw' }}>{spec.staff.name}</Box>
          <Box sx={{ fontSize: '5.4cqw', lineHeight: 1.3, color: look.soft }}>{spec.staff.title}</Box>
        </Box>
        <Box sx={{ position: 'absolute', left: '10%', right: '10%', bottom: '5%', height: '1.2%', bgcolor: look.accent }} />
      </Area>
    </Photo>
  );
}
