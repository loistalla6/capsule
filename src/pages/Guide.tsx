import { Link as RouterLink } from 'react-router-dom';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Card, Container, Link, Stack, Typography } from '@mui/material';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import EventRounded from '@mui/icons-material/EventRounded';
import CampaignRounded from '@mui/icons-material/CampaignRounded';
import FolderRounded from '@mui/icons-material/FolderRounded';
import VerifiedRounded from '@mui/icons-material/VerifiedRounded';
import PageHeader from '../components/PageHeader';
import CardGrid from '../components/CardGrid';

const STEPS = [
  {
    icon: <EventRounded />,
    title: 'Dès la Première',
    text: "Passe le test, explore les fiches et repère 3 à 5 filières. Vérifie que ta série y donne accès et travaille les matières clés.",
  },
  {
    icon: <CampaignRounded />,
    title: 'En Terminale (avril–juillet)',
    text: "Le MINESUP publie chaque année le calendrier des concours (décision du 7 avril 2025 pour l'année 2025-2026). Surveille les avis officiels.",
  },
  {
    icon: <FolderRounded />,
    title: 'Constitue tes dossiers',
    text: "Chaque concours a son propre dossier et ses frais (souvent 20 000 FCFA dans les avis récents). Lis l'arrêté en entier et respecte les dates limites.",
  },
  {
    icon: <VerifiedRounded />,
    title: 'Prévois un plan B',
    text: "Présente plusieurs concours et inscris-toi aussi à l'université (accès sur dossier) pour ne pas perdre une année.",
  },
];

const FAQ = [
  {
    q: "Je n'ai pas le bac (ou je ne veux pas de longues études) : quelles options ?",
    a: "Les centres publics du MINEFOP forment aux métiers dès le BEPC, la 4e année ou le CAP : mécanique auto, soudure, menuiserie, maçonnerie, plomberie, couture, bureautique… (Centres de Formation aux Métiers de Nkongsamba, Nanga-Eboko, Lembe-Yezoum, réseau CFPR et SAR/SM). Les diplômes délivrés sont le CQP et le DQP. Le concours se fait sur test psychotechnique, à partir de 17 ans.",
  },
  {
    q: 'BTS, HND, DQP, CQP : c’est quoi ?',
    a: "Le BTS (francophone) et le HND (anglophone) se préparent en 2 ans après le bac, dans un institut public ou un institut privé agréé ; l'examen est national et organisé par le MINESUP (session 2026 : centres de Bandjoun, Douala, Garoua, Yaoundé et Ngaoundéré). Le CQP et le DQP sont les diplômes de la formation professionnelle du MINEFOP ; le DQP existe aux niveaux BEPC, probatoire et bac.",
  },
  {
    q: 'Que proposent les Centres de Formation Professionnelle d’Excellence (CFPE) ?',
    a: "Les CFPE de Douala, Limbé et Sangmélima offraient en 2026 930 places dans 15 spécialités : électrotechnique, électronique industrielle, froid et climatisation, mécanique automobile, fabrication mécanique, soudure-chaudronnerie, plomberie, métiers du bois, maintenance informatique et réseaux, multimédia, bureautique, hôtellerie-restauration, métiers de la beauté, stylisme-modélisme, réparation des machines agricoles. Le bac scientifique est exigé pour les spécialités scientifiques et techniques.",
  },
  {
    q: 'Concours ou université : quelle différence ?',
    a: "Les grandes écoles (ENSP, FMSB, ESSEC, ENS…) recrutent sur concours avec un nombre de places limité. Les facultés des universités d'État admettent sur étude de dossier après le bac. Certaines écoles (ENAM, ASTI, IRIC en master) recrutent après une licence : la fac est alors une étape.",
  },
  {
    q: 'Combien y a-t-il d’universités d’État ?',
    a: "Onze : Yaoundé I, Yaoundé II, Douala, Dschang, Ngaoundéré, Buea, Maroua, Bamenda, et les trois créées en janvier 2022 (Bertoua, Ebolowa, Garoua).",
  },
  {
    q: 'Je suis anglophone (GCE A-Level), quelles options ?',
    a: "Les universités de Buea et de Bamenda enseignent en anglais (NAHPI, HTTC Bambili, Faculty of Health Sciences…). La plupart des concours nationaux sont aussi ouverts aux titulaires du GCE, avec des épreuves bilingues.",
  },
  {
    q: 'Comment vérifier qu’un institut privé est sérieux ?',
    a: "Un établissement privé d'enseignement supérieur doit être autorisé par le MINESUP et ses diplômes homologués. Demande l'arrêté d'autorisation et vérifie-le auprès du ministère avant de payer.",
  },
  {
    q: 'Où trouver les résultats des concours ?',
    a: "Les avis de concours et les résultats officiels des établissements sous tutelle du MINESUP sont publiés sur minesup.gov.cm. Méfie-toi des pages qui demandent de l'argent pour « garantir » une admission.",
  },
];

const SOURCES = [
  { label: 'MINESUP – avis de concours et résultats officiels', url: 'https://www.minesup.gov.cm' },
  { label: 'Cameroon Tribune – calendrier des concours 2025-2026', url: 'https://cameroon-tribune.cm/article.html/69957/fr.html/details_2' },
  { label: 'Cameroon Tribune – création des universités de Bertoua, Garoua, Ebolowa', url: 'https://cameroon-tribune.cm/article.html/44559/fr.html/details_2' },
  { label: 'Cameroon Tribune – concours ENIEG et ENIET', url: 'https://cameroon-tribune.cm/article.html/64601/fr.html/details_2' },
  { label: 'CAPESA – brochure du concours ISE cycle long (ISSEA)', url: 'https://capesa.ensai.fr/app/uploads/2025/11/brochure-ISE-cycle-long-AS.pdf' },
  { label: '237online – concours d’entrée à l’EMIA', url: 'https://www.237online.com/cameroun-le-concours-dentree-a-lemia-lance/' },
  { label: 'NAHPI – National Higher Polytechnic Institute, Bambili', url: 'https://nahpi.cm' },
  { label: 'Institut Ucac-Icam', url: 'https://ucac-icam.com' },
  { label: 'MINESUP – liste officielle des institutions privées d’enseignement supérieur autorisées', url: 'https://www.minesup.gov.cm/index.php/2018/02/26/liste-des-institutions-privees-denseignement-superieur-autorisees/' },
  { label: 'MINESUP – ouverture de l’examen national du BTS, session 2026', url: 'https://www.minesup.gov.cm/index.php/2025/12/23/communique-portant-ouverture-de-lexamen-national-du-brevet-de-technicien-superieur-bts-session-davril-juin-2026/' },
  { label: 'Infospratiques – concours des CFPE 2026', url: 'https://infospratiques.cm/concours-cfpe-2026/' },
  { label: 'Infospratiques – concours des CFM 2026', url: 'https://infospratiques.cm/concours-cfm-2026/' },
  { label: 'AFD – centres de formation professionnelle sectoriels (Douala, Edéa)', url: 'https://www.afd.fr/fr/projets/projet-de-construction-des-centres-de-formation-professionnelle-sectoriels' },
  { label: 'Wikipédia – Université de Maroua, ENSP Maroua, Université de Bamenda, Université des Montagnes, UCAC', url: 'https://fr.wikipedia.org/wiki/Liste_des_universit%C3%A9s_camerounaises' },
];

export default function Guide() {
  return (
    <Container maxWidth="lg">
      <PageHeader
        title="Guide des concours"
        subtitle="Le calendrier, les démarches et les bons réflexes pour réussir ton entrée dans le supérieur."
      />

      <CardGrid min={240}>
        {STEPS.map((s, i) => (
          <Card key={s.title} sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main', mb: 1 }}>
              {s.icon}
              <Typography variant="overline" sx={{ fontWeight: 700 }}>
                Étape {i + 1}
              </Typography>
            </Stack>
            <Typography variant="h6">{s.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {s.text}
            </Typography>
          </Card>
        ))}
      </CardGrid>

      <Typography variant="h4" component="h2" sx={{ mt: 6, mb: 2 }}>
        Questions fréquentes
      </Typography>
      <Box>
        {FAQ.map((f) => (
          <Accordion key={f.q} disableGutters variant="outlined" sx={{ '&:not(:last-of-type)': { borderBottom: 0 } }}>
            <AccordionSummary expandIcon={<ExpandMoreRounded />}>
              <Typography sx={{ fontWeight: 700 }}>{f.q}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary">{f.a}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
        <Button component={RouterLink} to="/ecoles" variant="contained">
          Voir les écoles
        </Button>
        <Button component={RouterLink} to="/test" variant="outlined">
          Passer le test
        </Button>
      </Stack>

      <Card sx={{ p: 3, mt: 6 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Sources
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Données vérifiées en janvier 2027. Les conditions d'admission, les places et les dates changent chaque année : seul l'arrêté
          officiel du concours fait foi.
        </Alert>
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {SOURCES.map((s) => (
            <li key={s.url}>
              <Link href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label}
              </Link>
            </li>
          ))}
        </Box>
      </Card>
    </Container>
  );
}
