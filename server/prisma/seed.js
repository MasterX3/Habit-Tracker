import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });


function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateWithOffset(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toLocalDateString(d);
}

const seedHabits = [
  {
    id: 'habit-seed-1',
    title: 'Read 20 pages',
    category: 'Learning',
    frequency: 'Daily',
    targetPerWeek: 5,
    status: 'active',
    offsets: [-3, -2, -1, 0],
  },
  {
    id: 'habit-seed-2',
    title: 'Morning walk (30 min)',
    category: 'Fitness',
    frequency: 'Daily',
    targetPerWeek: 4,
    status: 'active',
    offsets: [-2, -1],
  },
  {
    id: 'habit-seed-3',
    title: 'Drink 2L of water',
    category: 'Health',
    frequency: 'Daily',
    targetPerWeek: 7,
    status: 'active',
    offsets: [-4, -3, -2, -1, 0],
  },
  {
    id: 'habit-seed-4',
    title: 'Evening journaling',
    category: 'Mindfulness',
    frequency: 'Flexible',
    targetPerWeek: 3,
    status: 'paused',
    offsets: [-5, -3],
  },
];

async function main() {
  for (const item of seedHabits) {
    await prisma.habit.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        category: item.category,
        frequency: item.frequency,
        targetPerWeek: item.targetPerWeek,
        status: item.status,
      },
      create: {
        id: item.id,
        title: item.title,
        category: item.category,
        frequency: item.frequency,
        targetPerWeek: item.targetPerWeek,
        status: item.status,
      },
    });

    for (const offset of item.offsets) {
      const dateStr = getDateWithOffset(offset);
      await prisma.habitCheckIn.upsert({
        where: {
          habitId_date: {
            habitId: item.id,
            date: dateStr,
          },
        },
        update: { completed: true },
        create: {
          habitId: item.id,
          date: dateStr,
          completed: true,
        },
      });
    }
  }

  console.log('Seed completed: habits and check-ins are ready.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
