import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, Chip, Container, InputAdornment, Link, MenuItem, Stack, TextField, Typography } from '@mui/material';
import OpenInNewRounded from '@mui/icons-material/OpenInNewRounded';
import FeedbackDialog from '../components/FeedbackDialog';
import SearchRounded from '@mui/icons-material/SearchRounded';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import { categorieOf, ECOLES } from '../data/ecoles';
import type { CategorieEcole } from '../data/types';
import { FILIERES } from '../data/filieres';
import { accesColor, normalize } from '../lib/text';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';

const VILLES = Array.from(new Set(ECOLES.map((e) => e.ville))).sort((a, b) => a.localeCompare(b));
const ACCES = ['Concours', 'Sur dossier', 'Concours post-licence', 'Se renseigner'] as const;
const STATUTS = ['Public', 'Privé', 'Inter-États'] as const;
const CATEGORIES: CategorieEcole[] = ['Université', 'Grande école', 'Institut privé agréé', 'Formation professionnelle'];

export default function Ecoles() {
  const [q, setQ] = useState('');
  const [ville, setVille] = useState('');
  const [acces, setAcces] = useState('');
  const [statut, setStatut] = useState('');
  const [categorie, setCategorie] = useState<CategorieEcole | ''>('');
  const [reportOpen, setReportOpen] = useState(false);

  const list = useMemo(() => {
    const needle = normalize(q);
    return ECOLES.filter(
      (e) =>
        (!ville || e.ville === ville) &&
        (!acces || e.acces === acces) &&
        (!statut || e.statut === statut) &&
        (!categorie || categorieOf(e) === categorie) &&
        (!needle || normalize([e.sigle, e.nom, e.tutelle ?? '', e.description].join(' ')).includes(needle)),
    );
  }, [q, ville, acces, statut, categorie]);

  return (
    <Container maxWidth="lg">
      <PageHeader
        title="Écoles & universités"
        subtitle="Universités, grandes écoles, instituts privés agréés et centres de formation professionnelle : ville, conditions d'admission et site officiel."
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
        <TextField select label="Statut" value={statut} onChange={(e) => setStatut(e.target.value)} sx={{ minWidth: { md: 150 } }}>
          <MenuItem value="">Tous</MenuItem>
          {STATUTS.map((st) => (
            <MenuItem key={st} value={st}>
              {st}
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

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Chip label="Tous les types" color={!categorie ? 'primary' : 'default'} onClick={() => setCategorie('')} />
        {CATEGORIES.map((c) => (
          <Chip
            key={c}
            label={`${c} (${ECOLES.filter((e) => categorieOf(e) === c).length})`}
            color={categorie === c ? 'primary' : 'default'}
            onClick={() => setCategorie(categorie === c ? '' : c)}
          />
        ))}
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
                <Chip size="small" label={e.acces} color={accesColor(e.acces)} variant="outlined" />
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {e.nom}
              </Typography>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary', mt: 0.5 }}>
                <PlaceRounded sx={{ fontSize: 16 }} />
                <Typography variant="caption">
                  {e.ville}
                  {e.pays ? `, ${e.pays}` : ''} · {categorieOf(e)} · {e.statut}
                  {e.tutelle ? ` · ${e.tutelle}` : ''}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, flex: 1 }}>
                {e.description}
              </Typography>
              {e.admission && (
                <Typography variant="body2" sx={{ mt: 1, fontSize: 13 }}>
                  <strong>Admission :</strong> {e.admission}
                </Typography>
              )}
              {e.site && (
                <Link href={e.site} target="_blank" rel="noopener noreferrer" variant="body2" sx={{ mt: 1, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                  Site officiel <OpenInNewRounded sx={{ fontSize: 14 }} />
                </Link>
              )}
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
        Liste non exhaustive : le MINESUP autorise plus de 200 instituts privés (liste officielle sur minesup.gov.cm) et le MINEFOP gère des centres dans toutes les régions. Avant de t'inscrire dans le privé, vérifie que l'établissement ET la filière sont autorisés.
      </Typography>
      <Button color="inherit" size="small" sx={{ mt: 1 }} onClick={() => setReportOpen(true)}>
        Une information est fausse ou manque ? Signale-la
      </Button>
      <FeedbackDialog open={reportOpen} onClose={() => setReportOpen(false)} type="erreur" context="Écoles" />
    </Container>
  );
}
