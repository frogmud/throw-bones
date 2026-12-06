import { Box, IconButton, Link as MuiLink } from '@mui/material';
import { Link } from 'react-router-dom';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { tokens } from '../theme';
import { deskVoice } from '../design/voice';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export const SOURCE_URL = 'https://github.com/frogmud/throw-bones';

export function Header({ isDark, onToggleTheme }: HeaderProps) {
  const link = { typography: 'button', color: tokens.colors.text.secondary, textDecoration: 'none', '&:hover': { color: tokens.colors.text.primary } };
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 2, sm: 3 },
        px: { xs: 2, md: 4 },
        height: 64,
        borderBottom: `1px solid ${tokens.colors.border}`,
        position: 'sticky',
        top: 0,
        bgcolor: tokens.colors.background.default,
        zIndex: 100,
      }}
    >
      <Box component={Link} to="/" sx={{ ...deskVoice(24), mr: 'auto', textDecoration: 'none', color: 'inherit' }}>
        throw bones
      </Box>
      <MuiLink href={SOURCE_URL} sx={link}>
        Source
      </MuiLink>
      <MuiLink href="https://kev.studio" sx={link}>
        kev.studio
      </MuiLink>
      <IconButton onClick={onToggleTheme} size="small" aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
        {isDark ? <LightModeIcon sx={{ fontSize: 20 }} /> : <DarkModeIcon sx={{ fontSize: 20 }} />}
      </IconButton>
    </Box>
  );
}
