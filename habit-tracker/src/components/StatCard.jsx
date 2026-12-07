import { Card, CardContent, Stack, Typography } from '@mui/material'
import ProgressRing from './ProgressRing.jsx'

// Small summary card. If `progress` (0–100) is given, a ProgressRing is shown.
export default function StatCard({ title, value, caption, progress }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Typography component="h2" variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
              {title}
            </Typography>
            <Typography component="p" variant="h5" sx={{ fontWeight: 700 }}>
              {value}
            </Typography>
            {caption && (
              <Typography variant="body2" color="text.secondary">
                {caption}
              </Typography>
            )}
          </div>
          {progress !== undefined && <ProgressRing value={progress} label={title} />}
        </Stack>
      </CardContent>
    </Card>
  )
}
