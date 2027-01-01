import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Box, Breadcrumbs, Button, Card, Chip, Container, Link, Stack, Typography } from '@mui/material';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import ScheduleRounded from '@mui/icons-material/ScheduleRounded';
import WorkRounded from '@mui/icons-material/WorkRounded';
import FlagRounded from '@mui/icons-material/FlagRounded';
import FeedbackDialog from '../components/FeedbackDialog';
import { FILIERES, FILIERES_BY_ID } from '../data/filieres';
import { ECOLES_BY_ID } from '../data/ecoles';
import { DIMENSION_INFO } from '../data/questions';
import type { Dimension } from '../data/types';
import { matchFiliere } from '../lib/riasec';
import { useAppStore } from '../store/useAppStore';
import FiliereCard from '../components/FiliereCard';
import CardGrid from '../components/CardGrid';
import NotFound from './NotFound';
import { accesColor } from '../lib/text';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      {children}
    </Card>
  );
}

export default function FiliereDetail() {
  const { id = '' } = useParams();
  const filiere = FILIERES_BY_ID[id];
  const isFav = useAppStore((s) => s.favorites.includes(id));
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const lastResult = useAppStore((s) => s.results[0]);
  const profile = useAppStore((s) => s.profile);
  const [reportOpen, setReportOpen] = useState(false);

  if (!filiere) return <NotFound />;

  const match = lastResult ? matchFiliere(lastResult.scores, filiere, { serie: profile.serie, matieres: profile.matieres }) : null;
  const similar = FILIERES.filter((f) => f.id !== filiere.id && f.code[0] === filiere.code[0]).slice(0, 3);

  return (
    <Container maxWidth="lg">
      <Breadcrumbs sx={{ mt: 3 }}>
        <Link component={RouterLink} to="/filieres" underline="hover" color="inherit">
          Filières
        </Link>
        <Typography color="text.primary">{filiere.nom}</Typography>
      </Breadcrumbs>

      <Box sx={{ mt: 2, mb: 3 }}>
        <Chip label={filiere.domaine} variant="outlined" sx={{ mb: 1.5 }} />
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.8rem' } }}>
          {filiere.nom}
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary" sx={{ fontWeight: 400, mt: 1 }}>
          {filiere.resume}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
          <Button
            variant={isFav ? 'contained' : 'outlined'}
            color={isFav ? 'error' : 'primary'}
            startIcon={isFav ? <FavoriteRounded /> : <FavoriteBorderRounded />}
            onClick={() => toggleFavorite(filiere.id)}
          >
            {isFav ? 'Dans mes favoris' : 'Ajouter aux favoris'}
          </Button>
          {match ? (
            <Chip color="primary" label={`Compatibilité avec ton profil : ${match.score}%`} sx={{ height: 40, borderRadius: 999, px: 1 }} />
          ) : (
            <Button component={RouterLink} to="/test">
              Calculer ma compatibilité
            </Button>
          )}
        </Stack>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, alignItems: 'start' }}>
        <Stack spacing={2}>
          <Section title="En quoi ça consiste ?">
            <Typography color="text.secondary">{filiere.description}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
              <ScheduleRounded fontSize="small" color="primary" />
              <Typography variant="body2">
                <strong>Durée :</strong> {filiere.duree}
              </Typography>
            </Stack>
          </Section>
          {filiere.parcours && filiere.parcours.length > 0 && (
            <Section title="Comment y accéder ?">
              <Box component="ol" sx={{ m: 0, pl: 2.5, color: 'text.secondary', '& li': { mb: 0.75 } }}>
                {filiere.parcours.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </Box>
            </Section>
          )}
          <Section title="Débouchés">
            <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {filiere.debouches.map((d) => (
                <Stack key={d} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <WorkRounded fontSize="small" color="primary" />
                  <Typography variant="body2">{d}</Typography>
                </Stack>
              ))}
            </Box>
          </Section>
          <Section title="Où étudier ?">
            <Stack spacing={1.5}>
              {filiere.ecoles.map((eid) => {
                const e = ECOLES_BY_ID[eid];
                return (
                  <Box key={eid} sx={{ p: 2, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 700 }}>
                        {e.sigle} <Typography component="span" color="text.secondary" variant="body2">· {e.ville}{e.pays ? `, ${e.pays}` : ''}</Typography>
                      </Typography>
                      <Chip size="small" label={e.acces} color={accesColor(e.acces)} variant="outlined" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {e.nom}
                      {e.tutelle ? ` (${e.tutelle})` : ''}
                    </Typography>
                    {e.admission && (
                      <Typography variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>
                        <strong>Admission :</strong> {e.admission}
                      </Typography>
                    )}
                    {e.site && (
                      <Link href={e.site} target="_blank" rel="noopener noreferrer" variant="body2">
                        Site officiel ↗
                      </Link>
                    )}
                  </Box>
                );
              })}
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
              Les conditions d'admission et les dates de concours changent chaque année : vérifie-les auprès des établissements.
            </Typography>
          </Section>
        </Stack>

        <Stack spacing={2}>
          <Section title="Profil type">
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              {filiere.code.split('').map((d) => (
                <Chip key={d} label={DIMENSION_INFO[d as Dimension].nom} sx={{ bgcolor: DIMENSION_INFO[d as Dimension].color, color: '#fff' }} />
              ))}
            </Stack>
            {match && match.reasons.length > 0 && (
              <Box component="ul" sx={{ pl: 2.5, mb: 0, color: 'text.secondary', fontSize: 14 }}>
                {match.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </Box>
            )}
          </Section>
          <Section title="Séries conseillées">
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {filiere.series.map((s) => (
                <Chip key={s} label={s} color={s === profile.serie ? 'primary' : 'default'} />
              ))}
            </Stack>
          </Section>
          <Section title="Matières clés">
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {filiere.matieres.map((m) => (
                <Chip key={m} label={m} variant="outlined" />
              ))}
            </Stack>
          </Section>
          <Section title="Qualités utiles">
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {filiere.competences.map((c) => (
                <Chip key={c} label={c} variant="outlined" />
              ))}
            </Stack>
          </Section>
          <Section title="Parler à un mentor">
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Pose tes questions à un étudiant ou un professionnel vérifié de ce domaine.
            </Typography>
            <Button component={RouterLink} to={`/mentors?filiere=${filiere.id}`} variant="outlined" fullWidth>
              Voir les mentors
            </Button>
          </Section>
          <Button color="inherit" size="small" startIcon={<FlagRounded />} onClick={() => setReportOpen(true)}>
            Signaler une erreur sur cette fiche
          </Button>
        </Stack>
      </Box>

      {similar.length > 0 && (
        <>
          <Typography variant="h5" component="h2" sx={{ mt: 6, mb: 2 }}>
            Filières proches
          </Typography>
          <CardGrid>
            {similar.map((f) => (
              <FiliereCard key={f.id} filiere={f} />
            ))}
          </CardGrid>
        </>
      )}
      <FeedbackDialog open={reportOpen} onClose={() => setReportOpen(false)} type="erreur" context={`Filière ${filiere.nom}`} />
    </Container>
  );
}
