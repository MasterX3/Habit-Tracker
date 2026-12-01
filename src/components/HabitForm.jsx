import { useState } from 'react';
import { Box, TextField, MenuItem, Button, Stack, Alert } from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import { Link as RouterLink } from 'react-router-dom';
import {
  CATEGORIES,
  FREQUENCIES,
  TARGET_MAX,
  TARGET_MIN,
  TITLE_MAX_LENGTH,
} from '../constants/habitOptions';
import { validateHabit } from '../utils/habitValidation';

// Ordinea câmpurilor, ca să putem muta focusul pe primul câmp invalid.
const FIELD_IDS = {
  title: 'habit-title',
  category: 'habit-category',
  frequency: 'habit-frequency',
  targetPerWeek: 'habit-target',
};

/**
 * Formular controlat pentru creare și editare.
 * Fiecare valoare stă în state (formData); input-urile doar o afișează și
 * raportează schimbările prin onChange.
 *
 * Props:
 *   initialValues  { title, category, frequency, targetPerWeek }
 *   submitLabel    textul butonului de salvare
 *   onSubmit(data) apelat doar cu date valide
 */
export default function HabitForm({ initialValues, submitLabel, onSubmit }) {
  // Starea pornește direct din initialValues (nu mai e nevoie de useEffect).
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    // Update imutabil: obiect nou, nu modificăm formData direct.
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Când utilizatorul corectează un câmp, îi ștergem eroarea.
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault(); // oprește reîncărcarea paginii de către browser

    const nextErrors = validateHabit(formData);
    setErrors(nextErrors);

    // Accesibilitate: mutăm focusul pe primul câmp cu eroare.
    const firstInvalid = Object.keys(FIELD_IDS).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    onSubmit(formData);
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={2.5}>
        {hasErrors && <Alert severity="error">Please fix the highlighted fields.</Alert>}

        <TextField
          id={FIELD_IDS.title}
          label="Habit Title"
          placeholder="e.g., Read 20 pages, Drink 2L of water"
          value={formData.title}
          onChange={handleChange('title')}
          error={Boolean(errors.title)}
          helperText={errors.title || `Keep it specific and actionable (3–${TITLE_MAX_LENGTH} characters).`}
          required
          fullWidth
          slotProps={{ htmlInput: { maxLength: TITLE_MAX_LENGTH } }}
        />

        <TextField
          id={FIELD_IDS.category}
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
          id={FIELD_IDS.frequency}
          select
          label="Frequency"
          value={formData.frequency}
          onChange={handleChange('frequency')}
          error={Boolean(errors.frequency)}
          helperText={
            errors.frequency ||
            'Daily: the streak counts days in a row. Flexible: the streak counts weeks in a row where you reached the target.'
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
          id={FIELD_IDS.targetPerWeek}
          type="number"
          label="Weekly Target (days per week)"
          value={formData.targetPerWeek}
          onChange={handleChange('targetPerWeek')}
          error={Boolean(errors.targetPerWeek)}
          helperText={errors.targetPerWeek || `Choose between ${TARGET_MIN} and ${TARGET_MAX} days per week.`}
          required
          fullWidth
          slotProps={{ htmlInput: { min: TARGET_MIN, max: TARGET_MAX, step: 1 } }}
        />

        <Stack direction="row" spacing={1.5} sx={{ pt: 1, justifyContent: 'flex-end' }}>
          <Button component={RouterLink} to="/" variant="outlined">
            Cancel
          </Button>
          <Button type="submit" variant="contained" startIcon={<SaveOutlinedIcon />}>
            {submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
