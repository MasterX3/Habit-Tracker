import ArchiveIcon from '@mui/icons-material/Archive'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import UnarchiveIcon from '@mui/icons-material/Unarchive'
import { Button, Card, CardActions, CardContent, Chip, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { formatDate } from '../utils/dates.js'
import { describeFrequency } from '../utils/habits.js'
import CategoryChip from './CategoryChip.jsx'
import StreakBadge from './StreakBadge.jsx'

/**
 * One habit in the "Habits" list, with the actions allowed for its status:
 *   active   -> Edit, Pause, Archive
 *   paused   -> Edit, Resume, Archive
 *   archived -> Restore, Delete
 * The card does not change data itself; it calls the functions it receives as props.
 */
export default function HabitCard({ habit, streak, completionRate, onSetStatus, onDelete }) {
  const { id, title, status, frequency, category, createdAt } = habit

  return (
    <Card component="article" aria-labelledby={`habit-${id}-title`}>
      <CardContent>
        <Typography id={`habit-${id}-title`} component="h2" variant="h3" gutterBottom>
          {title}
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 1.5 }}>
          <CategoryChip categoryId={category} />
          <Chip size="small" label={describeFrequency(habit)} />
          {status === 'paused' && <Chip size="small" color="warning" label="Paused" />}
          {status === 'archived' && <Chip size="small" label="Archived" />}
          <StreakBadge streak={streak} frequency={frequency} />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Since {formatDate(createdAt, { day: 'numeric', month: 'short', year: 'numeric' })} · {completionRate}% completed
        </Typography>
      </CardContent>

      <CardActions sx={{ flexWrap: 'wrap', gap: 0.5, px: 2, pb: 2 }}>
        {status !== 'archived' && (
          <Button size="small" startIcon={<EditIcon />} component={RouterLink} to={`/habits/${id}/edit`} aria-label={`Edit ${title}`}>
            Edit
          </Button>
        )}
        {status === 'active' && (
          <Button size="small" startIcon={<PauseIcon />} onClick={() => onSetStatus(id, 'paused')} aria-label={`Pause ${title}`}>
            Pause
          </Button>
        )}
        {status === 'paused' && (
          <Button size="small" startIcon={<PlayArrowIcon />} onClick={() => onSetStatus(id, 'active')} aria-label={`Resume ${title}`}>
            Resume
          </Button>
        )}
        {status !== 'archived' && (
          <Button size="small" startIcon={<ArchiveIcon />} onClick={() => onSetStatus(id, 'archived')} aria-label={`Archive ${title}`}>
            Archive
          </Button>
        )}
        {status === 'archived' && (
          <>
            <Button size="small" startIcon={<UnarchiveIcon />} onClick={() => onSetStatus(id, 'active')} aria-label={`Restore ${title}`}>
              Restore
            </Button>
            <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => onDelete(habit)} aria-label={`Delete ${title}`}>
              Delete
            </Button>
          </>
        )}
      </CardActions>
    </Card>
  )
}
