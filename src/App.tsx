import { useState, useEffect, useLayoutEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, Typography, Link as MuiLink } from '@mui/material';
import { themes, tokens, initialMode, MODE_STORAGE_KEY, pageBackground } from './theme';
import type { Mode } from './theme';
import { Header } from './components/Header';
import { Home } from './screens/Home';
import { usePageMeta } from './hooks/usePageMeta';
import { deskVoice } from './design/voice';

// The desk stays in the main bundle so it paints early; a deck loads when one is opened.
const Sketch = lazy(() => import('./screens/Sketch').then((m) => ({ default: m.Sketch })));

function NotFound() {
  usePageMeta('Page not found');
  return (
    <Box sx={{ maxWidth: 880, mx: 'auto', px: { xs: 2, md: 4 }, py: 8 }}>
      <Typography variant="h1" sx={{ ...deskVoice(48, 36), mb: 2 }}>
        Page not found
      </Typography>
      <MuiLink component={Link} to="/">
        Back to the desk
      </MuiLink>
    </Box>
  );
}

function SiteFooter() {
  return (
    <Box
      component="footer"
      sx={{ py: 4, px: 3, mt: 8, borderTop: `1px solid ${tokens.colors.border}`, textAlign: 'center' }}
    >
      <Typography variant="body2" sx={{ color: tokens.colors.text.muted }}>
        &copy; {new Date().getFullYear()} Kevin Grzejka
      </Typography>
    </Box>
  );
}

const fallback = <Box sx={{ minHeight: '60vh' }} />;

/** The frame. A sketch has a screen to itself: no header, no footer. */
function Shell({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  const { pathname } = useLocation();
  if (pathname.startsWith('/sketch/')) {
    return (
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/sketch/:id" element={<Sketch />} />
        </Routes>
      </Suspense>
    );
  }
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />
      <Box component="main" sx={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Box>
      <SiteFooter />
    </Box>
  );
}

function App() {
  const [mode, setMode] = useState<Mode>(initialMode);

  // The browser chrome follows the mode.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', pageBackground[mode]);
  }, [mode]);

  // The pre-paint ground (set in index.html) follows the mode.
  useLayoutEffect(() => {
    document.documentElement.style.backgroundColor = pageBackground[mode];
  }, [mode]);

  const toggleTheme = () => {
    const next: Mode = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Storage unavailable: the choice lasts for this visit.
    }
  };

  return (
    <ThemeProvider theme={themes[mode]}>
      <CssBaseline />
      <BrowserRouter>
        <Shell isDark={mode === 'dark'} onToggleTheme={toggleTheme} />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
