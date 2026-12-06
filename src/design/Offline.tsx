import { Box, Typography, Link as MuiLink } from '@mui/material';
import { tokens } from '../theme';
import { deskVoice } from './voice';

/** The landing page when the desk cannot answer: a title and a way on, at the size of any other page. */
export function Offline() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: { xs: 'calc(100dvh - 252px)', sm: 'calc(100dvh - 212px)' },
        maxWidth: 880,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        py: 6,
      }}
    >
      <Typography
        variant="h1"
        sx={{ ...deskVoice(48, 36), mb: 1.5 }}
      >
        Out sketching.
      </Typography>
      <Typography variant="subtitle1" sx={{ color: tokens.colors.text.secondary, maxWidth: '36ch' }}>
        The design desk is away from its table.{' '}
        <MuiLink href="https://kev.studio/work">
          The work
        </MuiLink>{' '}
        is still here.
      </Typography>
    </Box>
  );
}
