import { Box, Card, CardContent, Typography, Button, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams, Link as RouterLink } from 'react-router-dom';
import { useHabits } from '../hooks/useHabits';
import HabitForm from '../components/HabitForm';

const EMPTY_FORM = {
  title: '',
  category: 'Health',
  frequency: 'Daily',
  targetPerWeek: 5,
};

/**
 * O singură pagină pentru două rute:
 *   /habits/new        -> creare (nu există :id în URL)
 *   /habits/:id/edit   -> editarea obiceiului cu acel id
 */
export default function HabitFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { habits, dispatch } = useHabits();

  const existingHabit = isEditMode ? habits.find((h) => h.id === id) : null;

  // Stare de eroare: id-ul din URL nu există (obicei șters, link greșit).
  if (isEditMode && !existingHabit) {
    return (
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Habit not found
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          The habit you are trying to edit could not be found.
        </Alert>
        <Button component={RouterLink} to="/" variant="contained" startIcon={<ArrowBackIcon />}>
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  const initialValues = existingHabit
    ? {
        title: existingHabit.title,
        category: existingHabit.category,
        frequency: existingHabit.frequency,
        targetPerWeek: existingHabit.targetPerWeek,
      }
    : EMPTY_FORM;

  const handleSubmit = (formData) => {
    if (isEditMode) {
      dispatch({ type: 'UPDATE_HABIT', payload: { id, ...formData } });
    } else {
      dispatch({ type: 'ADD_HABIT', payload: formData });
    }

    // Trimitem mesajul de succes către dashboard prin state-ul routerului.
    navigate('/', { state: { message: isEditMode ? 'Habit updated.' : 'Habit created.' } });
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Button component={RouterLink} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Back to Dashboard
      </Button>

      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {isEditMode ? 'Edit Habit' : 'Create New Habit'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Define a clear recurring goal and choose how many days per week you aim to complete it.
          </Typography>

          {/* key: dacă se schimbă id-ul din URL, formularul pornește din nou cu valorile noi */}
          <HabitForm
            key={id ?? 'new'}
            initialValues={initialValues}
            submitLabel={isEditMode ? 'Save Changes' : 'Create Habit'}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </Box>
  );
}
