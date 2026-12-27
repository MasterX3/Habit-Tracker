import { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Stack,
  Snackbar,
  Alert,
} from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import DeleteOutlineIcon from '@mui/icons-material/Delete';
import { useHabits } from '../hooks/useHabits';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ArchivePage() {
  const { habits, dispatch } = useHabits();
  const [feedbackMessage, setFeedbackMessage] = useState('');
  // Obiceiul pentru care s-a cerut ștergerea (null = dialogul e închis).
  const [habitToDelete, setHabitToDelete] = useState(null);

  const archivedHabits = habits.filter((h) => h.status === 'archived');

  const handleRestore = (id) => {
    dispatch({ type: 'RESTORE_HABIT', payload: { id } });
    setFeedbackMessage('Habit restored to dashboard.');
  };

  const handleConfirmDelete = () => {
    dispatch({ type: 'DELETE_HABIT', payload: { id: habitToDelete.id } });
    setHabitToDelete(null);
    setFeedbackMessage('Habit permanently deleted.');
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1">
          Archived Habits
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Restore paused/completed habits back to your active dashboard or remove them permanently.
        </Typography>
      </Box>

      {archivedHabits.length === 0 ? (
        <EmptyState
          title="Your archive is empty"
          description="When you archive a habit from the dashboard, it will appear here so your history is safely kept."
          actionLabel="Back to Dashboard"
          actionTo="/"
        />
      ) : (
        <Grid container spacing={2.5}>
          {archivedHabits.map((habit) => (
            <Grid key={habit.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                    <Chip label={habit.category} size="small" variant="outlined" />
                    <Chip label={`${habit.targetPerWeek}x / week`} size="small" variant="outlined" />
                  </Stack>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {habit.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total check-ins recorded: {(habit.completedDates || []).length}
                  </Typography>
                </CardContent>

                <CardActions sx={{ px: 2, pb: 2, justifyContent: 'space-between' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<RestoreIcon />}
                    onClick={() => handleRestore(habit.id)}
                    aria-label={`Restore ${habit.title}`}
                  >
                    Restore
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() => setHabitToDelete(habit)}
                    aria-label={`Delete ${habit.title}`}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        open={habitToDelete !== null}
        title="Delete habit?"
        description={`"${habitToDelete?.title}" and all its check-ins will be removed permanently. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onClose={() => setHabitToDelete(null)}
      />

      <Snackbar
        open={Boolean(feedbackMessage)}
        autoHideDuration={2500}
        onClose={() => setFeedbackMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={() => setFeedbackMessage('')} variant="filled">
          {feedbackMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}