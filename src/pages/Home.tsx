import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, Chip, Container, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import PsychologyRounded from '@mui/icons-material/PsychologyRounded';
import SchoolRounded from '@mui/icons-material/SchoolRounded';
import AccountBalanceRounded from '@mui/icons-material/AccountBalanceRounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import MenuBookRounded from '@mui/icons-material/MenuBookRounded';
import WifiOffRounded from '@mui/icons-material/WifiOffRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { FILIERES } from '../data/filieres';
import { ECOLES } from '../data/ecoles';
import { QUESTIONS } from '../data/questions';
import { useAppStore } from '../store/useAppStore';
import CardGrid from '../components/CardGrid';

const FEATURES = [
  { icon: <PsychologyRounded />, title: "Test d'orientation", text: `${QUESTIONS.length} questions pour révéler ton profil d'intérêts (méthode RIASEC).`, to: '/test' },
  { icon: <SchoolRounded />, title: 'Fiches filières', text: `${FILIERES.length} filières expliquées : contenu, séries conseillées, débouchés.`, to: '/filieres' },
  { icon: <AccountBalanceRounded />, title: 'Écoles & universités', text: `${ECOLES.length} établissements, leurs villes et leur mode d'admission.`, to: '/ecoles' },
  { icon: <MenuBookRounded />, title: 'Guide des concours', text: 'Calendrier, dossiers, conseils et sources officielles pour préparer ton entrée.', to: '/guide' },
  { icon: <GroupsRounded />, title: 'Mentorat', text: 'Des professionnels qui partagent leur parcours et répondent à tes questions.', to: '/mentors' },
];

export default function Home() {
  const prenom = useAppStore((s) => s.profile.prenom);
  const lastResult = useAppStore((s) => s.results[0]);
  const inProgress = useAppStore((s) => Object.keys(s.answers).length);

  const cta = lastResult
    ? { label: 'Voir mes résultats', to: '/resultats' }
    : inProgress
      ? { label: `Reprendre le test (${inProgress}/${QUESTIONS.length})`, to: '/test' }
      : { label: 'Commencer le test', to: '/test' };

  return (
    <>
      <Box
        sx={(t) => ({
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 7, md: 12 },
          background: `radial-gradient(900px 400px at 85% -10%, ${alpha(t.palette.primary.main, 0.25)}, transparent 60%), radial-gradient(700px 360px at -10% 110%, ${alpha(t.palette.secondary.main, 0.18)}, transparent 60%)`,
        })}
      >
        <Container maxWidth="lg">
          <Chip label="Pour les lycéens du Cameroun 🇨🇲" color="primary" variant="outlined" sx={{ mb: 3 }} />
          <Typography variant="h1" sx={{ fontSize: { xs: '2.4rem', sm: '3.2rem', md: '4.2rem' }, lineHeight: 1.05, maxWidth: 820 }}>
            {prenom ? `${prenom}, trouve ` : 'Trouve '}
            <Box component="span" sx={{ color: 'primary.main' }}>
              ta voie
            </Box>{' '}
            après le bac.
          </Typography>
          <Typography variant="h6" component="p" color="text.secondary" sx={{ mt: 3, maxWidth: 640, fontWeight: 400 }}>
            CAPSULE concentre tout ce qu'il faut pour choisir sa filière en connaissance de cause : un test d'orientation, des fiches
            claires sur les études et les métiers, et les écoles qui y mènent.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
            <Button component={RouterLink} to={cta.to} size="large" variant="contained" endIcon={<ArrowForwardRounded />}>
              {cta.label}
            </Button>
            <Button component={RouterLink} to="/filieres" size="large" variant="outlined">
              Explorer les filières
            </Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 3, alignItems: 'center', color: 'text.secondary' }}>
            <WifiOffRounded fontSize="small" />
            <Typography variant="body2">Installable sur ton téléphone et utilisable hors connexion. Gratuit, sans inscription.</Typography>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: 2, md: 4 } }}>
        <CardGrid min={240}>
          {FEATURES.map((f) => (
            <Card
              key={f.title}
              component={RouterLink}
              to={f.to}
              sx={{ p: 3, textDecoration: 'none', '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)' } }}
            >
              <Box sx={(t) => ({ width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', color: 'primary.main', bgcolor: alpha(t.palette.primary.main, 0.12), mb: 2 })}>
                {f.icon}
              </Box>
              <Typography variant="h6">{f.title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {f.text}
              </Typography>
            </Card>
          ))}
        </CardGrid>

        <Card sx={{ mt: 6, p: { xs: 3, md: 5 } }}>
          <Typography variant="h4" component="h2" sx={{ mb: 3 }}>
            Comment ça marche ?
          </Typography>
          <CardGrid min={220}>
            {[
              ['1', 'Crée ton profil', 'Ta classe, ta série et les matières que tu préfères.'],
              ['2', 'Passe le test', "Environ 5 minutes. Réponds spontanément, il n'y a pas de mauvaise réponse."],
              ['3', 'Découvre tes pistes', 'Un classement des filières qui te correspondent, avec les écoles.'],
              ['4', 'Approfondis', 'Lis les fiches, garde tes favoris, parles-en à un mentor et à tes proches.'],
            ].map(([n, title, text]) => (
              <Box key={n}>
                <Typography sx={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 36, color: 'primary.main', lineHeight: 1 }}>{n}</Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                  {title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {text}
                </Typography>
              </Box>
            ))}
          </CardGrid>
        </Card>
      </Container>
    </>
  );
}
