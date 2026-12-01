import { Box, LinearProgress, Typography } from '@mui/material';

/**
 * Bară de progres reutilizabilă, cu etichetă și valoare afișate deasupra.
 * Devine verde (success) când ajunge la 100%.
 *
 * Props:
 *   label      textul din stânga, ex. "Weekly target: 2 / 5 days"
 *   value      procentul 0–100
 *   valueText  textul din dreapta (implicit "40%")
 *   ariaLabel  descrierea pentru cititoarele de ecran (implicit "label: valueText")
 *   height     grosimea barei în px
 */
export default function ProgressBar({ label, value, valueText = `${value}%`, ariaLabel, height = 8 }) {
  const isComplete = value >= 100;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography
          variant="body2"
          sx={{ fontWeight: 600 }}
          color={isComplete ? 'success.main' : 'text.primary'}
        >
          {valueText}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value}
        color={isComplete ? 'success' : 'primary'}
        aria-label={ariaLabel ?? `${label}: ${valueText}`}
        sx={{ height, borderRadius: height / 2 }}
      />
    </Box>
  );
}
