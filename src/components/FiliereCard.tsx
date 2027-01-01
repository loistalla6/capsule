import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, Chip, IconButton, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import type { Filiere } from '../data/types';
import { useAppStore } from '../store/useAppStore';

interface Props {
  filiere: Filiere;
  score?: number;
  reasons?: string[];
  rank?: number;
}

export default function FiliereCard({ filiere, score, reasons, rank }: Props) {
  const isFav = useAppStore((s) => s.favorites.includes(filiere.id));
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);

  return (
    <Card sx={{ height: '100%', position: 'relative', '&:hover': { borderColor: 'primary.main' } }}>
      <CardActionArea component={RouterLink} to={`/filieres/${filiere.id}`} sx={{ height: '100%', p: 2.5, pr: 7, alignItems: 'flex-start', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap', rowGap: 1 }}>
          {rank !== undefined && <Chip size="small" color="primary" label={`#${rank}`} />}
          <Chip size="small" variant="outlined" label={filiere.domaine} />
        </Stack>
        <Typography variant="h6" component="h3" sx={{ lineHeight: 1.25 }}>
          {filiere.nom}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {filiere.resume}
        </Typography>
        {score !== undefined && (
          <Box sx={{ width: '100%', mt: 2 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Compatibilité
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {score}%
              </Typography>
            </Stack>
            <LinearProgress variant="determinate" value={score} sx={{ height: 8, borderRadius: 4 }} />
          </Box>
        )}
        {reasons && reasons.length > 0 && (
          <Box component="ul" sx={{ m: 0, mt: 1.5, pl: 2.5, color: 'text.secondary', fontSize: 13 }}>
            {reasons.slice(0, 3).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </Box>
        )}
      </CardActionArea>
      <Tooltip title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
        <IconButton
          onClick={() => toggleFavorite(filiere.id)}
          sx={{ position: 'absolute', top: 10, right: 10 }}
          color={isFav ? 'error' : 'default'}
          aria-pressed={isFav}
          aria-label={isFav ? `Retirer ${filiere.nom} des favoris` : `Ajouter ${filiere.nom} aux favoris`}
        >
          {isFav ? <FavoriteRounded /> : <FavoriteBorderRounded />}
        </IconButton>
      </Tooltip>
    </Card>
  );
}
