import { Box, Typography, Button } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { Link as RouterLink } from 'react-router-dom';

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 6,
        px: 3,
        borderRadius: 3,
        border: '1px dashed',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <InboxOutlinedIcon
        sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5 }}
        aria-hidden="true"
      />
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420, mx: 'auto', mb: 3 }}>
        {description}
      </Typography>

      {actionLabel && actionTo && (
        <Button component={RouterLink} to={actionTo} variant="contained">
          {actionLabel}
        </Button>
      )}

      {actionLabel && onAction && !actionTo && (
        <Button variant="outlined" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}