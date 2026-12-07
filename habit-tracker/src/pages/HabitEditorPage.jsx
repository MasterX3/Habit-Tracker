import SearchOffIcon from '@mui/icons-material/SearchOff'
import { Button, Paper, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import HabitForm from '../components/HabitForm.jsx'
import { useHabits } from '../hooks/useHabits.js'
import { todayISO } from '../utils/dates.js'

const EMPTY_VALUES = { title: '', category: 'health', frequency: 'daily', target: '7' }

// One page for two routes:
//   /habits/new            -> create (no habitId in the URL)
//   /habits/:habitId/edit  -> edit the habit with that id
export default function HabitEditorPage() {
  const { habitId } = useParams()
  const navigate = useNavigate()
  const { habits, addHabit, updateHabit } = useHabits()

  const isEditing = habitId !== undefined
  const habit = habits.find((item) => item.id === habitId)

  // Error state: the URL contains an id that does not exist (deleted habit, old link…).
  if (isEditing && !habit) {
    return (
      <>
        <title>Habit not found · Habit Tracker</title>
        <EmptyState
          headingLevel="h1"
          icon={<SearchOffIcon />}
          title="Habit not found"
          description="This habit does not exist. It may have been deleted."
        >
          <Button variant="contained" component={RouterLink} to="/habits">
            Back to habits
          </Button>
        </EmptyState>
      </>
    )
  }

  const initialValues = habit
    ? { title: habit.title, category: habit.category, frequency: habit.frequency, target: String(habit.target) }
    : EMPTY_VALUES

  function handleSubmit(values) {
    if (isEditing) updateHabit(habitId, values)
    else addHabit(values, todayISO())

    // Go back to the list and pass a success message through the router state.
    const status = habit?.status ?? 'active'
    navigate(`/habits?status=${status}`, { state: { message: isEditing ? 'Habit updated.' : 'Habit created.' } })
  }

  const pageTitle = isEditing ? 'Edit habit' : 'New habit'

  return (
    <Stack spacing={3}>
      <title>{`${pageTitle} · Habit Tracker`}</title>
      <div>
        <Typography variant="h1">{pageTitle}</Typography>
        <Typography color="text.secondary">
          {isEditing ? 'Change the details of your habit. Your check-ins are kept.' : 'What do you want to do regularly?'}
        </Typography>
      </div>
      <Paper sx={{ p: { xs: 2, sm: 4 } }}>
        <HabitForm
          // A new key resets the form state when moving between habits.
          key={habitId ?? 'new'}
          initialValues={initialValues}
          existingHabits={habits}
          editingId={habitId ?? null}
          submitLabel={isEditing ? 'Save changes' : 'Create habit'}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
      </Paper>
    </Stack>
  )
}
