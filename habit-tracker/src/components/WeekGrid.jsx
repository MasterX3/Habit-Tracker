import { Checkbox, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { formatDate } from '../utils/dates.js'
import { canCheckIn, describeFrequency } from '../utils/habits.js'
import { countDoneInWeek, getHabitDates } from '../utils/stats.js'

// The first column stays visible while the table scrolls sideways on small screens.
const stickyCell = { position: 'sticky', left: 0, zIndex: 1, bgcolor: 'background.paper', minWidth: 140 }

/**
 * Table of habits (rows) × days of the week (columns).
 * Days in the future or before the habit was created are disabled.
 */
export default function WeekGrid({ habits, days, checkIns, today, onToggle }) {
  return (
    <TableContainer component={Paper}>
      <Table size="small" aria-label="Check-ins for the selected week">
        <TableHead>
          <TableRow>
            <TableCell scope="col" sx={stickyCell}>
              Habit
            </TableCell>
            {days.map((day) => (
              <TableCell
                key={day}
                scope="col"
                align="center"
                aria-current={day === today ? 'date' : undefined}
                sx={{ px: 0.5, fontWeight: day === today ? 700 : 400, color: day === today ? 'primary.main' : 'inherit' }}
              >
                {formatDate(day, { weekday: 'short' })}
                <br />
                {formatDate(day, { day: 'numeric' })}
              </TableCell>
            ))}
            <TableCell scope="col" align="center">
              Done
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {habits.map((habit) => {
            const doneDates = getHabitDates(checkIns, habit.id)
            const done = countDoneInWeek(doneDates, days[0])
            return (
              <TableRow key={habit.id} hover>
                <TableCell component="th" scope="row" sx={stickyCell}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {habit.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {describeFrequency(habit)}
                  </Typography>
                </TableCell>
                {days.map((day) => (
                  <TableCell key={day} align="center" padding="none">
                    <Checkbox
                      checked={doneDates.has(day)}
                      disabled={!canCheckIn(habit, day, today)}
                      onChange={() => onToggle(habit.id, day)}
                      color="success"
                      slotProps={{ input: { 'aria-label': `${habit.title}, ${formatDate(day)}` } }}
                    />
                  </TableCell>
                ))}
                <TableCell align="center" sx={{ fontWeight: 600, color: done >= habit.target ? 'success.main' : 'inherit' }}>
                  {done}/{habit.target}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
