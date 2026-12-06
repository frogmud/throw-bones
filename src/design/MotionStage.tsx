import { Box, Typography } from '@mui/material';
import type { DesignSpec } from './spec';
import type { Resolved } from './theme';
import { drawable, motionCss, shapeCount, timing } from './motion';

interface Sketch {
  spec: DesignSpec;
  mark: string | null;
  look: Resolved;
}

/** The mark arriving, then the name, then the line. It plays when the slide is turned to. */
export function MotionStage({ spec, mark, look }: Sketch) {
  const motion = spec.motion;
  if (!mark) return null;
  // The prepared mark is plain geometry and nothing else (see mark.ts), so it can sit in the page itself and move.
  const svg = drawable(mark);
  const shapes = shapeCount(svg);
  const { total } = timing(motion, shapes);
  const after = (order: number) => ({
    animation: `mark-after 600ms cubic-bezier(.2,.7,.2,1) ${total + order * 180}ms both`,
  });
  return (
    <Box
      className="motion-stage"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        textAlign: 'center',
        '--accent': look.accent,
        '& svg': { display: 'block', width: { xs: 120, md: 200 }, height: { xs: 120, md: 200 }, overflow: 'visible' },
      }}
    >
      <style>{motionCss('.motion-stage', motion, shapes)}</style>
      <Box role="img" aria-label={`${spec.name} mark`} dangerouslySetInnerHTML={{ __html: svg }} />
      <Box className="after" sx={{ ...after(0), fontFamily: look.displayFont, fontWeight: look.displayWeight, letterSpacing: look.displayTracking, fontSize: { xs: 36, md: 56 }, lineHeight: 1 }}>
        {spec.name}
      </Box>
      <Typography className="after" variant="subtitle1" sx={{ ...after(1), color: look.soft }}>
        {motion.line}
      </Typography>
    </Box>
  );
}
