import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

describe('Habits API', () => {
  let createdHabitId;

  after(async () => {
    if (createdHabitId) {
      await prisma.habit.deleteMany({ where: { id: createdHabitId } });
    }
    await prisma.$disconnect();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  it('GET /api/habits returns paginated list', async () => {
    const res = await request(app).get('/api/habits?page=1&limit=2');
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.equal(res.body.pagination.page, 1);
    assert.equal(res.body.pagination.limit, 2);
  });

  it('POST /api/habits creates a habit and returns 201', async () => {
    const res = await request(app).post('/api/habits').send({
      title: 'Test Habit API',
      category: 'Learning',
      frequency: 'Daily',
      targetPerWeek: 5,
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.title, 'Test Habit API');
    assert.equal(res.body.status, 'active');
    assert.deepEqual(res.body.completedDates, []);
    createdHabitId = res.body.id;
  });

  it('POST /api/habits rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/habits').send({
      title: 'ab',
      category: 'InvalidCategory',
      frequency: 'Daily',
      targetPerWeek: 9,
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Validation Error');
  });

  it('PATCH /api/habits/:id updates the habit', async () => {
    const res = await request(app)
      .patch(`/api/habits/${createdHabitId}`)
      .send({ status: 'paused', targetPerWeek: 3 });

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'paused');
    assert.equal(res.body.targetPerWeek, 3);
  });

  it('PUT and DELETE /api/habits/:id/check-ins/:date manage check-ins', async () => {
    const date = '2026-12-28';

    const putRes = await request(app)
      .put(`/api/habits/${createdHabitId}/check-ins/${date}`)
      .send({ completed: true });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.date, date);

    const getRes = await request(app).get(`/api/habits/${createdHabitId}`);
    assert.equal(getRes.status, 200);
    assert.ok(getRes.body.completedDates.includes(date));

    const delRes = await request(app).delete(`/api/habits/${createdHabitId}/check-ins/${date}`);
    assert.equal(delRes.status, 204);
  });

  it('GET /api/habits/:id returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/habits/non-existent-id-123');
    assert.equal(res.status, 404);
  });

  it('DELETE /api/habits/:id deletes the habit', async () => {
    const res = await request(app).delete(`/api/habits/${createdHabitId}`);
    assert.equal(res.status, 204);
    createdHabitId = null;
  });
});
