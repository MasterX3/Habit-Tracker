import { Box, CircularProgress, Typography } from '@mui/material'

// Circular progress with the percentage written in the middle.
// `label` is read by screen readers, e.g. "Today's progress".
export default function ProgressRing({ value, label, size = 72 }) {
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      {/* Grey track behind the coloured ring (decorative). */}
      <CircularProgress
        variant="determinate"
        value={100}
        size={size}
        thickness={5}
        aria-hidden="true"
        sx={{ color: 'action.hover', position: 'absolute' }}
      />
      <CircularProgress variant="determinate" value={value} size={size} thickness={5} aria-label={label} />
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" component="span" aria-hidden="true" sx={{ fontWeight: 700 }}>
          {value}%
        </Typography>
      </Box>
    </Box>
  )
}
