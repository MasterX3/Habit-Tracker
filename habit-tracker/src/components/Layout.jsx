import CalendarViewWeekIcon from '@mui/icons-material/CalendarViewWeek'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import ListAltIcon from '@mui/icons-material/ListAlt'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import TodayIcon from '@mui/icons-material/Today'
import { Alert, AppBar, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography } from '@mui/material'
import { NavLink, Link as RouterLink, Outlet } from 'react-router-dom'
import { useHabits } from '../hooks/useHabits.js'

const NAV_ITEMS = [
  { to: '/', label: 'Today', Icon: TodayIcon, end: true },
  { to: '/week', label: 'Week', Icon: CalendarViewWeekIcon },
  { to: '/habits', label: 'Habits', Icon: ListAltIcon },
]

// Shared frame for every page: skip link, app bar with navigation, theme toggle and
// the page content (<Outlet /> is replaced by the matching route).
export default function Layout({ mode, onToggleMode }) {
  const { storageError, dismissStorageError } = useHabits()
  const nextMode = mode === 'light' ? 'dark' : 'light'

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'absolute',
          left: 8,
          top: -48,
          zIndex: 2000,
          p: 1,
          bgcolor: 'background.paper',
          color: 'text.primary',
          '&:focus': { top: 8 },
        }}
      >
        Skip to content
      </Box>

      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <Box
            component={RouterLink}
            to="/"
            aria-label="Habit Tracker home"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'inherit', textDecoration: 'none', mr: 'auto' }}
          >
            <TaskAltIcon aria-hidden="true" />
            <Typography component="span" variant="h6" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
              Habit Tracker
            </Typography>
          </Box>

          <Box component="nav" aria-label="Main navigation" sx={{ display: 'flex', gap: 0.5 }}>
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <Button
                key={to}
                component={NavLink}
                to={to}
                end={end}
                color="inherit"
                aria-label={label}
                startIcon={<Icon aria-hidden="true" />}
                sx={{
                  minWidth: { xs: 44, sm: 64 },
                  '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 }, ml: { xs: 0, sm: -0.5 } },
                  // NavLink adds the "active" class and aria-current="page" to the current link.
                  '&.active': { bgcolor: 'rgba(255, 255, 255, 0.18)' },
                }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  {label}
                </Box>
              </Button>
            ))}
          </Box>

          <Tooltip title={`Switch to ${nextMode} mode`}>
            <IconButton color="inherit" onClick={onToggleMode} aria-label={`Switch to ${nextMode} mode`}>
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Container component="main" id="main-content" tabIndex={-1} maxWidth="md" sx={{ py: { xs: 3, sm: 4 }, outline: 'none' }}>
        {storageError && (
          <Alert severity="error" onClose={dismissStorageError} sx={{ mb: 3 }}>
            {storageError}
          </Alert>
        )}
        <Outlet />
      </Container>
    </Box>
  )
}
