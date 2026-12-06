import { IconButton, Tooltip } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { tokens } from '../theme';

interface InfotipProps {
  /** What the button is called, for a screen reader. */
  label: string;
  children: React.ReactNode;
}

/**
 * A small "i" that explains the thing beside it: a note on paper with a
 * hairline, shown on hover, on focus and on a tap.
 */
export function Infotip({ label, children }: InfotipProps) {
  return (
    <Tooltip
      title={children}
      describeChild
      placement="top"
      enterTouchDelay={0}
      leaveTouchDelay={8000}
      slotProps={{
        tooltip: {
          sx: {
            maxWidth: 320,
            p: 1.5,
            typography: 'body2',
            textAlign: 'left',
            color: tokens.colors.text.primary,
            bgcolor: tokens.colors.background.paper,
            border: `1px solid ${tokens.colors.border}`,
            borderRadius: `${tokens.radius.md}px`,
          },
        },
      }}
    >
      <IconButton size="small" aria-label={label} sx={{ color: 'inherit', p: 0.5 }}>
        <InfoOutlinedIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  );
}
