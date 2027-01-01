import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, Chip, Container, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import { ECOLES } from '../data/ecoles';
import { FILIERES } from '../data/filieres';
import { normalize } from '../lib/text';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';

const VILLES = Array.from(new Set(ECOLES.map((e) => e.ville))).sort((a, b) => a.localeCompare(b));
const ACCES = ['Concours', 'Sur dossier', 'Concours post-licence'] as const;

export default function Ecoles() {
  const [q, setQ] = useState('');
  const [ville, setVille] = useState('');
  const [acces, setAcces] = useState('');

  const list = useMemo(() => {
    const needle = normalize(q);
    return ECOLES.filter(
      (e) =>
        (!ville || e.ville === ville) &&
        (!acces || e.acces === acces) &&
        (!needle || normalize([e.sigle, e.nom, e.tutelle ?? '', e.description].join(' ')).includes(needle)),
    );
  }, [q, ville, acces]);

  return (
    <Container maxWidth="lg">
      <PageHeader
        title="Écoles & universités"
        subtitle="Les principaux établissements publics d'enseignement supérieur, leur ville et leur mode d'admission."
      />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Rechercher (ENSP, médecine, Douala…)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> }, htmlInput: { 'aria-label': 'Rechercher une école' } }}
        />
        <TextField select label="Ville" value={ville} onChange={(e) => setVille(e.target.value)} sx={{ minWidth: { md: 180 } }}>
          <MenuItem value="">Toutes</MenuItem>
          {VILLES.map((v) => (
            <MenuItem key={v} value={v}>
              {v}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label="Admission" value={acces} onChange={(e) => setAcces(e.target.value)} sx={{ minWidth: { md: 220 } }}>
          <MenuItem value="">Toutes</MenuItem>
          {ACCES.map((a) => (
            <MenuItem key={a} value={a}>
              {a}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
        {list.length} établissement{list.length > 1 ? 's' : ''}
      </Typography>
      <CardGrid min={300}>
        {list.map((e) => {
          const filieres = FILIERES.filter((f) => f.ecoles.includes(e.id));
          return (
            <Card key={e.id} sx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                <Typography variant="h6" component="h2">
                  {e.sigle}
                </Typography>
                <Chip size="small" label={e.acces} color={e.acces === 'Sur dossier' ? 'success' : 'warning'} variant="outlined" />
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {e.nom}
              </Typography>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary', mt: 0.5 }}>
                <PlaceRounded sx={{ fontSize: 16 }} />
                <Typography variant="caption">
                  {e.ville}
                  {e.pays ? `, ${e.pays}` : ''} · {e.statut}
                  {e.tutelle ? ` · ${e.tutelle}` : ''}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, flex: 1 }}>
                {e.description}
              </Typography>
              {filieres.length > 0 && (
                <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {filieres.map((f) => (
                    <Chip key={f.id} size="small" label={f.nom} component={RouterLink} to={`/filieres/${f.id}`} clickable />
                  ))}
                </Box>
              )}
            </Card>
          );
        })}
      </CardGrid>
      {!list.length && <Box sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>Aucun établissement trouvé.</Box>}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 4 }}>
        Liste non exhaustive. Les instituts privés agréés par le MINESUP proposent aussi de nombreuses formations (BTS, licences).
      </Typography>
    </Container>
  );
}
