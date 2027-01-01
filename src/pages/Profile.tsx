import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import { MATIERES, SERIES } from '../data/types';
import { FILIERES_BY_ID } from '../data/filieres';
import { MENTORS } from '../data/mentors';
import { useAppStore, type Classe, type ThemeMode } from '../store/useAppStore';
import PageHeader from '../components/PageHeader';

const CLASSES: Exclude<Classe, ''>[] = ['Seconde', 'Première', 'Terminale', 'Après le bac'];

export default function Profile() {
  const profile = useAppStore((s) => s.profile);
  const results = useAppStore((s) => s.results);
  const favorites = useAppStore((s) => s.favorites);
  const requests = useAppStore((s) => s.mentorRequests);
  const themeMode = useAppStore((s) => s.themeMode);
  const { updateProfile, deleteResult, toggleFavorite, setThemeMode, resetAll } = useAppStore.getState();
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleMatiere = (m: (typeof MATIERES)[number]) =>
    updateProfile({ matieres: profile.matieres.includes(m) ? profile.matieres.filter((x) => x !== m) : [...profile.matieres, m] });

  return (
    <Container maxWidth="md">
      <PageHeader title="Mon profil" subtitle="Tes informations restent sur ton appareil. Elles servent à personnaliser tes recommandations." />

      <Stack spacing={2}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Informations
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField label="Prénom" value={profile.prenom} onChange={(e) => updateProfile({ prenom: e.target.value })} slotProps={{ htmlInput: { maxLength: 40 } }} />
            <TextField label="Ville" value={profile.ville} onChange={(e) => updateProfile({ ville: e.target.value })} slotProps={{ htmlInput: { maxLength: 40 } }} />
            <TextField select label="Classe" value={profile.classe} onChange={(e) => updateProfile({ classe: e.target.value as Classe })}>
              <MenuItem value="">—</MenuItem>
              {CLASSES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label="Série" value={profile.serie} onChange={(e) => updateProfile({ serie: e.target.value as typeof profile.serie })}>
              <MenuItem value="">—</MenuItem>
              {SERIES.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
            Matières que tu préfères
          </Typography>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {MATIERES.map((m) => {
              const on = profile.matieres.includes(m);
              return <Chip key={m} label={m} color={on ? 'primary' : 'default'} variant={on ? 'filled' : 'outlined'} onClick={() => toggleMatiere(m)} aria-pressed={on} />;
            })}
          </Stack>
        </Card>

        <Card sx={{ p: 3 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" component="h2">
              Mes résultats
            </Typography>
            <Button component={RouterLink} to="/test" size="small">
              {results.length ? 'Refaire le test' : 'Passer le test'}
            </Button>
          </Stack>
          {results.length ? (
            <List disablePadding>
              {results.map((r) => (
                <ListItem
                  key={r.id}
                  disablePadding
                  secondaryAction={
                    <Tooltip title="Supprimer">
                      <IconButton edge="end" onClick={() => deleteResult(r.id)} aria-label="Supprimer ce résultat">
                        <DeleteOutlineRounded />
                      </IconButton>
                    </Tooltip>
                  }
                >
                  <ListItemButton component={RouterLink} to={`/resultats?id=${r.id}`}>
                    <ListItemText primary={`Profil ${r.code}`} secondary={new Date(r.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Aucun test pour l'instant.
            </Typography>
          )}
        </Card>

        <Card sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Filières favorites
          </Typography>
          {favorites.length ? (
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {favorites
                .filter((id) => FILIERES_BY_ID[id])
                .map((id) => (
                  <Chip key={id} label={FILIERES_BY_ID[id].nom} component={RouterLink} to={`/filieres/${id}`} clickable onDelete={() => toggleFavorite(id)} />
                ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              Appuie sur ♥ dans une fiche filière pour la garder ici.
            </Typography>
          )}
        </Card>

        {requests.length > 0 && (
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" component="h2" gutterBottom>
              Mes questions aux mentors
            </Typography>
            <Stack spacing={1.5}>
              {requests.map((r) => (
                <Box key={r.id} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {MENTORS.find((m) => m.id === r.mentorId)?.nom ?? 'Mentor'} · {new Date(r.date).toLocaleDateString('fr-FR')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                    {r.message}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Card>
        )}

        <Card sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Préférences
          </Typography>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Thème
          </Typography>
          <ToggleButtonGroup exclusive size="small" value={themeMode} onChange={(_, v: ThemeMode | null) => v && setThemeMode(v)}>
            <ToggleButton value="light">Clair</ToggleButton>
            <ToggleButton value="dark">Sombre</ToggleButton>
            <ToggleButton value="system">Système</ToggleButton>
          </ToggleButtonGroup>
          <Box sx={{ mt: 3 }}>
            <Button color="error" variant="outlined" onClick={() => setConfirmReset(true)}>
              Effacer toutes mes données
            </Button>
          </Box>
        </Card>
      </Stack>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)}>
        <DialogTitle>Effacer toutes tes données ?</DialogTitle>
        <DialogContent>
          <DialogContentText>Profil, résultats, favoris et demandes seront supprimés de cet appareil. Cette action est définitive.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmReset(false)}>Annuler</Button>
          <Button
            color="error"
            onClick={() => {
              resetAll();
              setConfirmReset(false);
            }}
          >
            Tout effacer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
