import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES,
  validateDateParam,
  validateHabitPayload,
} from '../validation/habitValidation.js';

const router = Router();

function formatHabit(habit) {
  const completedDates = (habit.checkIns || [])
    .filter((c) => c.completed)
    .map((c) => c.date)
    .sort();

  return {
    id: habit.id,
    title: habit.title,
    category: habit.category,
    frequency: habit.frequency,
    targetPerWeek: habit.targetPerWeek,
    status: habit.status,
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
    completedDates,
  };
}

// GET /api/habits?status=active&category=Learning&search=read&sortBy=createdAt&order=desc&page=1&limit=20
router.get('/', async (req, res) => {
  const { status, category, search, sortBy = 'createdAt', order = 'desc' } = req.query;

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const where = {};

  if (status) {
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new HttpError(400, `Invalid status filter. Must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }
    where.status = status;
  }

  if (category) {
    if (!ALLOWED_CATEGORIES.includes(category)) {
      throw new HttpError(400, `Invalid category filter. Must be one of: ${ALLOWED_CATEGORIES.join(', ')}.`);
    }
    where.category = category;
  }

  if (search && typeof search === 'string' && search.trim()) {
    where.title = { contains: search.trim(), mode: 'insensitive' };
  }

  const allowedSortFields = ['createdAt', 'title', 'category', 'targetPerWeek', 'status'];
  const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const safeOrder = order === 'asc' ? 'asc' : 'desc';

  const [habits, total] = await Promise.all([
    prisma.habit.findMany({
      where,
      include: { checkIns: true },
      orderBy: { [safeSortBy]: safeOrder },
      skip,
      take: limit,
    }),
    prisma.habit.count({ where }),
  ]);

  res.json({
    data: habits.map(formatHabit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// GET /api/habits/:id
router.get('/:id', async (req, res) => {
  const habit = await prisma.habit.findUnique({
    where: { id: req.params.id },
    include: { checkIns: true },
  });

  if (!habit) {
    throw new HttpError(404, 'Habit not found.');
  }

  res.json(formatHabit(habit));
});

// POST /api/habits
router.post('/', async (req, res) => {
  const data = validateHabitPayload(req.body, { partial: false });

  const created = await prisma.habit.create({
    data,
    include: { checkIns: true },
  });

  res.status(201).json(formatHabit(created));
});

// PATCH /api/habits/:id
router.patch('/:id', async (req, res) => {
  const data = validateHabitPayload(req.body, { partial: true });

  if (Object.keys(data).length === 0) {
    throw new HttpError(400, 'At least one valid field must be provided for update.');
  }

  const updated = await prisma.habit.update({
    where: { id: req.params.id },
    data,
    include: { checkIns: true },
  });

  res.json(formatHabit(updated));
});

// DELETE /api/habits/:id
router.delete('/:id', async (req, res) => {
  await prisma.habit.delete({
    where: { id: req.params.id },
  });

  res.status(204).send();
});

// PUT /api/habits/:id/check-ins/:date  (upsert)
router.put('/:id/check-ins/:date', async (req, res) => {
  const date = validateDateParam(req.params.date);
  const completed = req.body?.completed !== undefined ? Boolean(req.body.completed) : true;

  const habit = await prisma.habit.findUnique({ where: { id: req.params.id } });
  if (!habit) {
    throw new HttpError(404, 'Habit not found.');
  }

  const checkIn = await prisma.habitCheckIn.upsert({
    where: {
      habitId_date: {
        habitId: req.params.id,
        date,
      },
    },
    update: { completed },
    create: {
      habitId: req.params.id,
      date,
      completed,
    },
  });

  res.json(checkIn);
});

// DELETE /api/habits/:id/check-ins/:date
router.delete('/:id/check-ins/:date', async (req, res) => {
  const date = validateDateParam(req.params.date);

  const habit = await prisma.habit.findUnique({ where: { id: req.params.id } });
  if (!habit) {
    throw new HttpError(404, 'Habit not found.');
  }

  await prisma.habitCheckIn.delete({
    where: {
      habitId_date: {
        habitId: req.params.id,
        date,
      },
    },
  });

  res.status(204).send();
});

export default router;
