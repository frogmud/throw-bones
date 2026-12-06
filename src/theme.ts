import { createTheme } from '@mui/material/styles';
import type { ThemeOptions } from '@mui/material/styles';
import { tokens as bones } from './bones/tokens';

/**
 * The desk's theme, built from the BONES tokens the way the NDG apps build
 * theirs (apps/web and apps/bones in NEVERDIEGUY26): the palette, the role
 * ramp, the 3px radius ramp and the quiet interaction states.
 *
 * BONES is one dark palette. The light colour layer below is this site's own,
 * restated here the way HERO CORP restates its colours, so the toggle keeps
 * working; spacing, radius and type are the same tokens in both modes.
 */

export type Mode = 'dark' | 'light';

export const MODE_STORAGE_KEY = 'throw-bones-mode';

/** Saved preference, else light. */
export function initialMode(): Mode {
  try {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage can be unavailable (private mode); fall through to the default.
  }
  return 'light';
}

interface ModeColors {
  bgDefault: string;
  bgPaper: string;
  bgElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  /** Brand primary and highlight: white on the dark ground, black on the light one. */
  primary: string;
  /** Info accent. BONES `info` in dark; darkened for AA on white. */
  info: string;
}

const modeColors: Record<Mode, ModeColors> = {
  dark: {
    bgDefault: bones.colors.background.default,
    bgPaper: bones.colors.background.paper,
    bgElevated: bones.colors.background.elevated,
    textPrimary: bones.colors.text.primary,
    textSecondary: bones.colors.text.secondary,
    textMuted: bones.colors.text.disabled,
    border: bones.colors.border,
    primary: '#ffffff',
    info: bones.colors.info,
  },
  light: {
    bgDefault: '#ffffff',
    bgPaper: '#f4f4f4',
    bgElevated: '#e9e9e9',
    textPrimary: '#0a0a0a',
    textSecondary: 'rgba(0, 0, 0, 0.72)',
    textMuted: 'rgba(0, 0, 0, 0.56)',
    border: 'rgba(0, 0, 0, 0.14)',
    primary: '#0a0a0a',
    info: '#1d4ed8',
  },
};

const cssVars = (c: ModeColors): Record<string, string> => ({
  '--bg-default': c.bgDefault,
  '--bg-paper': c.bgPaper,
  '--bg-elevated': c.bgElevated,
  '--text-primary': c.textPrimary,
  '--text-secondary': c.textSecondary,
  '--text-muted': c.textMuted,
  '--border': c.border,
  '--primary': c.primary,
  '--info': c.info,
});

/**
 * Design tokens for component code. Surfaces, text, border, the brand primary
 * and the info accent are CSS custom properties so they follow the mode; everything else
 * is the BONES value itself.
 */
export const tokens = {
  colors: {
    /**
     * Brand primary: the active marker and a card's hovered border. Black or
     * white by mode; the site does not use the BONES red.
     */
    primary: 'var(--primary)',
    /** Info accent. Links are monochrome and do not use it. */
    info: 'var(--info)',
    background: {
      default: 'var(--bg-default)',
      paper: 'var(--bg-paper)',
      elevated: 'var(--bg-elevated)',
    },
    text: {
      primary: 'var(--text-primary)',
      secondary: 'var(--text-secondary)',
      muted: 'var(--text-muted)',
    },
    border: 'var(--border)',
  },
  fonts: bones.fonts,
  radius: bones.radius,
  space: bones.space,
  motion: bones.motion,
};

// One MUI typography entry from a tokens.type role: rem sizes, unitless
// leading, and the mobile pair under the sm breakpoint. The same helper as the
// NDG apps' themes.
const MOBILE = '@media (max-width:599.95px)';
const rem = (px: number) => `${px / 16}rem`;

export function role(name: keyof typeof bones.type) {
  const t = bones.type[name];
  const fontFamily =
    t.face === 'mono' ? bones.fonts.mono : t.face === 'gaming' ? bones.fonts.gaming : bones.fonts.primary;
  return {
    fontFamily,
    fontWeight: t.weight,
    fontSize: rem(t.size[0]),
    lineHeight: t.leading[0] / t.size[0],
    letterSpacing: 'tracking' in t ? t.tracking : 0,
    ...(t.size[1] !== t.size[0]
      ? { [MOBILE]: { fontSize: rem(t.size[1]), lineHeight: t.leading[1] / t.size[1] } }
      : {}),
  };
}

/**
 * Roles the MUI variants do not carry. Body 1 is article prose only, so it is
 * applied where a case study's text is set, never as the interface default.
 */
export const type = {
  articleTitle: role('articleTitle'),
  intro: role('intro'),
  prose: { ...role('body1'), maxWidth: '68ch' },
  quote: role('quote'),
  /** Records and live numbers: the mono face at label size. */
  data: { ...role('label'), fontFamily: bones.fonts.mono },
};

function buildTheme(mode: Mode) {
  const c = modeColors[mode];

  const options: ThemeOptions = {
    palette: {
      mode,
      primary: { main: c.primary, contrastText: c.bgDefault },
      secondary: { main: bones.colors.secondary },
      success: { main: bones.colors.success },
      warning: { main: bones.colors.warning },
      error: { main: bones.colors.error },
      info: { main: c.info },
      background: { default: c.bgDefault, paper: c.bgPaper },
      text: { primary: c.textPrimary, secondary: c.textSecondary, disabled: c.textMuted },
      divider: c.border,
      // A hovered control fills elevated instead of MUI's translucent white.
      action: { hover: c.bgElevated },
    },
    shape: { borderRadius: bones.radius.md },
    typography: {
      fontFamily: bones.fonts.primary,
      // The role ramp. MUI body1 is the interface default, so it carries
      // Body 2 (15/22); body2 and caption are the label role.
      // Page titles sit at the article-title step: the site reads, it does not shout.
      h1: role('articleTitle'),
      h2: role('sectionTitle'),
      h3: role('subheading'),
      h4: { fontWeight: 500, fontSize: rem(17), lineHeight: 24 / 17 },
      h5: role('control'),
      h6: { ...role('label'), fontWeight: 500 },
      subtitle1: role('intro'),
      subtitle2: role('control'),
      body1: role('body2'),
      body2: role('label'),
      caption: role('label'),
      // MUI's overline is uppercase by default; nothing on the site shouts.
      overline: { ...role('label'), textTransform: 'none', letterSpacing: 0 },
      button: { ...role('control'), textTransform: 'none' },
    },
    // Quiet interaction states: a stock control changes the instant it is
    // hovered, pressed or opened. Each property keeps its name at zero
    // duration so components that join two still write valid CSS.
    transitions: {
      create: (props: string | string[] = ['all']) =>
        (Array.isArray(props) ? props : [props]).map((p) => `${p} 0ms`).join(','),
      duration: {
        shortest: 0,
        shorter: 0,
        short: 0,
        standard: 0,
        complex: 0,
        enteringScreen: 0,
        leavingScreen: 0,
      },
      getAutoHeightDuration: () => 0,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': cssVars(c),
          body: { backgroundColor: c.bgDefault },
          // One focus ring everywhere, as the BONES components draw it.
          ':focus-visible': { outline: `2px solid ${c.textPrimary}`, outlineOffset: 2 },
          // Print: the page content only.
          '@media print': { 'header, footer, nav, .no-print': { display: 'none !important' } },
        },
      },
      // No ripple: a press draws nothing.
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiIconButton: {
        styleOverrides: {
          root: { color: c.textPrimary, '&:hover': { backgroundColor: c.bgElevated } },
        },
      },
      // The BONES outlined Button: a hairline, white words, a filled hover.
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, borderRadius: bones.radius.md },
          outlined: {
            color: c.textPrimary,
            borderColor: c.border,
            '&:hover': { backgroundColor: c.bgElevated, borderColor: c.textPrimary },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${c.border}`,
            borderRadius: bones.radius.lg,
          },
        },
      },
      MuiLink: {
        // Monochrome links: the underline is what marks them, so it is always drawn.
        defaultProps: { underline: 'always' },
        styleOverrides: {
          root: {
            color: c.textPrimary,
            textDecorationColor: c.textMuted,
            textDecorationThickness: 1,
            textUnderlineOffset: 3,
            '&:hover': { textDecorationColor: c.textPrimary },
          },
        },
      },
    },
  };

  return createTheme(options);
}

export const themes: Record<Mode, ReturnType<typeof buildTheme>> = {
  dark: buildTheme('dark'),
  light: buildTheme('light'),
};

/** Page ground per mode; index.html paints the same values before React mounts. */
export const pageBackground: Record<Mode, string> = {
  dark: modeColors.dark.bgDefault,
  light: modeColors.light.bgDefault,
};
