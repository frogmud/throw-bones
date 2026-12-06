import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Infotip } from '../components/Infotip';
import { tokens } from '../theme';
import { deskVoice } from '../design/voice';
import { usePageMeta } from '../hooks/usePageMeta';
import { drawBriefs } from '../design/briefs';
import { Offline } from '../design/Offline';
import { Blank } from '../design/Blank';
import { checkDesk, dismissJob, retryJob, startJob, swapApplication, useJobs, useOffline, type Job } from '../design/jobs';
import { APPLICATIONS, BRIEF_MAX, STEPS, type Application, type DesignSpec } from '../design/spec';

/** Read by screen readers, drawn nowhere. */
const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const;

/** "a hat, a van livery and a work badge", each word a way to trade it for something else. */
function Places({ job, name }: { job: Job; name: string }) {
  const [open, setOpen] = useState<{ anchor: HTMLElement; from: Application } | null>(null);
  const others = APPLICATIONS.filter((a) => !job.picked.includes(a.id));
  return (
    <>
      {job.picked.map((id, i) => {
        const application = APPLICATIONS.find((a) => a.id === id)!;
        return (
          <Fragment key={id}>
            {i > 0 && (i === job.picked.length - 1 ? ' and ' : ', ')}
            <Box
              component="button"
              type="button"
              aria-haspopup="menu"
              aria-label={`${application.a}: trade it for something else in the deck for ${name}`}
              onClick={(event) => setOpen({ anchor: event.currentTarget, from: id })}
              sx={{
                font: 'inherit',
                color: 'inherit',
                p: 0,
                border: 0,
                bgcolor: 'transparent',
                cursor: 'pointer',
                // A word in the sentence, not a control: the dotted rule is the only sign it can change.
                textDecoration: 'underline dotted',
                textDecorationColor: tokens.colors.text.muted,
                textUnderlineOffset: '3px',
                '&:hover': { color: tokens.colors.text.primary, textDecorationColor: tokens.colors.text.primary },
              }}
            >
              {application.a}
            </Box>
          </Fragment>
        );
      })}
      <Menu
        open={Boolean(open)}
        anchorEl={open?.anchor}
        onClose={() => setOpen(null)}
        slotProps={{
          paper: {
            elevation: 0,
            sx: { mt: 0.5, p: 0.5, maxHeight: 320, bgcolor: tokens.colors.background.paper, borderRadius: `${tokens.radius.md}px` },
          },
          list: { sx: { p: 0 }, 'aria-label': 'Trade it for' },
        }}
      >
        {others.map((other) => (
          <MenuItem
            key={other.id}
            onClick={() => {
              if (open) swapApplication(job.id, open.from, other.id);
              setOpen(null);
            }}
            sx={{ typography: 'body1', px: 1.5, py: 0.75, minHeight: 0, borderRadius: `${tokens.radius.sm}px` }}
          >
            {other.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** A finished sketch: its name, what it comes with, and the way in. Nothing of the logo shows here; the deck is the reveal. */
function Done({ job, spec, busy }: { job: Job; spec: DesignSpec; busy: boolean }) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, borderTop: `1px solid ${tokens.colors.border}`, minHeight: 64 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body1" noWrap sx={{ fontWeight: 500 }}>
          {spec.name}
        </Typography>
        <Typography variant="body2" sx={{ color: tokens.colors.text.muted }}>
          A logo for {job.brief}
          {job.picked.length > 0 && (
            <>
              , with <Places job={job} name={spec.name} />
            </>
          )}
          .
        </Typography>
      </Box>
      <Button
        component={Link}
        to={`/sketch/${job.id}`}
        target="_blank"
        rel="noopener"
        variant="contained"
        endIcon={<OpenInNewIcon sx={{ fontSize: '16px !important' }} />}
        aria-label={`View ${spec.name}, opens in a new tab`}
        sx={{ flexShrink: 0 }}
      >
        View
      </Button>
      <IconButton size="small" aria-label={`Make another for ${job.brief}`} title="Make another from this brief" disabled={busy} onClick={() => startJob(job.brief)}>
        <RefreshIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <IconButton size="small" aria-label={`Remove ${spec.name}`} onClick={() => dismissJob(job.id)}>
        <CloseIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Box>
  );
}

function Row({ job, busy }: { job: Job; busy: boolean }) {
  const { state } = job;
  if (state.kind === 'done') return <Done job={job} spec={state.spec} busy={busy} />;
  return (
    <Box
      component="li"
      sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1, py: 1.5, borderTop: `1px solid ${tokens.colors.border}`, minHeight: 64 }}
    >
      <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
        <Typography variant="body1" noWrap sx={{ fontWeight: 500 }}>
          {job.brief}
        </Typography>
        <Typography variant="body2" role={state.kind === 'error' ? 'alert' : undefined} sx={{ color: tokens.colors.text.muted }}>
          {state.kind === 'error' ? state.message : 'A logo, and where it goes'}
        </Typography>
      </Box>

      {state.kind === 'working' && (
        <Box sx={{ width: { xs: 120, sm: 200 }, flexShrink: 0 }}>
          <Typography variant="body2" noWrap sx={{ color: tokens.colors.text.secondary, mb: 0.75 }}>
            {STEPS[state.step].label}
          </Typography>
          <Box
            role="progressbar"
            aria-label={`Sketching ${job.brief}`}
            aria-valuemin={0}
            aria-valuemax={STEPS.length}
            aria-valuenow={state.step + 1}
            aria-valuetext={STEPS[state.step].label}
            sx={{ height: 2, bgcolor: tokens.colors.border }}
          >
            <Box sx={{ height: '100%', width: `${((state.step + 1) / STEPS.length) * 100}%`, bgcolor: tokens.colors.text.primary }} />
          </Box>
        </Box>
      )}
      {state.kind === 'error' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => retryJob(job.id)}>
            Try again
          </Button>
          <IconButton size="small" aria-label={`Remove ${job.brief}`} onClick={() => dismissJob(job.id)}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}

/**
 * The landing page: one sentence with one blank. Design starts a sketch and
 * leaves the sentence ready for the next. A finished sketch waits in the list
 * as a name and a sentence of what it comes with; View opens its deck in a new tab.
 */
export function Home() {
  usePageMeta();
  useEffect(checkDesk, []);

  const [subjects] = useState(() => drawBriefs(6));
  const [subject, setSubject] = useState(subjects[0]);
  const jobs = useJobs();
  const offline = useOffline();

  const brief = subject.trim();
  const busy = jobs.filter((job) => job.state.kind === 'working').length >= 3;

  // The type page takes over only when there is nothing of this visit to come back to.
  if (offline && jobs.length === 0) return <Offline />;

  return (
    <Box
      sx={{
        maxWidth: 880,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        pt: jobs.length ? { xs: 5, md: '12vh' } : { xs: '14vh', md: '22vh' },
        pb: 4,
        // Fills the window between the header and the footer, so the credit can sit at its foot.
        display: 'flex',
        flexDirection: 'column',
        minHeight: { xs: 'calc(100dvh - 252px)', sm: 'calc(100dvh - 212px)' },
      }}
    >
      <Typography variant="h1" sx={visuallyHidden}>
        throw bones
      </Typography>

      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          if (brief.length >= 3 && !busy) startJob(brief);
        }}
      >
        <Typography
          // A div, not a p: the blank's field is a block inside it.
          component="div"
          sx={{ ...deskVoice(48, 36), lineHeight: { xs: 1.35, md: 1.3 }, mb: 4 }}
        >
          Can you make me a logo for{' '}
          <Blank
            free
            label="What the logo is for"
            placeholder="your own idea"
            options={subjects}
            value={subject}
            onChange={setSubject}
            maxLength={BRIEF_MAX}
          />
          ?
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={brief.length < 3 || busy}
            sx={{ borderRadius: `${tokens.radius.full}px`, px: 3.5 }}
          >
            Design
          </Button>
          {busy && (
            <Typography variant="body2" sx={{ color: tokens.colors.text.muted }}>
              Three at a time. One will finish in a moment.
            </Typography>
          )}
        </Box>
      </Box>

      {jobs.length > 0 && (
        <Box
          component="ul"
          aria-label="Your sketches"
          aria-live="polite"
          sx={{ listStyle: 'none', m: 0, mt: 6, p: 0, borderBottom: `1px solid ${tokens.colors.border}` }}
        >
          {jobs.map((job) => (
            <Row key={job.id} job={job} busy={busy} />
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.25, mt: 'auto', pt: 6, color: tokens.colors.text.muted }}>
        <Typography variant="body2">Claude × Bones</Typography>
        <Infotip label="About Claude × Bones">
          Every brand here is made on demand. Claude&rsquo;s API reads the brief and writes the name, the mark and the
          words. BONES, my design system, draws them. The brands are fluffy and silly on purpose, and the randomness
          still lets a few good ones through.
        </Infotip>
      </Box>
    </Box>
  );
}
