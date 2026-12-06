import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Box, IconButton, Typography, Link as MuiLink } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DownloadIcon from '@mui/icons-material/Download';
import { tokens, type } from '../theme';
import { usePageMeta } from '../hooks/usePageMeta';
import { useJobs } from '../design/jobs';
import type { Application, DesignSpec } from '../design/spec';
import { resolve } from '../design/theme';
import { prepareMark } from '../design/mark';
import { buildKit, kitName } from '../design/kit';
import { slidesFor } from '../design/slides';

const BAR = 48;

/** The deck: one slide fills the window, a thin bar under it turns the pages. Arrow keys and a swipe turn them too. */
function Deck({ spec, picked }: { spec: DesignSpec; picked: Application[] }) {
  const navigate = useNavigate();
  const slides = useMemo(() => slidesFor({ spec, mark: prepareMark(spec.mark), look: resolve(spec) }, picked), [spec, picked]);
  const [turned, setAt] = useState(0);
  const last = slides.length - 1;
  // The list can change under an open deck; stay inside it.
  const at = Math.min(turned, last);
  const turn = (by: number) => setAt(Math.min(last, Math.max(0, at + by)));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'PageDown') turn(1);
      else if (event.key === 'ArrowLeft' || event.key === 'PageUp') turn(-1);
      else if (event.key === 'Home') setAt(0);
      else if (event.key === 'End') setAt(last);
      else if (event.key === 'Escape') navigate('/');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // A swipe across turns the page; a drag down a long slide scrolls it.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchEnd = (event: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = event.changedTouches[0].clientX - from.x;
    const dy = event.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  };

  const [saving, setSaving] = useState(false);
  const download = async () => {
    const mark = prepareMark(spec.mark);
    if (!mark || saving) return;
    setSaving(true);
    try {
      const url = URL.createObjectURL(await buildKit(spec, mark, picked));
      const link = document.createElement('a');
      link.href = url;
      link.download = kitName(spec);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setSaving(false);
    }
  };

  const slide = slides[at];

  return (
    <Box component="main" sx={{ height: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: tokens.colors.background.default }}>
      <Typography variant="h1" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {spec.name}
      </Typography>

      <Box
        // Keyed, so a slide that moves plays again each time it is turned to.
        key={slide.key}
        role="group"
        aria-roledescription="slide"
        aria-label={`${at + 1} of ${slides.length}`}
        onTouchStart={(event) => (touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
        sx={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          bgcolor: slide.bg,
          color: slide.fg,
          // For a mock that has to cut one thing out of another.
          '--slide': slide.bg,
          ...(slide.page ? { overflowY: 'auto' } : { display: 'grid', placeItems: 'center', overflow: 'hidden' }),
        }}
      >
        {slide.node}
      </Box>

      <Box
        sx={{
          height: BAR,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          borderTop: `1px solid ${tokens.colors.border}`,
        }}
      >
        <IconButton component={Link} to="/" size="small" aria-label="Close">
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <Box sx={{ flex: 1 }} />
        <IconButton size="small" aria-label="Previous slide" disabled={at === 0} onClick={() => turn(-1)}>
          <ChevronLeftIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <Typography aria-hidden sx={{ ...type.data, color: tokens.colors.text.secondary, minWidth: 48, textAlign: 'center' }}>
          {at + 1} / {slides.length}
        </Typography>
        <IconButton size="small" aria-label="Next slide" disabled={at === last} onClick={() => turn(1)}>
          <ChevronRightIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <Box sx={{ flex: 1 }} />
        <IconButton size="small" aria-label="Download the artwork" disabled={saving} onClick={download}>
          <DownloadIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

/** One sketch as a deck on a screen of its own. */
export function Sketch() {
  const { id } = useParams();
  const job = useJobs().find((j) => j.id === id);
  const spec = job?.state.kind === 'done' ? job.state.spec : null;
  usePageMeta(spec?.name ?? 'Design sketch');

  if (spec) return <Deck spec={spec} picked={job!.picked} />;
  return (
    <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: 8 }}>
      <Typography variant="h1" sx={{ mb: 2 }}>
        {job ? 'Still being made' : 'This sketch is gone'}
      </Typography>
      <Typography variant="subtitle1" sx={{ color: tokens.colors.text.secondary, mb: 3, maxWidth: '44ch' }}>
        {job ? 'It will be ready on the front page in a moment.' : 'Sketches are kept in the browser that made them, the last twelve.'}
      </Typography>
      <MuiLink component={Link} to="/">
        Back to the desk
      </MuiLink>
    </Box>
  );
}
