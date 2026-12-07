import { Box, LinearProgress, Stack, Typography } from '@mui/material'

// Labelled linear progress, e.g. "This week ▓▓▓░░ 3/7".
//   label     text shown above the bar and read by screen readers
//   value     0–100
//   valueText short text on the right, e.g. "3/7"
export default function ProgressBar({ label, value, valueText }) {
  const complete = value >= 100
  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>
          {valueText}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={value}
        color={complete ? 'success' : 'primary'}
        aria-label={`${label}: ${valueText}`}
        sx={{ height: 8, borderRadius: 4 }}
      />
    </Box>
  )
}
