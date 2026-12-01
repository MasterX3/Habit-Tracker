import { Grid, Card, CardContent, Typography, Box, LinearProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import { toLocalDateString } from '../utils/dateUtils';
import { calculateCurrentStreak, calculateWeeklyProgress } from '../utils/habitStats';

export default function WeeklySummary({ activeHabits = [] }) {
  const todayStr = toLocalDateString(new Date());

  const completedTodayCount = activeHabits.filter((habit) =>
    (habit.completedDates || []).includes(todayStr)
  ).length;

  const bestStreak = activeHabits.reduce((max, habit) => {
    const streak = calculateCurrentStreak(habit.completedDates);
    return streak > max ? streak : max;
  }, 0);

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
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CheckCircleIcon color="primary" aria-hidden="true" />
              <Typography variant="subtitle2" color="text.secondary">
                Completed Today
              </Typography>
            </Box>
            <Typography variant="h4">
              {completedTodayCount} / {activeHabits.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Active habits checked off today
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <TrackChangesIcon color="secondary" aria-hidden="true" />
              <Typography variant="subtitle2" color="text.secondary">
                Weekly Goal Rate
              </Typography>
            </Box>
            <Typography variant="h4">{averageWeeklyRate}%</Typography>
            <LinearProgress
              variant="determinate"
              value={averageWeeklyRate}
              aria-label={`Overall weekly goal completion ${averageWeeklyRate} percent`}
              sx={{ mt: 1, height: 6, borderRadius: 3 }}
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <LocalFireDepartmentIcon color="warning" aria-hidden="true" />
              <Typography variant="subtitle2" color="text.secondary">
                Top Active Streak
              </Typography>
            </Box>
            <Typography variant="h4">
              {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Longest consecutive run
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}