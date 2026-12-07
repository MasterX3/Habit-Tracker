import { Box, Chip } from '@mui/material'
import { getCategory } from '../utils/habits.js'

// Category name with a coloured dot. The text has normal contrast; the colour is only
// an extra hint, so the meaning never depends on colour alone.
export default function CategoryChip({ categoryId }) {
  const category = getCategory(categoryId)
  return (
    <Chip
      size="small"
      variant="outlined"
      label={category.label}
      icon={
        <Box
          component="span"
          aria-hidden="true"
          sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: category.color, flexShrink: 0 }}
        />
      }
      sx={{ borderColor: category.color, '& .MuiChip-icon': { ml: 1 } }}
    />
  )
}
