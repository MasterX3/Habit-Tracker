import { Box, Card, Checkbox, Chip, FormControlLabel, Stack } from '@mui/material'
import { describeFrequency } from '../utils/habits.js'
import CategoryChip from './CategoryChip.jsx'
import ProgressBar from './ProgressBar.jsx'
import StreakBadge from './StreakBadge.jsx'

/**
 * One habit on the dashboard: a checkbox for today plus its streak and week progress.
 * The values are calculated by the page and passed in as props; the component only
 * displays them and reports clicks through onToggle.
 */
export default function HabitCheckItem({ habit, checked, streak, weekProgress, onToggle }) {
  return (
    <Card
      component="li"
      sx={{
        listStyle: 'none',
        p: 2,
        borderColor: checked ? 'success.main' : 'divider',
        transition: 'border-color 0.2s',
      }}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {/* FormControlLabel connects the label to the checkbox: clicking the title ticks it. */}
          <FormControlLabel
            control={<Checkbox checked={checked} onChange={() => onToggle(habit.id)} color="success" />}
            label={habit.title}
            sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontWeight: 600, wordBreak: 'break-word' } }}
          />
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', pl: 4 }}>
            <CategoryChip categoryId={habit.category} />
            <Chip size="small" label={describeFrequency(habit)} />
            <StreakBadge streak={streak} frequency={habit.frequency} />
          </Stack>
        </Box>
        <Box sx={{ width: { xs: '100%', sm: 180 }, flexShrink: 0 }}>
          <ProgressBar
            label="This week"
            value={weekProgress.percent}
            valueText={`${weekProgress.done}/${weekProgress.target}`}
          />
        </Box>
      </Stack>
    </Card>
  )
}
