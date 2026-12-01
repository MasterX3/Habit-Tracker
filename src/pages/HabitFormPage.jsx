import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Stack,
  Alert,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams, Link as RouterLink } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';

const CATEGORIES = ['Health', 'Learning', 'Productivity', 'Fitness', 'Mindfulness'];
const FREQUENCIES = ['Daily', 'Flexible'];

export default function HabitFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { habits, dispatch } = useHabits();

  const existingHabit = isEditMode ? habits.find((h) => h.id === id) : null;

  const [formData, setFormData] = useState({
    title: '',
    category: 'Health',
    frequency: 'Daily',
    targetPerWeek: 5,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existingHabit) {
      setFormData({
        title: existingHabit.title,
        category: existingHabit.category,
        frequency: existingHabit.frequency,
        targetPerWeek: existingHabit.targetPerWeek,
      });
    }
  }, [existingHabit]);

  if (isEditMode && !existingHabit) {
    return (
      <Box sx={{ maxWidth: 560, mx: 'auto' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          The habit you are trying to edit could not be found.
        </Alert>
        <Button component={RouterLink} to="/" variant="contained" startIcon={<ArrowBackIcon />}>
          Back to Dashboard
        </Button>
      </Box>
    );
  }

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Title is required.';
    } else if (trimmedTitle.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters long.';
    } else if (trimmedTitle.length > 60) {
      nextErrors.title = 'Title must be 60 characters or fewer.';
    }

    if (!CATEGORIES.includes(formData.category)) {
      nextErrors.category = 'Please select a valid category.';
    }

    if (!FREQUENCIES.includes(formData.frequency)) {
      nextErrors.frequency = 'Please select a valid frequency.';
    }

    const target = Number(formData.targetPerWeek);
    if (!Number.isInteger(target) || target < 1 || target > 7) {
      nextErrors.targetPerWeek = 'Weekly target must be a whole number between 1 and 7.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    if (isEditMode) {
      dispatch({
        type: 'UPDATE_HABIT',
        payload: { id, ...formData },
      });
    } else {
      dispatch({
        type: 'ADD_HABIT',
        payload: formData,
      });
    }

    navigate('/');
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Button
        component={RouterLink}
        to="/"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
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

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5}>
              <TextField
                id="habit-title"
                label="Habit Title"
                placeholder="e.g., Read 20 pages, Drink 2L of water"
                value={formData.title}
                onChange={handleChange('title')}
                error={Boolean(errors.title)}
                helperText={errors.title || 'Keep it specific and actionable (3–60 characters).'}
                required
                fullWidth
                inputProps={{ maxLength: 60 }}
              />

              <TextField
                id="habit-category"
                select
                label="Category"
                value={formData.category}
                onChange={handleChange('category')}
                error={Boolean(errors.category)}
                helperText={errors.category}
                required
                fullWidth
              >
                {CATEGORIES.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="habit-frequency"
                select
                label="Frequency"
                value={formData.frequency}
                onChange={handleChange('frequency')}
                error={Boolean(errors.frequency)}
                helperText={
                  errors.frequency ||
                  'Daily habits aim for everyday consistency; Flexible habits fit specific days.'
                }
                required
                fullWidth
              >
                {FREQUENCIES.map((freq) => (
                  <MenuItem key={freq} value={freq}>
                    {freq}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id="habit-target"
                type="number"
                label="Weekly Target (days per week)"
                value={formData.targetPerWeek}
                onChange={handleChange('targetPerWeek')}
                error={Boolean(errors.targetPerWeek)}
                helperText={errors.targetPerWeek || 'Choose between 1 and 7 days per week.'}
                required
                fullWidth
                inputProps={{ min: 1, max: 7, step: 1 }}
              />

              <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
                <Button component={RouterLink} to="/" variant="outlined">
                  Cancel
                </Button>
                <Button type="submit" variant="contained" startIcon={<SaveOutlinedIcon />}>
                  {isEditMode ? 'Save Changes' : 'Create Habit'}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}