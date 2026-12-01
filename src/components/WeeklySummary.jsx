import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import { toLocalDateString } from '../utils/dateUtils';
import { calculateHabitStreak, calculateWeeklyProgress, formatStreak } from '../utils/habitStats';
import ProgressBar from './ProgressBar';

export default function WeeklySummary({ activeHabits = [] }) {
  // Fără argument, toLocalDateString() folosește data de azi.
  const todayStr = toLocalDateString();

  const completedTodayCount = activeHabits.filter((habit) =>
    (habit.completedDates || []).includes(todayStr)
  ).length;

  // Cel mai lung streak activ. Streak-urile săptămânale (Flexible) sunt comparate
  // ca număr de zile (săptămâni × 7), ca să putem compara obiecte diferite.
  const best = activeHabits.reduce(
    (current, habit) => {
      const streak = calculateHabitStreak(habit);
      const lengthInDays = streak.unit === 'week' ? streak.value * 7 : streak.value;
      return lengthInDays > current.lengthInDays ? { streak, lengthInDays, title: habit.title } : current;
    },
    { streak: { value: 0, unit: 'day' }, lengthInDays: 0, title: null }
  );

  // Media procentelor săptămânale ale obiceiurilor active.
  const averageWeeklyRate =
    activeHabits.length === 0
      ? 0
      : Math.round(
          activeHabits.reduce(
            (sum, habit) => sum + calculateWeeklyProgress(habit).percentage,
            0
          ) / activeHabits.length
        );

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircleIcon color="primary" aria-hidden="true" />
              <Typography variant="subtitle2" component="h2" color="text.secondary">
                Completed Today
              </Typography>
            </Box>
            <Typography variant="h4" component="p">
              {completedTodayCount} / {activeHabits.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Active habits checked off today
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <TrackChangesIcon color="secondary" aria-hidden="true" />
              <Typography variant="subtitle2" component="h2" color="text.secondary">
                Weekly Goal Rate
              </Typography>
            </Box>
            <Typography variant="h4" component="p" sx={{ mb: 1 }}>
              {averageWeeklyRate}%
            </Typography>
            <ProgressBar
              label="Average of active habits"
              value={averageWeeklyRate}
              ariaLabel={`Overall weekly goal completion: ${averageWeeklyRate}%`}
              height={6}
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <LocalFireDepartmentIcon color="warning" aria-hidden="true" />
              <Typography variant="subtitle2" component="h2" color="text.secondary">
                Top Active Streak
              </Typography>
            </Box>
            <Typography variant="h4" component="p">
              {formatStreak(best.streak)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {best.title ? best.title : 'No active streak yet'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
