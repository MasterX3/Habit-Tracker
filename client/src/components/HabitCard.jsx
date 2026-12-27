import { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  ButtonBase,
  Stack,
  Tooltip,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/Pause';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayArrow';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CheckIcon from '@mui/icons-material/Check';
import { Link as RouterLink } from 'react-router-dom';
import { getCurrentWeekDays } from '../utils/dateUtils';
import { calculateHabitStreak, calculateWeeklyProgress, formatStreak } from '../utils/habitStats';
import ProgressBar from './ProgressBar';

export default function HabitCard({ habit, onToggleCheckIn, onTogglePause, onArchive }) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  // Toate valorile de mai jos sunt derivate din completedDates la fiecare randare.
  const weekDays = getCurrentWeekDays();
  const streak = calculateHabitStreak(habit);
  const { completedCount, target, percentage } = calculateWeeklyProgress(habit);
  const isPaused = habit.status === 'paused';

  const handleOpenMenu = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
  };

  return (
    <Card
      sx={{
        opacity: isPaused ? 0.78 : 1,
        transition: 'opacity 0.2s ease',
      }}
    >
      <CardContent>
        {/* Header: Titlu, Categorie, Status + Meniu acțiuni */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Box>
            <Stack direction="row" spacing={1} useFlexGap sx={{ mb: 0.75, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip label={habit.category} size="small" color="primary" variant="outlined" />
              <Chip label={habit.frequency} size="small" variant="outlined" />
              {isPaused && <Chip label="Paused" size="small" color="warning" />}
            </Stack>
            <Typography variant="h6" component="h2">
              {habit.title}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Tooltip
              title={
                streak.unit === 'week'
                  ? 'Current streak: weeks in a row with the target reached'
                  : 'Current streak: days in a row'
              }
            >
              <Chip
                icon={<LocalFireDepartmentIcon aria-hidden="true" />}
                label={`${streak.value}${streak.unit === 'week' ? 'w' : 'd'}`}
                aria-label={`Current streak: ${formatStreak(streak)}`}
                size="small"
                color={streak.value > 0 ? 'warning' : 'default'}
                variant={streak.value > 0 ? 'filled' : 'outlined'}
              />
            </Tooltip>

            <IconButton
              aria-label={`Actions for ${habit.title}`}
              aria-controls={menuAnchor ? `habit-menu-${habit.id}` : undefined}
              aria-haspopup="true"
              aria-expanded={Boolean(menuAnchor)}
              onClick={handleOpenMenu}
              size="small"
            >
              <MoreVertIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Meniul contextual (Edit, Pause/Resume, Archive) */}
        <Menu
          id={`habit-menu-${habit.id}`}
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleCloseMenu}
        >
          <MenuItem
            component={RouterLink}
            to={`/habits/${habit.id}/edit`}
            onClick={handleCloseMenu}
          >
            <ListItemIcon>
              <EditOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit</ListItemText>
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleCloseMenu();
              onTogglePause(habit.id);
            }}
          >
            <ListItemIcon>
              {isPaused ? (
                <PlayCircleOutlineIcon fontSize="small" />
              ) : (
                <PauseCircleOutlineIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>{isPaused ? 'Resume' : 'Pause'}</ListItemText>
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleCloseMenu();
              onArchive(habit.id);
            }}
          >
            <ListItemIcon>
              <ArchiveOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Archive</ListItemText>
          </MenuItem>
        </Menu>

        {/* Grid-ul cu cele 7 zile ale săptămânii (Luni - Duminică) */}
        <Box
          role="group"
          aria-label={`Weekly check-ins for ${habit.title}`}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 1,
            my: 2.5,
          }}
        >
          {weekDays.map((day) => {
            const isCompleted = (habit.completedDates || []).includes(day.date);
            const isDisabled = isPaused || day.isFuture;

            return (
              <ButtonBase
                key={day.date}
                disabled={isDisabled}
                onClick={() => onToggleCheckIn(habit.id, day.date)}
                aria-pressed={isCompleted}
                aria-label={`${isCompleted ? 'Unmark' : 'Mark'} ${habit.title} for ${day.fullLabel} ${day.date}`}
                sx={{
                  flexDirection: 'column',
                  py: 1,
                  px: 0.5,
                  minHeight: 56,
                  borderRadius: 2,
                  border: '1.5px solid',
                  borderColor: isCompleted
                    ? 'primary.main'
                    : day.isToday
                      ? 'secondary.main'
                      : 'divider',
                  bgcolor: isCompleted ? 'primary.main' : 'transparent',
                  color: isCompleted ? 'primary.contrastText' : 'text.primary',
                  opacity: isDisabled ? 0.45 : 1,
                  transition: 'all 0.15s ease',
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'secondary.main',
                    outlineOffset: 2,
                  },
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: day.isToday ? 700 : 500 }}>
                  {day.shortLabel}
                </Typography>
                <Box
                  sx={{
                    mt: 0.5,
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isCompleted ? (
                    <CheckIcon sx={{ fontSize: 16 }} />
                  ) : (
                    <Typography variant="caption" color="text.secondary">
                      {day.dayNumber}
                    </Typography>
                  )}
                </Box>
              </ButtonBase>
            );
          })}
        </Box>

        {/* Bara de progres săptămânal */}
        <ProgressBar
          label={`Weekly target: ${completedCount} / ${target} days`}
          value={percentage}
          ariaLabel={`${habit.title} weekly progress: ${percentage}%`}
        />
      </CardContent>
    </Card>
  );
}