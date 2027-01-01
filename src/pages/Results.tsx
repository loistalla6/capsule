import { useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, Container, LinearProgress, Snackbar, Stack, Typography } from '@mui/material';
import PictureAsPdfRounded from '@mui/icons-material/PictureAsPdfRounded';
import ShareRounded from '@mui/icons-material/ShareRounded';
import ReplayRounded from '@mui/icons-material/ReplayRounded';
import { DIMENSION_INFO } from '../data/questions';
import type { Dimension } from '../data/types';
import { rankDimensions, recommendFilieres } from '../lib/riasec';
import { useAppStore } from '../store/useAppStore';
import RadarChart from '../components/RadarChart';
import FiliereCard from '../components/FiliereCard';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';

export default function Results() {
  const [params] = useSearchParams();
  const results = useAppStore((s) => s.results);
  const profile = useAppStore((s) => s.profile);
  const resetTest = useAppStore((s) => s.resetTest);
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const result = results.find((r) => r.id === params.get('id')) ?? results[0];
  const matches = useMemo(
    () => (result ? recommendFilieres(result.scores, { serie: profile.serie, matieres: profile.matieres }) : []),
    [result, profile.serie, profile.matieres],
  );

  if (!result) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Pas encore de résultat
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Passe le test d'orientation pour découvrir ton profil et les filières qui te correspondent.
        </Typography>
        <Button component={RouterLink} to="/test" variant="contained" size="large">
          Passer le test
        </Button>
      </Container>
    );
  }

  const ranked = rankDimensions(result.scores);
  const top3 = ranked.slice(0, 3) as Dimension[];

  const exportPdf = async () => {
    setExporting(true);
    try {
      const { exportResultPdf } = await import('../lib/pdf');
      await exportResultPdf(result, matches, profile);
    } catch {
      setToast("Impossible de générer le PDF. Réessaie.");
    } finally {
      setExporting(false);
    }
  };

  const share = async () => {
    const text = `Mon profil d'orientation CAPSULE : ${result.code} (${top3.map((d) => DIMENSION_INFO[d].nom).join(', ')}). Mes pistes : ${matches
      .slice(0, 3)
      .map((m) => m.filiere.nom)
      .join(', ')}.`;
    try {
      if (navigator.share) await navigator.share({ title: 'CAPSULE', text, url: window.location.origin + import.meta.env.BASE_URL });
      else {
        await navigator.clipboard.writeText(text);
        setToast('Résumé copié dans le presse-papiers');
      }
    } catch {
      /* partage annulé */
    }
  };

  return (
    <Container maxWidth="lg">
      <PageHeader
        title={profile.prenom ? `${profile.prenom}, voici ton profil` : 'Ton profil d’orientation'}
        subtitle={`Test du ${new Date(result.date).toLocaleDateString('fr-FR', { dateStyle: 'long' })}. Ces résultats sont des pistes à explorer, pas une décision.`}
        action={
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Button variant="contained" startIcon={<PictureAsPdfRounded />} onClick={exportPdf} disabled={exporting}>
              {exporting ? 'Génération…' : 'PDF'}
            </Button>
            <Button variant="outlined" startIcon={<ShareRounded />} onClick={share}>
              Partager
            </Button>
          </Stack>
        }
      />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' } }}>
        <Card sx={{ p: 3 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
            <Typography variant="overline" color="text.secondary">
              Ton code
            </Typography>
            <Chip label={result.code} color="primary" sx={{ fontWeight: 800, letterSpacing: 2 }} />
          </Stack>
          <RadarChart scores={result.scores} />
        </Card>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Tes dominantes
          </Typography>
          <Stack spacing={2}>
            {top3.map((d) => (
              <Box key={d}>
                <Typography sx={{ fontWeight: 700, color: DIMENSION_INFO[d].color }}>
                  {DIMENSION_INFO[d].nom} · {result.scores[d]}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {DIMENSION_INFO[d].description}
                </Typography>
              </Box>
            ))}
          </Stack>
          <Stack spacing={1.2} sx={{ mt: 3 }}>
            {ranked.map((d) => (
              <Box key={d} sx={{ display: 'grid', gridTemplateColumns: '110px 1fr 40px', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2">{DIMENSION_INFO[d].nom}</Typography>
                <LinearProgress
                  variant="determinate"
                  value={result.scores[d]}
                  sx={{ height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { bgcolor: DIMENSION_INFO[d].color } }}
                />
                <Typography variant="body2" sx={{ textAlign: 'right', fontWeight: 700 }}>
                  {result.scores[d]}%
                </Typography>
              </Box>
            ))}
          </Stack>
        </Card>
      </Box>

      {!profile.serie && (
        <Alert severity="info" sx={{ mt: 3 }} action={<Button component={RouterLink} to="/profil" color="inherit" size="small">Ajouter</Button>}>
          Indique ta série dans ton profil pour affiner le classement.
        </Alert>
      )}

      <Typography variant="h4" component="h2" sx={{ mt: 6, mb: 2 }}>
        Filières recommandées
      </Typography>
      <CardGrid>
        {(showAll ? matches : matches.slice(0, 6)).map((m, i) => (
          <FiliereCard key={m.filiere.id} filiere={m.filiere} score={m.score} reasons={m.reasons} rank={i + 1} />
        ))}
      </CardGrid>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3, justifyContent: 'center' }}>
        <Button variant="outlined" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Afficher moins' : `Voir les ${matches.length} filières classées`}
        </Button>
        <Button component={RouterLink} to="/test" onClick={resetTest} startIcon={<ReplayRounded />} color="inherit">
          Refaire le test
        </Button>
      </Stack>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast('')} message={toast} />
    </Container>
  );
}
