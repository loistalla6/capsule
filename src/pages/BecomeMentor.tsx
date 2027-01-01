import { useEffect, useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  FormControlLabel,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import HourglassTopRounded from '@mui/icons-material/HourglassTopRounded';
import VerifiedRounded from '@mui/icons-material/VerifiedRounded';
import { DOMAINES, FILIERES, FILIERES_BY_ID } from '../data/filieres';
import type { Domaine } from '../data/types';
import { useAuth } from '../firebase/useAuth';
import { submitApplication, watchMyApplication, type ApplicationInput } from '../firebase/services';
import { logout } from '../firebase/auth';
import type { MentorApplication } from '../firebase/types';
import AuthPanel from '../components/AuthPanel';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';

const SUJETS = [
  'Préparer un concours',
  'Choisir sa filière',
  'Vie étudiante',
  'Réalité du métier',
  'Premier emploi / stage',
  'Entrepreneuriat',
  'Études à l’étranger',
  'Bourses',
];

const empty: ApplicationInput = {
  nom: '',
  telephone: '',
  metier: '',
  employeur: '',
  domaine: DOMAINES[0] as Domaine,
  filieres: [],
  ville: '',
  parcours: '',
  sujets: [],
  preuve: '',
  disponibilites: '',
  charte: true,
};

function StatusCard({ app }: { app: MentorApplication }) {
  if (app.status === 'approved')
    return (
      <Alert severity="success" icon={<VerifiedRounded />} sx={{ mb: 3 }} action={<Button component={RouterLink} to="/messages" color="inherit" size="small">Mes messages</Button>}>
        Ta candidature est validée : ton profil est visible par les élèves. Merci pour ton engagement !
      </Alert>
    );
  if (app.status === 'suspended')
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Ton profil de mentor est suspendu. Utilise « Contacter CAPSULE » en bas de page pour en savoir plus.
      </Alert>
    );
  if (app.status === 'rejected')
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        Ta candidature n'a pas été retenue{app.motif ? ` : ${app.motif}` : '.'} Tu peux la corriger et la renvoyer ci-dessous.
      </Alert>
    );
  return (
    <Alert severity="info" icon={<HourglassTopRounded />} sx={{ mb: 3 }}>
      Candidature reçue, en cours de vérification. Nous pourrons te contacter pour un court échange avant validation. Tu peux encore la modifier.
    </Alert>
  );
}

export default function BecomeMentor() {
  const { user, loading } = useAuth();
  const [app, setApp] = useState<MentorApplication | null | undefined>(undefined);
  const [form, setForm] = useState<ApplicationInput>(empty);
  const [charte, setCharte] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    return watchMyApplication(user.uid, (a) => {
      setApp(a);
      if (a) {
        const { nom, telephone, metier, employeur, domaine, filieres, ville, parcours, sujets, preuve, disponibilites } = a;
        setForm({ nom, telephone, metier, employeur, domaine, filieres, ville, parcours, sujets, preuve, disponibilites, charte: true });
        setCharte(true);
      } else {
        setForm((f) => ({ ...f, nom: f.nom || user.displayName || '' }));
      }
    });
  }, [user]);

  const set = <K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.parcours.trim().length < 20) return setError('Décris ton parcours en quelques phrases (20 caractères minimum).');
    setBusy(true);
    try {
      await submitApplication({
        ...form,
        nom: form.nom.trim(),
        telephone: form.telephone.trim(),
        metier: form.metier.trim(),
        employeur: form.employeur.trim(),
        ville: form.ville.trim(),
        parcours: form.parcours.trim(),
        preuve: form.preuve.trim(),
        disponibilites: form.disponibilites.trim(),
      });
      setSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError("L'envoi a échoué. Vérifie ta connexion et les champs, puis réessaie.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader />;

  const locked = app?.status === 'approved' || app?.status === 'suspended';

  return (
    <Container maxWidth="md">
      <PageHeader
        title="Devenir mentor"
        subtitle="Tu es étudiant avancé ou professionnel ? Aide des lycéens à faire un choix éclairé en partageant ton parcours. Chaque candidature est vérifiée avant publication."
      />

      {!user ? (
        <>
          <Card sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Comment ça marche ?
            </Typography>
            <Box component="ol" sx={{ m: 0, pl: 2.5, color: 'text.secondary' }}>
              <li>Tu crées un compte et remplis ta candidature (5 minutes).</li>
              <li>Nous vérifions ton identité et ton parcours (profil professionnel, court échange).</li>
              <li>Une fois validé, ton profil apparaît et les élèves peuvent t'écrire via la messagerie CAPSULE.</li>
              <li>Tu réponds quand tu peux. Aucun numéro de téléphone n'est partagé.</li>
            </Box>
          </Card>
          <AuthPanel title="Connecte-toi pour candidater" />
        </>
      ) : app === undefined ? (
        <PageLoader />
      ) : (
        <>
          {saved && !app && <Alert severity="success" sx={{ mb: 3 }}>Candidature envoyée !</Alert>}
          {app && <StatusCard app={app} />}

          {!locked && (
            <Card component="form" onSubmit={submit} sx={{ p: { xs: 2.5, md: 4 } }}>
              <Stack spacing={2.5}>
                <Typography variant="h6">Qui es-tu ?</Typography>
                <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                  <TextField
                    label="Nom affiché"
                    helperText="Ex. « Aïcha N. » : prénom et initiale suffisent"
                    value={form.nom}
                    onChange={(e) => set('nom', e.target.value)}
                    required
                    slotProps={{ htmlInput: { maxLength: 80 } }}
                  />
                  <TextField
                    label="Téléphone (privé)"
                    helperText="Visible uniquement par l'équipe, pour la vérification"
                    value={form.telephone}
                    onChange={(e) => set('telephone', e.target.value)}
                    slotProps={{ htmlInput: { maxLength: 30 } }}
                  />
                  <TextField label="Métier ou niveau d'études" value={form.metier} onChange={(e) => set('metier', e.target.value)} required slotProps={{ htmlInput: { maxLength: 80 } }} />
                  <TextField label="Employeur ou établissement" value={form.employeur} onChange={(e) => set('employeur', e.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
                  <TextField select label="Domaine" value={form.domaine} onChange={(e) => set('domaine', e.target.value as Domaine)} required>
                    {DOMAINES.map((d) => (
                      <MenuItem key={d} value={d}>
                        {d}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField label="Ville" value={form.ville} onChange={(e) => set('ville', e.target.value)} required slotProps={{ htmlInput: { maxLength: 60 } }} />
                </Box>

                <Autocomplete
                  multiple
                  options={FILIERES.map((f) => f.id)}
                  getOptionLabel={(id) => FILIERES_BY_ID[id]?.nom ?? id}
                  value={form.filieres}
                  onChange={(_, v) => set('filieres', v.slice(0, 10))}
                  renderInput={(params) => <TextField {...params} label="Filières que tu connais bien (10 max.)" />}
                />

                <TextField
                  label="Ton parcours"
                  placeholder="Bac, études, concours, premiers emplois… Ce que tu aurais aimé savoir au lycée."
                  multiline
                  minRows={4}
                  value={form.parcours}
                  onChange={(e) => set('parcours', e.target.value)}
                  required
                  slotProps={{ htmlInput: { maxLength: 2000 } }}
                  helperText={`${form.parcours.length}/2000`}
                />

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Sujets sur lesquels tu peux aider
                  </Typography>
                  <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
                    {SUJETS.map((s) => {
                      const on = form.sujets.includes(s);
                      return (
                        <Chip
                          key={s}
                          label={s}
                          color={on ? 'primary' : 'default'}
                          variant={on ? 'filled' : 'outlined'}
                          onClick={() => set('sujets', on ? form.sujets.filter((x) => x !== s) : [...form.sujets, s].slice(0, 8))}
                        />
                      );
                    })}
                  </Stack>
                </Box>

                <Typography variant="h6" sx={{ pt: 1 }}>
                  Vérification
                </Typography>
                <TextField
                  label="Preuve de ton parcours"
                  placeholder="Lien LinkedIn, page de l'employeur, numéro d'inscription à un ordre professionnel…"
                  value={form.preuve}
                  onChange={(e) => set('preuve', e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 300 } }}
                />
                <TextField
                  label="Disponibilités"
                  placeholder="Ex. 2 heures par semaine, le week-end"
                  value={form.disponibilites}
                  onChange={(e) => set('disponibilites', e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 200 } }}
                />

                <FormControlLabel
                  control={<Checkbox checked={charte} onChange={(e) => setCharte(e.target.checked)} />}
                  label={
                    <Typography variant="body2">
                      J'ai lu et j'accepte la{' '}
                      <Link component={RouterLink} to="/charte" target="_blank">
                        charte du mentorat
                      </Link>{' '}
                      : bienveillance, aucune demande d'argent, aucun rendez-vous ni échange de coordonnées avec un élève mineur.
                    </Typography>
                  }
                />

                {error && <Alert severity="error">{error}</Alert>}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Button color="inherit" onClick={logout}>
                    Se déconnecter ({user.email})
                  </Button>
                  <Button type="submit" variant="contained" size="large" disabled={busy || !charte}>
                    {app ? 'Mettre à jour ma candidature' : 'Envoyer ma candidature'}
                  </Button>
                </Stack>
              </Stack>
            </Card>
          )}
        </>
      )}
    </Container>
  );
}
