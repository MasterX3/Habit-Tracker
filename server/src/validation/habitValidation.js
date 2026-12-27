import { HttpError } from '../middleware/errorHandler.js';

export const ALLOWED_CATEGORIES = ['Health', 'Learning', 'Productivity', 'Mindfulness', 'Fitness'];
export const ALLOWED_FREQUENCIES = ['Daily', 'Flexible'];
export const ALLOWED_STATUSES = ['active', 'paused', 'archived'];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateDateParam(dateStr) {
  if (!DATE_REGEX.test(dateStr)) {
    throw new HttpError(400, 'Invalid date format. Expected YYYY-MM-DD.');
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    throw new HttpError(400, 'Invalid calendar date.');
  }
  return dateStr;
}

export function validateHabitPayload(body, { partial = false } = {}) {
  const errors = {};
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 3 || title.length > 60) {
      errors.title = 'Title must be between 3 and 60 characters.';
    } else {
      data.title = title;
    }
  }

  if (!partial || body.category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(body.category)) {
      errors.category = `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`;
    } else {
      data.category = body.category;
    }
  }

  if (!partial || body.frequency !== undefined) {
    if (!ALLOWED_FREQUENCIES.includes(body.frequency)) {
      errors.frequency = `Frequency must be one of: ${ALLOWED_FREQUENCIES.join(', ')}.`;
    } else {
      data.frequency = body.frequency;
    }
  }

  if (!partial || body.targetPerWeek !== undefined) {
    const target = Number(body.targetPerWeek);
    if (!Number.isInteger(target) || target < 1 || target > 7) {
      errors.targetPerWeek = 'targetPerWeek must be an integer between 1 and 7.';
    } else {
      data.targetPerWeek = target;
    }
  }

  if (body.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`;
    } else {
      data.status = body.status;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Invalid habit data.', errors);
  }

  return data;
}
