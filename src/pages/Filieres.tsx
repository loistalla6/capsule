import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Chip, Container, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { DOMAINES, FILIERES } from '../data/filieres';
import { SERIES } from '../data/types';
import { useAppStore } from '../store/useAppStore';
import { normalize } from '../lib/text';
import FiliereCard from '../components/FiliereCard';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';

export default function Filieres() {
  const [params, setParams] = useSearchParams();
  const favorites = useAppStore((s) => s.favorites);
  const q = params.get('q') ?? '';
  const domaine = params.get('domaine') ?? '';
  const serie = params.get('serie') ?? '';
  const favOnly = params.get('favoris') === '1';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const needle = normalize(q);
    return FILIERES.filter(
      (f) =>
        (!domaine || f.domaine === domaine) &&
        (!serie || f.series.includes(serie as never)) &&
        (!favOnly || favorites.includes(f.id)) &&
        (!needle || normalize([f.nom, f.resume, ...f.debouches, ...f.matieres].join(' ')).includes(needle)),
    );
  }, [q, domaine, serie, favOnly, favorites]);

  return (
    <Container maxWidth="lg">
      <PageHeader title="Filières" subtitle="Découvre ce qu'on étudie vraiment, les séries conseillées, les débouchés et les écoles qui y mènent." />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Rechercher une filière, un métier, une matière…"
          value={q}
          onChange={(e) => set('q', e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> }, htmlInput: { 'aria-label': 'Rechercher' } }}
        />
        <TextField select label="Ma série" value={serie} onChange={(e) => set('serie', e.target.value)} sx={{ minWidth: { md: 220 } }}>
          <MenuItem value="">Toutes les séries</MenuItem>
          {SERIES.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }}>
        <Chip label="Tous les domaines" color={!domaine ? 'primary' : 'default'} onClick={() => set('domaine', '')} />
        {DOMAINES.map((d) => (
          <Chip key={d} label={d} color={domaine === d ? 'primary' : 'default'} onClick={() => set('domaine', domaine === d ? '' : d)} />
        ))}
        <Chip label={`♥ Favoris (${favorites.length})`} color={favOnly ? 'error' : 'default'} variant={favOnly ? 'filled' : 'outlined'} onClick={() => set('favoris', favOnly ? '' : '1')} />
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
        {list.length} filière{list.length > 1 ? 's' : ''}
      </Typography>
      {list.length ? (
        <CardGrid>
          {list.map((f) => (
            <FiliereCard key={f.id} filiere={f} />
          ))}
        </CardGrid>
      ) : (
        <Box sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>Aucune filière ne correspond à ces critères.</Box>
      )}
    </Container>
  );
}
