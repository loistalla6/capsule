import { Link as RouterLink } from 'react-router-dom';
import { Button, Container, Typography } from '@mui/material';

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ textAlign: 'center', mt: 10 }}>
      <Typography variant="h1" sx={{ fontSize: '5rem', color: 'primary.main' }}>
        404
      </Typography>
      <Typography variant="h5" gutterBottom>
        Cette page n'existe pas
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Le lien est peut-être ancien ou mal saisi.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Retour à l'accueil
      </Button>
    </Container>
  );
}
