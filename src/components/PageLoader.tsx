import { Box, CircularProgress } from '@mui/material';

export default function PageLoader() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <CircularProgress aria-label="Chargement" />
    </Box>
  );
}
