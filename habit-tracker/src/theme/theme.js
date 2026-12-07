import { createTheme, responsiveFontSizes } from '@mui/material/styles'

// One function builds the light or dark theme, so both share the same settings.
// Green = growth/progress; orange is used for streaks.
export function createAppTheme(mode) {
  const isLight = mode === 'light'

  const theme = createTheme({
    palette: {
      mode,
      primary: { main: isLight ? '#2e7d32' : '#81c784' },
      secondary: { main: isLight ? '#e65100' : '#ffb74d' },
      background: isLight ? { default: '#f4f7f4', paper: '#ffffff' } : { default: '#121512', paper: '#1c211c' },
    },
    shape: { borderRadius: 12 },
    typography: {
      h1: { fontSize: '2rem', fontWeight: 700 },
      h2: { fontSize: '1.25rem', fontWeight: 600 },
      h3: { fontSize: '1.1rem', fontWeight: 600 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } },
      },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiPaper: { defaultProps: { variant: 'outlined' } },
    },
  })

  // Smaller headings on small screens.
  return responsiveFontSizes(theme)
}
