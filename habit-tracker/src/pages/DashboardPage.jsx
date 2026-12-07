import AddIcon from '@mui/icons-material/Add'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement'
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import HabitCheckItem from '../components/HabitCheckItem.jsx'
import StatCard from '../components/StatCard.jsx'
import { useHabits } from '../hooks/useHabits.js'
import { loadSampleData } from '../services/sampleData.js'
import { formatDate, startOfWeek, todayISO } from '../utils/dates.js'
import { getBestStreak, getCurrentStreak, getTodaySummary, getWeekProgress, getWeekSummary, isDoneOn } from '../utils/stats.js'

export default function DashboardPage() {
  const today = todayISO()
  const weekStart = startOfWeek(today)
  const { habits, checkIns, toggleCheckIn, loadSample } = useHabits()

  // Loading / error state for the sample data (it is loaded asynchronously).
  const [sample, setSample] = useState({ loading: false, error: null })

  async function handleLoadSample() {
    setSample({ loading: true, error: null })
    try {
      const data = await loadSampleData(today)
      loadSample(data)
      setSample({ loading: false, error: null })
    } catch {
      setSample({ loading: false, error: 'Sample habits could not be loaded. Check your connection and try again.' })
    }
  }

  const activeHabits = habits.filter((habit) => habit.status === 'active')

  const header = (
    <div>
      <title>Today · Habit Tracker</title>
      <Typography variant="h1">Today</Typography>
      <Typography color="text.secondary">{formatDate(today)}</Typography>
    </div>
  )

  // Empty state 1: the user has no habits at all (first visit).
  if (habits.length === 0) {
    return (
      <Stack spacing={3}>
        {header}
        <EmptyState
          icon={<AutoAwesomeIcon />}
          title="Start your first habit"
          description="Create a habit you want to repeat, or load a few sample habits to see how the tracker works."
        >
          <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/habits/new">
            Create habit
          </Button>
          <Button
            variant="outlined"
            onClick={handleLoadSample}
            disabled={sample.loading}
            startIcon={sample.loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {sample.loading ? 'Loading…' : 'Load sample habits'}
          </Button>
        </EmptyState>
        {sample.error && <Alert severity="error">{sample.error}</Alert>}
      </Stack>
    )
  }

  // Empty state 2: habits exist, but none of them is active.
  if (activeHabits.length === 0) {
    return (
      <Stack spacing={3}>
        {header}
        <EmptyState
          icon={<SelfImprovementIcon />}
          title="No active habits"
          description="All your habits are paused or archived. Resume one or create a new habit."
        >
          <Button variant="contained" component={RouterLink} to="/habits?status=paused">
            View paused habits
          </Button>
          <Button variant="outlined" component={RouterLink} to="/habits/new">
            Create habit
          </Button>
        </EmptyState>
      </Stack>
    )
  }

  // Derived statistics — calculated from check-ins on every render, never stored.
  const todaySummary = getTodaySummary(activeHabits, checkIns, today)
  const weekSummary = getWeekSummary(activeHabits, checkIns, weekStart)
  const bestStreak = getBestStreak(activeHabits, checkIns, today)
  const allDailyDone = todaySummary.total > 0 && todaySummary.done === todaySummary.total

  return (
    <Stack spacing={3}>
      {header}

      <Box
        component="section"
        aria-label="Progress summary"
        sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}
      >
        <StatCard
          title="Today"
          value={`${todaySummary.done}/${todaySummary.total}`}
          caption="daily habits done"
          progress={todaySummary.percent}
        />
        <StatCard
          title="This week"
          value={`${weekSummary.done}/${weekSummary.target}`}
          caption="check-ins of weekly target"
          progress={weekSummary.percent}
        />
        <StatCard title="Best streak" value={bestStreak} caption="current, days or weeks" />
      </Box>

      {/* role="status" makes screen readers announce the message when it appears. */}
      <div role="status">
        {allDailyDone && <Alert severity="success">All daily habits are done for today. Nice work!</Alert>}
      </div>

      <Box component="section" aria-labelledby="today-habits-heading">
        <Typography id="today-habits-heading" variant="h2" sx={{ mb: 2 }}>
          Tick what you did today
        </Typography>
        <Stack component="ul" spacing={1.5} sx={{ p: 0, m: 0 }}>
          {activeHabits.map((habit) => (
            <HabitCheckItem
              key={habit.id}
              habit={habit}
              checked={isDoneOn(checkIns, habit.id, today)}
              streak={getCurrentStreak(habit, checkIns, today)}
              weekProgress={getWeekProgress(habit, checkIns, weekStart)}
              onToggle={(habitId) => toggleCheckIn(habitId, today)}
            />
          ))}
        </Stack>
      </Box>
    </Stack>
  )
}
