import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import { Button, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import WeekGrid from '../components/WeekGrid.jsx'
import WeekNavigator from '../components/WeekNavigator.jsx'
import { useHabits } from '../hooks/useHabits.js'
import { useWeekNavigation } from '../hooks/useWeekNavigation.js'
import { formatWeekRange, todayISO } from '../utils/dates.js'
import { getWeekSummary } from '../utils/stats.js'

export default function WeekPage() {
  const today = todayISO()
  const { habits, checkIns, toggleCheckIn } = useHabits()
  const week = useWeekNavigation(today)

  // Only active habits that already existed in the selected week (created on or before
  // its Sunday). Otherwise older weeks would count targets for habits that did not exist.
  const weekEnd = week.days[6]
  const weekHabits = habits.filter((habit) => habit.status === 'active' && habit.createdAt <= weekEnd)
  const summary = getWeekSummary(weekHabits, checkIns, week.weekStart)

  return (
    <Stack spacing={3}>
      <title>Week · Habit Tracker</title>
      <div>
        <Typography variant="h1">Week</Typography>
        <Typography color="text.secondary">See the whole week and fill in days you missed.</Typography>
      </div>

      <WeekNavigator
        label={formatWeekRange(week.weekStart)}
        isCurrentWeek={week.isCurrentWeek}
        onPrevious={week.goToPrevious}
        onNext={week.goToNext}
        onCurrent={week.goToCurrent}
      />

      {weekHabits.length === 0 ? (
        <EmptyState
          icon={<CalendarMonthIcon />}
          title="Nothing to show this week"
          description="Active habits appear here from the week they were created."
        >
          {week.isCurrentWeek ? (
            <Button variant="contained" component={RouterLink} to="/habits/new">
              Create habit
            </Button>
          ) : (
            <Button variant="contained" onClick={week.goToCurrent}>
              Go to this week
            </Button>
          )}
        </EmptyState>
      ) : (
        <>
          <WeekGrid habits={weekHabits} days={week.days} checkIns={checkIns} today={today} onToggle={toggleCheckIn} />
          <Paper component="section" aria-label="Week summary" sx={{ p: 2 }}>
            <ProgressBar
              label="Week progress"
              value={summary.percent}
              valueText={`${summary.done}/${summary.target} check-ins · ${summary.percent}%`}
            />
          </Paper>
        </>
      )}
    </Stack>
  )
}
