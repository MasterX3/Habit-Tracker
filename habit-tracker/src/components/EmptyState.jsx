import { Paper, Stack, Typography } from '@mui/material'

// Used for every "nothing here yet" / "not found" message.
// `children` are optional action buttons.
export default function EmptyState({ icon, title, description, headingLevel = 'h2', children }) {
  return (
    <Paper sx={{ p: { xs: 3, sm: 5 }, textAlign: 'center' }}>
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        {icon && (
          <Stack aria-hidden="true" sx={{ color: 'primary.main', '& svg': { fontSize: 56 } }}>
            {icon}
          </Stack>
        )}
        <Typography component={headingLevel} variant="h2">
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
            {description}
          </Typography>
        )}
        {children && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
            {children}
          </Stack>
        )}
      </Stack>
    </Paper>
  )
}
