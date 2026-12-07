import {
  Alert,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
} from '@mui/material'
import { useState } from 'react'
import categories from '../data/categories.json'
import { DAILY_TARGET, TITLE_MAX_LENGTH, WEEKLY_TARGET_MAX, WEEKLY_TARGET_MIN, validateHabit } from '../utils/validation.js'

// Field ids, in the order they appear, so we can focus the first invalid field.
const FIELD_IDS = { title: 'habit-title', category: 'habit-category', frequency: 'habit-frequency', target: 'habit-target' }

/**
 * Controlled form for creating and editing a habit.
 * Every input value lives in React state (`values`); the inputs only show that state
 * and report changes through onChange.
 *
 * Props:
 *   initialValues  { title, category, frequency, target }
 *   existingHabits used for the "duplicate title" rule
 *   editingId      id of the habit being edited, or null
 *   submitLabel    text of the submit button
 *   onSubmit(values) called only with valid values
 *   onCancel()
 */
export default function HabitForm({ initialValues, existingHabits, editingId = null, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  // One handler for all fields: the input's `name` says which value to change.
  function handleChange(event) {
    const { name, value } = event.target
    // Immutable update: build a new object instead of changing `values`.
    const next = { ...values, [name]: value }

    // Switching frequency changes what the target means.
    if (name === 'frequency') {
      next.target = value === 'daily' ? String(DAILY_TARGET) : '3'
    }

    setValues(next)
    // After the first submit, re-check while the user types so errors disappear.
    if (submitted) setErrors(validateHabit(next, existingHabits, editingId))
  }

  function handleSubmit(event) {
    event.preventDefault() // stop the browser from reloading the page
    setSubmitted(true)

    const validationErrors = validateHabit(values, existingHabits, editingId)
    setErrors(validationErrors)

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => validationErrors[field])
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus()
      return
    }
    onSubmit(values)
  }

  const hasErrors = Object.keys(errors).length > 0
  const isDaily = values.frequency === 'daily'
  const titleLength = values.title.trim().length

  return (
    <Box component="form" noValidate onSubmit={handleSubmit}>
      <Stack spacing={3}>
        {submitted && hasErrors && <Alert severity="error">Please fix the highlighted fields.</Alert>}

        <TextField
          id={FIELD_IDS.title}
          name="title"
          label="Title"
          value={values.title}
          onChange={handleChange}
          required
          fullWidth
          autoComplete="off"
          error={Boolean(errors.title)}
          helperText={errors.title ?? `${titleLength}/${TITLE_MAX_LENGTH} characters, e.g. "Read 20 pages"`}
        />

        <TextField
          id={FIELD_IDS.category}
          name="category"
          label="Category"
          select
          value={values.category}
          onChange={handleChange}
          required
          fullWidth
          error={Boolean(errors.category)}
          helperText={errors.category}
        >
          {categories.map((category) => (
            <MenuItem key={category.id} value={category.id}>
              <Box
                component="span"
                aria-hidden="true"
                sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: category.color, mr: 1.5, display: 'inline-block' }}
              />
              {category.label}
            </MenuItem>
          ))}
        </TextField>

        <FormControl component="fieldset" error={Boolean(errors.frequency)} required>
          <FormLabel component="legend" id="frequency-label">
            Frequency
          </FormLabel>
          <RadioGroup row name="frequency" value={values.frequency} onChange={handleChange} aria-labelledby="frequency-label">
            <FormControlLabel value="daily" control={<Radio id={FIELD_IDS.frequency} />} label="Daily" />
            <FormControlLabel value="weekly" control={<Radio />} label="Weekly" />
          </RadioGroup>
          {errors.frequency && <FormHelperText>{errors.frequency}</FormHelperText>}
        </FormControl>

        <TextField
          id={FIELD_IDS.target}
          name="target"
          label="Target (days per week)"
          type="number"
          value={values.target}
          onChange={handleChange}
          disabled={isDaily}
          required
          sx={{ maxWidth: { sm: 260 } }}
          error={Boolean(errors.target)}
          helperText={
            errors.target ??
            (isDaily
              ? 'Daily habits are expected every day (7 per week).'
              : `How many days a week, from ${WEEKLY_TARGET_MIN} to ${WEEKLY_TARGET_MAX}.`)
          }
          slotProps={{ htmlInput: { min: WEEKLY_TARGET_MIN, max: WEEKLY_TARGET_MAX, step: 1, inputMode: 'numeric' } }}
        />

        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
          <Button variant="text" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="contained" type="submit">
            {submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}
