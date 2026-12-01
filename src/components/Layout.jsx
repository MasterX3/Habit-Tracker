import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  IconButton,
  Tooltip,
  Alert,
  Stack,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AddIcon from '@mui/icons-material/Add';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { NavLink } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';

export default function Layout({ children, mode, onToggleTheme }) {
  const { storageError, clearError } = useHabits();

  const navButtonStyle = ({ isActive }) => ({
    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Link ascuns vizual, util pentru navigarea cu tastatura (Tab) */}
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'absolute',
          left: '-9999px',
          '&:focus': {
            position: 'static',
            p: 1.5,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            textAlign: 'center',
          },
        }}
      >
        Skip to main content
      </Box>

      <AppBar position="sticky" color="primary" enableColorOnDark>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 1 }}>
            <Box
              component={NavLink}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <CheckCircleOutlineIcon aria-hidden="true" />
              <Typography variant="h6" component="span" noWrap>
                HabitFlow
              </Typography>
            </Box>

            <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} alignItems="center" component="nav" aria-label="Main navigation">
              <Button
                component={NavLink}
                to="/"
                end
                color="inherit"
                startIcon={<DashboardOutlinedIcon />}
                style={navButtonStyle}
                size="small"
              >
                Dashboard
              </Button>

              <Button
                component={NavLink}
                to="/habits/new"
                color="inherit"
                startIcon={<AddIcon />}
                style={navButtonStyle}
                size="small"
              >
                New Habit
              </Button>

              <Button
                component={NavLink}
                to="/archive"
                color="inherit"
                startIcon={<ArchiveOutlinedIcon />}
                style={navButtonStyle}
                size="small"
              >
                Archive
              </Button>

              <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                <IconButton
                  color="inherit"
                  onClick={onToggleTheme}
                  aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                >
                  {mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
                </IconButton>
              </Tooltip>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container
        id="main-content"
        component="main"
        maxWidth="lg"
        sx={{ flexGrow: 1, py: { xs: 3, md: 4 } }}
      >
        {storageError && (
          <Alert severity="warning" onClose={clearError} sx={{ mb: 3 }}>
            {storageError}
          </Alert>
        )}
        {children}
      </Container>

      <Box
        component="footer"
        sx={{
          py: 2,
          px: 2,
          mt: 'auto',
          borderTop: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Habit Tracker — Built with React, React Router &amp; Material UI
        </Typography>
      </Box>
    </Box>
  );
}