import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Chip,
  Stack,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Link as RouterLink } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';
import WeeklySummary from '../components/WeeklySummary';
import HabitCard from '../components/HabitCard';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['All', 'Health', 'Learning', 'Productivity', 'Fitness', 'Mindfulness'];

export default function DashboardPage() {
  const { habits, dispatch, isLoading } = useHabits();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  if (isLoading) {
    return (
      <Box
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}
        role="status"
        aria-live="polite"
      >
        <CircularProgress />
        <Typography color="text.secondary">Loading your habits...</Typography>
      </Box>
    );
  }

  // Pe dashboard afișăm obiceiurile active și cele puse pe pauză (nu cele arhivate)
  const dashboardHabits = habits.filter((h) => h.status !== 'archived');
  const activeOnlyHabits = habits.filter((h) => h.status === 'active');

  const filteredHabits =
    selectedCategory === 'All'
      ? dashboardHabits
      : dashboardHabits.filter((h) => h.category === selectedCategory);

  const handleToggleCheckIn = (habitId, dateStr) => {
    dispatch({ type: 'TOGGLE_CHECKIN', payload: { habitId, dateStr } });
  };

  const handleTogglePause = (id) => {
    dispatch({ type: 'TOGGLE_PAUSE', payload: { id } });
    setFeedbackMessage('Habit status updated.');
  };

  const handleArchive = (id) => {
    dispatch({ type: 'ARCHIVE_HABIT', payload: { id } });
    setFeedbackMessage('Habit moved to archive.');
  };

  const handleResetDemo = () => {
    dispatch({ type: 'RESET_DATA' });
    setSelectedCategory('All');
    setFeedbackMessage('Starter habits restored.');
  };

  return (
    <Box>
      {/* Header pagină */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Weekly Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track your daily check-ins for the current week (Monday – Sunday)
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={handleResetDemo}
          >
            Reset Demo
          </Button>
          <Button
            component={RouterLink}
            to="/habits/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            New Habit
          </Button>
        </Stack>
      </Box>

      {/* Sumar săptămânal */}
      <WeeklySummary activeHabits={activeOnlyHabits} />

      {/* Filtrare pe categorii */}
      <Stack
        direction="row"
        spacing={1}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 3 }}
        role="group"
        aria-label="Filter habits by category"
      >
        {CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={category}
            clickable
            color={selectedCategory === category ? 'primary' : 'default'}
            variant={selectedCategory === category ? 'filled' : 'outlined'}
            onClick={() => setSelectedCategory(category)}
          />
        ))}
      </Stack>

      {/* Lista de obiceiuri sau EmptyState */}
      {dashboardHabits.length === 0 ? (
        <EmptyState
          title="No active habits yet"
          description="Create your first recurring habit to start tracking daily completions and building streaks."
          actionLabel="Create First Habit"
          actionTo="/habits/new"
        />
      ) : filteredHabits.length === 0 ? (
        <EmptyState
          title={`No habits in "${selectedCategory}"`}
          description="Try selecting another category or create a new habit in this category."
          actionLabel="Show All Categories"
          onAction={() => setSelectedCategory('All')}
        />
      ) : (
        <Grid container spacing={2.5}>
          {filteredHabits.map((habit) => (
            <Grid key={habit.id} size={{ xs: 12, md: 6 }}>
              <HabitCard
                habit={habit}
                onToggleCheckIn={handleToggleCheckIn}
                onTogglePause={handleTogglePause}
                onArchive={handleArchive}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={Boolean(feedbackMessage)}
        autoHideDuration={2500}
        onClose={() => setFeedbackMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setFeedbackMessage('')} variant="filled">
          {feedbackMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}