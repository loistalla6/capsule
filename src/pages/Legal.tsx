import { useState, type ReactNode } from 'react';
import { Box, Button, Card, Container, Typography } from '@mui/material';
import { SITE } from '../config';
import { useAppStore } from '../store/useAppStore';
import FeedbackDialog from '../components/FeedbackDialog';
import PageHeader from '../components/PageHeader';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      <Box sx={{ color: 'text.secondary', '& p': { mt: 0, mb: 1.5 }, '& ul': { mt: 0, pl: 2.5 } }}>{children}</Box>
    </Box>
  );
}

function ContactButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Contacter CAPSULE
      </Button>
      <FeedbackDialog open={open} onClose={() => setOpen(false)} type="contact" />
    </>
  );
}

export function Charte() {
  return (
    <Container maxWidth="md">
      <PageHeader title="Charte du mentorat" subtitle="Les règles qui protègent les élèves et les mentors. Tout manquement entraîne la suspension du compte." />
      <Card sx={{ p: { xs: 3, md: 4 } }}>
        <Section title="Pour les mentors">
          <ul>
            <li>Je partage mon expérience avec honnêteté, sans promettre d'admission ni de résultat.</li>
            <li>Je ne demande jamais d'argent, de cadeau ou de service, sous aucun prétexte.</li>
            <li>Je reste dans la messagerie CAPSULE : je ne demande ni ne donne de numéro, d'adresse ou de réseau social à un élève, et je ne propose aucun rendez-vous privé.</li>
            <li>Je respecte la confidentialité de ce que les élèves me confient.</li>
            <li>J'oriente vers les sources officielles (établissements, MINESUP) pour les informations administratives.</li>
            <li>Je reste bienveillant, respectueux et professionnel en toutes circonstances.</li>
          </ul>
        </Section>
        <Section title="Pour les élèves">
          <ul>
            <li>Je reste poli et respectueux ; le mentor est bénévole et répond quand il peut.</li>
            <li>Je ne partage pas mes coordonnées personnelles.</li>
            <li>Si j'ai moins de 18 ans, mes parents ou tuteurs savent que j'utilise CAPSULE.</li>
            <li>Si un message me met mal à l'aise, je le signale avec le bouton drapeau : l'équipe intervient.</li>
          </ul>
        </Section>
        <Section title="Vérification et modération">
          <p>
            Chaque mentor est vérifié avant publication (parcours professionnel, échange avec l'équipe). L'équipe CAPSULE peut lire une conversation
            lorsqu'elle est signalée, et suspendre tout compte qui ne respecte pas cette charte.
          </p>
        </Section>
        <ContactButton />
      </Card>
    </Container>
  );
}

export function Confidentialite() {
  const { analyticsConsent, setAnalyticsConsent } = useAppStore();
  return (
    <Container maxWidth="md">
      <PageHeader title="Politique de confidentialité" subtitle={`Dernière mise à jour : ${SITE.miseAJour}.`} />
      <Card sx={{ p: { xs: 3, md: 4 } }}>
        <Section title="Responsable du traitement">
          <p>
            {SITE.nom} est édité par {SITE.editeur}. Pour toute question sur tes données, utilise le bouton « Contacter CAPSULE » ci-dessous.
          </p>
        </Section>
        <Section title="Sans compte : données sur ton appareil">
          <p>
            Ton profil (prénom, classe, série, matières), tes réponses au test, tes résultats et tes favoris sont enregistrés uniquement dans ton
            navigateur. Ils ne sont pas envoyés sur nos serveurs. Tu peux tout effacer depuis la page Profil.
          </p>
        </Section>
        <Section title="Avec un compte : données enregistrées">
          <ul>
            <li>
              <strong>Compte</strong> (e-mail, nom, identifiant) : géré par Firebase Authentication (Google), pour te connecter.
            </li>
            <li>
              <strong>Messages</strong> entre élèves et mentors : visibles par les deux participants et, en cas de signalement, par l'équipe de
              modération.
            </li>
            <li>
              <strong>Candidature mentor</strong> : les informations du formulaire. Le téléphone, l'e-mail et la preuve ne sont visibles que par
              l'équipe ; seul le profil public (nom affiché, métier, ville, parcours, sujets) est publié après validation.
            </li>
            <li>
              <strong>Avis, erreurs signalées et messages de contact</strong> : le contenu et, si tu le donnes, un moyen de te répondre.
            </li>
          </ul>
          <p>
            Ces données sont hébergées par Google Firebase (Cloud Firestore). Elles servent uniquement au fonctionnement de CAPSULE, ne sont ni
            vendues ni utilisées pour de la publicité.
          </p>
        </Section>
        <Section title="Statistiques de visite">
          <p>
            Si tu l'acceptes, nous mesurons la fréquentation de manière globale (Google Analytics for Firebase) pour améliorer l'application. Sans ton
            accord, aucun outil de mesure n'est chargé.
          </p>
          <Button variant="outlined" size="small" onClick={() => setAnalyticsConsent(analyticsConsent === 'granted' ? 'denied' : 'granted')}>
            {analyticsConsent === 'granted' ? 'Retirer mon accord aux statistiques' : 'Accepter les statistiques'}
          </Button>
        </Section>
        <Section title="Durée de conservation">
          <p>
            Les données de compte, messages et candidatures sont conservées tant que le compte est actif, puis supprimées sur demande. Les avis et
            signalements traités sont supprimés au plus tard un an après leur traitement.
          </p>
        </Section>
        <Section title="Tes droits">
          <p>
            Tu peux demander l'accès, la correction ou la suppression de tes données, ainsi que la suppression de ton compte, via le bouton
            ci-dessous. Si tu as moins de 18 ans, un parent ou tuteur peut faire cette demande pour toi.
          </p>
        </Section>
        <ContactButton />
      </Card>
    </Container>
  );
}

export function MentionsLegales() {
  return (
    <Container maxWidth="md">
      <PageHeader title="Mentions légales" />
      <Card sx={{ p: { xs: 3, md: 4 } }}>
        <Section title="Éditeur">
          <p>
            {SITE.nom} – plateforme gratuite d'orientation scolaire, éditée par {SITE.editeur}.
          </p>
        </Section>
        <Section title="Hébergement">
          <p>{SITE.hebergeur}.</p>
        </Section>
        <Section title="Informations sur les études">
          <p>
            Les fiches filières et établissements sont fournies à titre indicatif et vérifiées régulièrement à partir de sources publiques (voir le
            Guide). Les conditions d'admission, places, frais et dates changent chaque année : seuls les arrêtés et communiqués officiels des
            établissements et du MINESUP font foi.
          </p>
        </Section>
        <Section title="Mentors">
          <p>
            Les mentors sont des bénévoles vérifiés par l'équipe. Leurs réponses reflètent leur expérience personnelle et n'engagent ni CAPSULE ni
            leurs employeurs.
          </p>
        </Section>
        <ContactButton />
      </Card>
    </Container>
  );
}
