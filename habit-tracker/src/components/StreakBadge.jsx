import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import { Chip } from '@mui/material'

// Shows the current streak, e.g. "🔥 5 days" or "🔥 2 weeks".
export default function StreakBadge({ streak, frequency }) {
  const unit = frequency === 'daily' ? 'day' : 'week'
  const text = `${streak} ${unit}${streak === 1 ? '' : 's'}`
  return (
    <Chip
      size="small"
      color={streak > 0 ? 'secondary' : 'default'}
      variant={streak > 0 ? 'filled' : 'outlined'}
      icon={<LocalFireDepartmentIcon aria-hidden="true" />}
      label={text}
      aria-label={`Current streak: ${text}`}
    />
  )
}
