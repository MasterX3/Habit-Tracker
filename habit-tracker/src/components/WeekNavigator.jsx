import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { Button, IconButton, Stack, Typography } from '@mui/material'

// Previous / next / this week controls. It only displays the week it receives and
// calls the handlers — the week state itself lives in the useWeekNavigation hook.
export default function WeekNavigator({ label, isCurrentWeek, onPrevious, onNext, onCurrent }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
        <IconButton onClick={onPrevious} aria-label="Previous week">
          <ChevronLeftIcon />
        </IconButton>
        {/* aria-live announces the new week to screen-reader users after a click. */}
        <Typography variant="h2" component="p" aria-live="polite" sx={{ minWidth: { sm: 220 }, textAlign: 'center' }}>
          {label}
        </Typography>
        <IconButton onClick={onNext} disabled={isCurrentWeek} aria-label="Next week">
          <ChevronRightIcon />
        </IconButton>
      </Stack>
      <Button variant="outlined" size="small" onClick={onCurrent} disabled={isCurrentWeek}>
        This week
      </Button>
    </Stack>
  )
}
