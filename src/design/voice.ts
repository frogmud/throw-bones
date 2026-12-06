import { tokens } from '../theme';

/**
 * The desk's own voice: NDG Pixel, the one face this repository ships.
 * The face is drawn on a grid of 24 pixels to the em with strokes 2 wide,
 * so it stays sharp at multiples of 12px. One cut, 700.
 */
export const deskVoice = (desktop: number, phone = desktop) =>
  ({
    fontFamily: tokens.fonts.gaming,
    fontWeight: 700,
    letterSpacing: '0.02em',
    fontSize: { xs: phone, md: desktop },
    lineHeight: 1.05,
  }) as const;
