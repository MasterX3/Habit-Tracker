import {
  CATEGORIES,
  FREQUENCIES,
  TARGET_MAX,
  TARGET_MIN,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from '../constants/habitOptions';

/**
 * Validează valorile din formular.
 * Întoarce un obiect cu câte un mesaj pentru fiecare câmp invalid;
 * un obiect gol înseamnă că formularul e valid.
 */
export function validateHabit(formData) {
  const errors = {};
  const trimmedTitle = formData.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Title is required.';
  } else if (trimmedTitle.length < TITLE_MIN_LENGTH) {
    errors.title = `Title must be at least ${TITLE_MIN_LENGTH} characters long.`;
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (!CATEGORIES.includes(formData.category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!FREQUENCIES.includes(formData.frequency)) {
    errors.frequency = 'Please select a valid frequency.';
  }

  // Input-ul de tip number dă tot un string, așa că îl convertim.
  const target = Number(formData.targetPerWeek);
  if (!Number.isInteger(target) || target < TARGET_MIN || target > TARGET_MAX) {
    errors.targetPerWeek = `Weekly target must be a whole number between ${TARGET_MIN} and ${TARGET_MAX}.`;
  }

  return errors;
}
