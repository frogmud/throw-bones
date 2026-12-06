import { Box } from '@mui/material';
import { tokens } from '../theme';
import type { DesignSpec } from './spec';
import type { Resolved } from './theme';
import { Lockup, Mark } from './Lockup';

interface PieceProps {
  spec: DesignSpec;
  mark: string | null;
  look: Resolved;
  /** The phone's page. The mock sits inside a drawn screen, so it cannot ask the window how wide it is. */
  narrow?: boolean;
}

/**
 * The one-page site, as a picture. The layout and every setting of BONES are
 * the sketch's own; the ramps they are picked from are the system's. Sizes are
 * written out, since the page is drawn at a screen's width and scaled to fit
 * the device around it. Nothing in it takes focus.
 */
export function SiteMock({ spec, mark, look, narrow = false }: PieceProps) {
  const site = spec.site;
  const { ink, ground, accent, soft, muted } = look;
  const line = `1px solid ${look.line}`;
  const pad = narrow ? '20px' : '48px';
  const sections = site.sections.slice(0, 3);
  const centered = site.layout === 'centered';
  const index = site.layout === 'index';
  const split = site.layout === 'split' && !narrow;
  const scale = look.theme.display === 'pixel' ? 1.4 : 1;
  const display = {
    fontFamily: look.displayFont,
    fontWeight: look.displayWeight,
    letterSpacing: look.displayTracking,
  };
  const text = (size: number, leading: number) => ({ fontSize: size, lineHeight: `${leading}px` });
  const head = index ? (narrow ? 40 : 72) : narrow ? 32 : 48;
  const sub = { ...text(narrow ? 17 : 20, narrow ? 26 : 30), fontWeight: 350, color: soft };
  const body = { ...text(15, 22), color: soft };
  const title = { ...display, fontSize: 20 * scale, lineHeight: 1.25 };
  const number = { fontFamily: tokens.fonts.mono, ...text(13, 18), color: muted };

  const words = (
    <Box sx={{ textAlign: centered ? 'center' : 'left' }}>
      {centered && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <Mark mark={mark} ink={ink} accent={accent} size={narrow ? 56 : 72} />
        </Box>
      )}
      <Box
        sx={{
          ...display,
          fontSize: head * scale,
          lineHeight: 1.06,
          maxWidth: index ? '14ch' : centered ? '18ch' : '16ch',
          mx: centered ? 'auto' : 0,
          mb: 2,
        }}
      >
        {site.headline}
      </Box>
      <Box sx={{ ...sub, maxWidth: '48ch', mx: centered ? 'auto' : 0, mb: 3 }}>{site.sub}</Box>
      <Box
        sx={{
          display: 'inline-block',
          ...text(15, 20),
          fontWeight: 600,
          px: 2.5,
          py: 1.25,
          borderRadius: `${look.control}px`,
          bgcolor: look.buttonBg,
          color: look.buttonFg,
        }}
      >
        {site.cta}
      </Box>
    </Box>
  );

  const hero = narrow ? '48px' : index ? '104px' : '88px';

  return (
    <Box sx={{ bgcolor: ground, color: ink, fontFamily: tokens.fonts.primary, minHeight: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, px: pad, py: narrow ? 2 : 2.5, borderBottom: line }}>
        <Lockup name={spec.name} look={look} mark={mark} ink={ink} accent={accent} size={24} />
        {narrow ? (
          // The menu, as two rules.
          <Box sx={{ ml: 'auto', width: 20, height: 8, borderTop: `2px solid ${ink}`, borderBottom: `2px solid ${ink}` }} />
        ) : (
          <Box sx={{ display: 'flex', gap: 3, ml: 'auto', ...text(15, 20), fontWeight: 500, color: soft }}>
            {site.nav.slice(0, 4).map((item) => (
              <span key={item}>{item}</span>
            ))}
          </Box>
        )}
      </Box>

      {split ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          <Box sx={{ px: pad, py: hero }}>{words}</Box>
          {/* The mark as the hero, on the other ground. */}
          <Box sx={{ display: 'grid', placeItems: 'center', p: 4, bgcolor: look.reverse }}>
            <Mark mark={mark} ink={look.reverseInk} accent={accent} size={200} />
          </Box>
        </Box>
      ) : (
        <>
          <Box sx={{ px: pad, py: hero }}>{words}</Box>
          {site.layout === 'split' && (
            <Box sx={{ display: 'grid', placeItems: 'center', height: 240, bgcolor: look.reverse }}>
              <Mark mark={mark} ink={look.reverseInk} accent={accent} size={120} />
            </Box>
          )}
        </>
      )}

      {index && !narrow ? (
        <Box>
          {sections.map((section, i) => (
            <Box
              key={section.title}
              sx={{ display: 'grid', gridTemplateColumns: '80px 1fr 2fr', gap: 3, alignItems: 'baseline', px: pad, py: 3, borderTop: line }}
            >
              <Box sx={number}>0{i + 1}</Box>
              <Box sx={title}>{section.title}</Box>
              <Box sx={{ ...body, maxWidth: '56ch' }}>{section.body}</Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : 'repeat(3, 1fr)', borderTop: line }}>
          {sections.map((section, i) => (
            <Box
              key={section.title}
              sx={{
                px: pad,
                py: narrow ? 3 : 5,
                ...(i > 0 && (narrow ? { borderTop: line } : { borderLeft: line })),
              }}
            >
              <Box sx={{ ...number, mb: 1 }}>0{i + 1}</Box>
              <Box sx={{ ...title, mb: 1 }}>{section.title}</Box>
              <Box sx={body}>{section.body}</Box>
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ px: pad, py: 2.5, borderTop: line, ...text(13, 18), color: muted }}>
        {spec.name}. {spec.descriptor}
      </Box>
    </Box>
  );
}
