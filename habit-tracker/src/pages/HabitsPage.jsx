import AddIcon from '@mui/icons-material/Add'
import Inventory2Icon from '@mui/icons-material/Inventory2'
import { Alert, Box, Button, Snackbar, Stack, Tab, Tabs, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import HabitCard from '../components/HabitCard.jsx'
import { useHabits } from '../hooks/useHabits.js'
import { todayISO } from '../utils/dates.js'
import { getCompletionRate, getCurrentStreak } from '../utils/stats.js'

const TABS = [
  { status: 'active', label: 'Active', empty: 'Create a habit to get started.' },
  { status: 'paused', label: 'Paused', empty: 'Pause a habit when you need a break — it will not appear on Today or Week.' },
  { status: 'archived', label: 'Archived', empty: 'Archive habits you no longer track. You can restore or delete them here.' },
]

const STATUS_MESSAGES = { active: 'Habit is active again.', paused: 'Habit paused.', archived: 'Habit archived.' }

export default function HabitsPage() {
  const today = todayISO()
  const { habits, checkIns, setStatus, deleteHabit } = useHabits()
  const location = useLocation()
  const navigate = useNavigate()

  // The selected tab is kept in the URL (?status=paused), so it survives a refresh
  // and the editor can send the user back to the right tab.
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = TABS.find((tab) => tab.status === searchParams.get('status')) ?? TABS[0]

  // Success message from the editor page (router state) or from an action on this page.
  const [message, setMessage] = useState(location.state?.message ?? null)
  const [habitToDelete, setHabitToDelete] = useState(null)

  const visibleHabits = habits.filter((habit) => habit.status === selected.status)
  const countFor = (status) => habits.filter((habit) => habit.status === status).length

  function handleSetStatus(id, status) {
    setStatus(id, status)
    setMessage(STATUS_MESSAGES[status])
  }

  function handleConfirmDelete() {
    deleteHabit(habitToDelete.id)
    setHabitToDelete(null)
    setMessage('Habit deleted.')
  }

  function handleCloseMessage() {
    setMessage(null)
    // Clear the router state so the message does not come back on refresh.
    if (location.state) navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
  }

  return (
    <Stack spacing={3}>
      <title>Habits · Habit Tracker</title>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
        <div>
          <Typography variant="h1">Your habits</Typography>
          <Typography color="text.secondary">Edit, pause or archive the habits you track.</Typography>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/habits/new">
          New habit
        </Button>
      </Stack>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={selected.status}
          onChange={(_, status) => setSearchParams({ status })}
          aria-label="Filter habits by status"
          variant="fullWidth"
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.status}
              value={tab.status}
              label={`${tab.label} (${countFor(tab.status)})`}
              id={`tab-${tab.status}`}
              aria-controls="habits-tabpanel"
            />
          ))}
        </Tabs>
      </Box>

      <Box role="tabpanel" id="habits-tabpanel" aria-labelledby={`tab-${selected.status}`}>
        {visibleHabits.length === 0 ? (
          <EmptyState icon={<Inventory2Icon />} title={`No ${selected.label.toLowerCase()} habits`} description={selected.empty}>
            {selected.status === 'active' && (
              <Button variant="contained" component={RouterLink} to="/habits/new">
                Create habit
              </Button>
            )}
          </EmptyState>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            {visibleHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                streak={getCurrentStreak(habit, checkIns, today)}
                completionRate={getCompletionRate(habit, checkIns, today)}
                onSetStatus={handleSetStatus}
                onDelete={setHabitToDelete}
              />
            ))}
          </Box>
        )}
      </Box>

      <ConfirmDialog
        open={habitToDelete !== null}
        title="Delete habit?"
        description={`"${habitToDelete?.title}" and all its check-ins will be removed permanently. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onClose={() => setHabitToDelete(null)}
      />

      <Snackbar open={message !== null} autoHideDuration={4000} onClose={handleCloseMessage}>
        <Alert severity="success" variant="filled" onClose={handleCloseMessage} sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
    </Stack>
  )
}
