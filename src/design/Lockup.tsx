import { Box } from '@mui/material';
import { markDataUri, paintMark } from './mark';
import type { Resolved } from './theme';

interface MarkProps {
  /** The prepared mark, or null when the model's markup was not a drawing. */
  mark: string | null;
  ink: string;
  accent: string;
  size: number;
}

export function Mark({ mark, ink, accent, size }: MarkProps) {
  if (!mark) return null;
  return (
    <Box
      component="img"
      src={markDataUri(paintMark(mark, ink, accent))}
      alt=""
      sx={{ display: 'block', width: size, height: size, flexShrink: 0 }}
    />
  );
}

/** The mark beside the name, set in the sketch's display face. */
export function Lockup({ name, look, ...mark }: MarkProps & { name: string; look: Resolved }) {
  const { size, ink } = mark;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: size / 32, minWidth: 0 }}>
      <Mark {...mark} />
      <Box
        component="span"
        sx={{
          fontFamily: look.displayFont,
          fontWeight: look.displayWeight,
          letterSpacing: look.displayTracking,
          fontSize: size * 0.62 * look.displayScale,
          lineHeight: 1,
          color: ink,
        }}
      >
        {name}
      </Box>
    </Box>
  );
}
