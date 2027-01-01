import { alpha, createTheme, type PaletteMode } from '@mui/material/styles';

const TEAL = '#0fbf85';
const NAVY = '#0b1120';

export function buildTheme(mode: PaletteMode) {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode,
      primary: { main: TEAL, dark: '#0a9668', contrastText: '#04140e' },
      secondary: { main: '#6366f1' },
      background: dark ? { default: NAVY, paper: '#111a2e' } : { default: '#f5f7fb', paper: '#ffffff' },
      text: dark ? { primary: '#f8fafc', secondary: '#94a3b8' } : { primary: '#0f172a', secondary: '#475569' },
      divider: dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h1: { fontFamily: 'Syne, "DM Sans", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
      h2: { fontFamily: 'Syne, "DM Sans", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontFamily: 'Syne, "DM Sans", sans-serif', fontWeight: 700 },
      h4: { fontFamily: 'Syne, "DM Sans", sans-serif', fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          outlined: { borderColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)' },
        },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { transition: 'border-color .2s, transform .2s' } },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: alpha(dark ? NAVY : '#ffffff', 0.85),
            backdropFilter: 'blur(14px)',
            color: dark ? '#f8fafc' : '#0f172a',
            borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}`,
          },
        },
      },
    },
  });
}
