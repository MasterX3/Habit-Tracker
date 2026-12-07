import ExploreOffIcon from '@mui/icons-material/ExploreOff'
import { Button } from '@mui/material'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'

export default function NotFoundPage() {
  const { pathname } = useLocation()

  return (
    <>
      <title>Page not found · Habit Tracker</title>
      <EmptyState
        headingLevel="h1"
        icon={<ExploreOffIcon />}
        title="Page not found"
        description={`There is no page at "${pathname}". It may have been moved, or the link has a typo.`}
      >
        <Button variant="contained" component={RouterLink} to="/">
          Go to today
        </Button>
        <Button variant="outlined" component={RouterLink} to="/habits">
          Manage habits
        </Button>
      </EmptyState>
    </>
  )
}
