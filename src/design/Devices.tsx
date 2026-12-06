import { useLayoutEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import type { DesignSpec } from './spec';
import type { Resolved } from './theme';
import { SiteMock } from './SiteMock';

interface Sketch {
  spec: DesignSpec;
  mark: string | null;
  look: Resolved;
}

// The hardware is the same grey on every ground, so it reads as a device and not as part of the brand.
const SHELL = '#1c1c1e';
const EDGE = '#3a3a3d';
const DECK = '#c9c9cc';

/** A screen: the page is laid out `width` pixels wide and zoomed to the box. It scrolls like the real thing. */
function Screen({ width, radius, children }: { width: number; radius: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0);
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => setZoom(el.clientWidth / width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);
  return (
    <Box
      ref={box}
      sx={{ position: 'absolute', inset: 0, overflowX: 'hidden', overflowY: 'auto', borderRadius: radius, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
    >
      {zoom > 0 && <Box sx={{ width, minHeight: `${100 / zoom}%`, zoom, display: 'grid' }}>{children}</Box>}
    </Box>
  );
}

/**
 * The website on a laptop and a phone. Both screens hold the real page at a
 * real width, so the phone shows the narrow layout and each one scrolls.
 */
export function Devices(sketch: Sketch) {
  return (
    <Box
      role="img"
      aria-label={`${sketch.spec.name} website on a laptop and a phone`}
      sx={{
        position: 'relative',
        // As wide as the window allows, and no taller than the slide: the pair is about 1.8 to 1.
        width: 'min(92vw, calc((100dvh - 150px) * 1.8))',
        aspectRatio: '1.8',
        containerType: 'inline-size',
      }}
    >
      {/* Laptop: a lid 16 by 10, and the deck under it. */}
      <Box sx={{ position: 'absolute', left: '2%', top: '1%', width: '84%' }}>
        <Box sx={{ position: 'relative', mx: '6%', aspectRatio: '16 / 10.4', bgcolor: SHELL, border: `1px solid ${EDGE}`, borderRadius: '2.2cqw 2.2cqw 0 0' }}>
          <Box sx={{ position: 'absolute', inset: '3.2% 2% 3.4%' }}>
            <Screen width={1280} radius="0.5cqw">
              <SiteMock {...sketch} />
            </Screen>
          </Box>
        </Box>
        <Box sx={{ position: 'relative', height: '1.9cqw', bgcolor: DECK, borderRadius: '0.3cqw 0.3cqw 1.6cqw 1.6cqw' }}>
          <Box sx={{ position: 'absolute', top: 0, left: '42%', width: '16%', height: '38%', bgcolor: '#a9a9ad', borderRadius: '0 0 1cqw 1cqw' }} />
        </Box>
      </Box>

      {/* Phone, standing in front at the right. */}
      <Box
        sx={{
          position: 'absolute',
          right: '2%',
          bottom: '1%',
          width: '19%',
          aspectRatio: '9 / 19',
          bgcolor: SHELL,
          border: `1px solid ${EDGE}`,
          borderRadius: '3cqw',
          boxShadow: '0 0 0 0.5cqw var(--slide)',
        }}
      >
        <Box sx={{ position: 'absolute', inset: '2.6% 5%' }}>
          <Screen width={390} radius="2.1cqw">
            <SiteMock {...sketch} narrow />
          </Screen>
        </Box>
        <Box sx={{ position: 'absolute', top: '4.6%', left: '36%', width: '28%', height: '2.6%', bgcolor: SHELL, borderRadius: '2cqw', pointerEvents: 'none' }} />
      </Box>
    </Box>
  );
}
