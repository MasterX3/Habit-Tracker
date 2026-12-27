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
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircle';
import AddIcon from '@mui/icons-material/Add';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { NavLink } from 'react-router-dom';
import { useHabits } from '../hooks/useHabits';

export default function Layout({ children, mode, onToggleTheme }) {
  const { storageError, clearError } = useHabits();

  const navButtonStyle = ({ isActive }) => ({
    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
  });

  // Pe ecrane mici (xs) ascundem textul butoanelor și păstrăm doar iconițele,
  // altfel meniul nu încape pe un telefon de 375px. aria-label păstrează numele
  // butonului pentru cititoarele de ecran.
  const navButtonSx = {
    minWidth: { xs: 40, sm: 64 },
    '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 }, ml: { xs: 0, sm: -0.5 } },
  };
  const navLabelSx = { display: { xs: 'none', sm: 'inline' } };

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
              aria-label="HabitFlow home"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <CheckCircleOutlineIcon aria-hidden="true" />
              <Typography variant="h6" component="span" noWrap sx={{ display: { xs: 'none', sm: 'block' } }}>
                HabitFlow
              </Typography>
            </Box>

            {/* În MUI v9, alignItems nu mai e prop pe Stack: se pune în sx */}
            <Stack
              direction="row"
              spacing={{ xs: 0.5, sm: 1 }}
              component="nav"
              aria-label="Main navigation"
              sx={{ alignItems: 'center' }}
            >
              <Button
                component={NavLink}
                to="/"
                end
                color="inherit"
                aria-label="Dashboard"
                startIcon={<DashboardOutlinedIcon aria-hidden="true" />}
                style={navButtonStyle}
                sx={navButtonSx}
                size="small"
              >
                <Box component="span" sx={navLabelSx}>
                  Dashboard
                </Box>
              </Button>

              <Button
                component={NavLink}
                to="/habits/new"
                color="inherit"
                aria-label="New Habit"
                startIcon={<AddIcon aria-hidden="true" />}
                style={navButtonStyle}
                sx={navButtonSx}
                size="small"
              >
                <Box component="span" sx={navLabelSx}>
                  New Habit
                </Box>
              </Button>

              <Button
                component={NavLink}
                to="/archive"
                color="inherit"
                aria-label="Archive"
                startIcon={<ArchiveOutlinedIcon aria-hidden="true" />}
                style={navButtonStyle}
                sx={navButtonSx}
                size="small"
              >
                <Box component="span" sx={navLabelSx}>
                  Archive
                </Box>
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
          Habit Tracker
        </Typography>
      </Box>
    </Box>
  );
}