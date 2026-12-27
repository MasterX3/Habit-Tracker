import { Box, Typography, Button } from '@mui/material';
import ExploreOffOutlinedIcon from '@mui/icons-material/ExploreOffOutlined';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 2,
        maxWidth: 480,
        mx: 'auto',
      }}
    >
      <ExploreOffOutlinedIcon
        sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}
        aria-hidden="true"
      />
      <Typography variant="h4" component="h1" gutterBottom>
        404 — Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        The page you are looking for does not exist or may have been moved.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained" size="large">
        Return to Dashboard
      </Button>
    </Box>
  );
}