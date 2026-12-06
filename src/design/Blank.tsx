import { Autocomplete, Box, createFilterOptions } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { tokens } from '../theme';

interface BlankProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Free solo: anything may be typed. Without it, the blank holds one of its options. */
  free?: boolean;
  placeholder?: string;
  maxLength?: number;
}

const filter = createFilterOptions<string>();

/**
 * A blank in the sentence: the BONES Autocomplete, bespoke. The field is the
 * sentence's own type on a rule, as wide as what it holds; the menu is the
 * BONES Menu (paper, a hairline, small-radius rows, a check on the chosen one).
 */
export function Blank({ label, options, value, onChange, free = false, placeholder, maxLength }: BlankProps) {
  return (
    <Autocomplete
      freeSolo={free}
      disableClearable
      openOnFocus
      autoHighlight={!free}
      selectOnFocus
      options={options}
      value={value}
      inputValue={free ? value : undefined}
      onInputChange={free ? (_, next) => onChange(next) : undefined}
      onChange={(_, next) => onChange(next ?? '')}
      // A blank that already holds one of its options shows them all; typing narrows them.
      filterOptions={(all, state) => (all.includes(state.inputValue) ? all : filter(all, state))}
      // Room is kept for the mark that closes the sentence, so it never drops to a line of its own.
      sx={{ display: 'inline-block', maxWidth: 'calc(100% - 0.75em)', verticalAlign: 'bottom' }}
      slotProps={{
        popper: { placement: 'bottom-start', sx: { width: 'auto !important', minWidth: 260, maxWidth: 'calc(100vw - 32px)' } },
        paper: {
          elevation: 0,
          sx: {
            mt: 1,
            p: 0.5,
            bgcolor: tokens.colors.background.paper,
            border: `1px solid ${tokens.colors.border}`,
            borderRadius: `${tokens.radius.md}px`,
          },
        },
        listbox: { sx: { p: 0, display: 'flex', flexDirection: 'column', gap: 0.25, maxHeight: 320 } },
      }}
      renderOption={({ key, ...props }, option, { selected }) => (
        <Box
          component="li"
          key={key}
          {...props}
          sx={{
            '&&': {
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              px: 1.5,
              py: 1,
              minHeight: 0,
              typography: 'body1',
              borderRadius: `${tokens.radius.sm}px`,
              color: tokens.colors.text.primary,
              bgcolor: 'transparent',
            },
            '&&.Mui-focused, &&:hover': { bgcolor: tokens.colors.background.elevated },
          }}
        >
          {option}
          {selected && <span aria-hidden>✓</span>}
        </Box>
      )}
      renderInput={(params) => (
        <Box
          component="span"
          ref={params.InputProps.ref}
          sx={{ position: 'relative', display: 'inline-block', maxWidth: '100%', verticalAlign: 'bottom' }}
        >
          {/* What the blank holds, unseen, gives the width; the field lies over it. */}
          <Box
            component="span"
            aria-hidden
            sx={{ display: 'block', visibility: 'hidden', whiteSpace: 'pre', overflow: 'hidden', pl: 0.5, pr: '1.05em', borderBottom: '2px solid', minWidth: '3em' }}
          >
            {value || placeholder || ' '}
          </Box>
          <Box
            component="input"
            {...params.inputProps}
            aria-label={label}
            placeholder={placeholder}
            maxLength={maxLength}
            enterKeyHint="go"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              font: 'inherit',
              color: 'inherit',
              letterSpacing: 'inherit',
              bgcolor: 'transparent',
              border: 0,
              borderBottom: `2px solid ${tokens.colors.text.primary}`,
              borderRadius: 0,
              // Focus thickens the rule. A ring around a blank in a sentence boxes the words.
              outline: 'none',
              '&:focus-visible': { boxShadow: `0 2px 0 ${tokens.colors.text.primary}` },
              p: 0,
              pl: 0.5,
              pr: '1.05em',
              textOverflow: 'ellipsis',
              '&::placeholder': { color: tokens.colors.text.muted },
            }}
          />
          <ExpandMoreIcon
            aria-hidden
            sx={{ position: 'absolute', right: 0, top: '50%', mt: '-0.4em', fontSize: '0.9em', pointerEvents: 'none' }}
          />
        </Box>
      )}
    />
  );
}
