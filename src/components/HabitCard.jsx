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
  LinearProgress,
  ButtonBase,
  Stack,
  Tooltip,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CheckIcon from '@mui/icons-material/Check';
import { Link as RouterLink } from 'react-router-dom';
import { getCurrentWeekDays } from '../utils/dateUtils';
import { calculateCurrentStreak, calculateWeeklyProgress } from '../utils/habitStats';

export default function HabitCard({ habit, onToggleCheckIn, onTogglePause, onArchive }) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  const weekDays = getCurrentWeekDays();
  const streak = calculateCurrentStreak(habit.completedDates);
  const { completedCount, target, percentage, isGoalMet } = calculateWeeklyProgress(habit);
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
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
              <Chip label={habit.category} size="small" color="primary" variant="outlined" />
              <Chip label={habit.frequency} size="small" variant="outlined" />
              {isPaused && <Chip label="Paused" size="small" color="warning" />}
            </Stack>
            <Typography variant="h6" component="h2">
              {habit.title}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Tooltip title="Current consecutive streak">
              <Chip
                icon={<LocalFireDepartmentIcon />}
                label={`${streak}d`}
                size="small"
                color={streak > 0 ? 'warning' : 'default'}
                variant={streak > 0 ? 'filled' : 'outlined'}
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
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Weekly target: {completedCount} / {target} days
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600 }}
              color={isGoalMet ? 'success.main' : 'text.primary'}
            >
              {percentage}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={percentage}
            color={isGoalMet ? 'success' : 'primary'}
            aria-label={`${habit.title} weekly progress ${percentage} percent`}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}