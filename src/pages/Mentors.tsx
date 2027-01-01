import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import VerifiedRounded from '@mui/icons-material/VerifiedRounded';
import { DOMAINES, FILIERES_BY_ID } from '../data/filieres';
import { useAuth } from '../firebase/useAuth';
import { startThread, watchActiveMentors } from '../firebase/services';
import type { MentorProfile } from '../firebase/types';
import AuthPanel from '../components/AuthPanel';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';

export default function Mentors() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const filiereFilter = params.get('filiere') ?? '';
  const { user } = useAuth();
  const [mentors, setMentors] = useState<MentorProfile[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [domaine, setDomaine] = useState('');
  const [target, setTarget] = useState<MentorProfile | null>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [charte, setCharte] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => watchActiveMentors(setMentors, () => setLoadError(true)), []);

  const list = useMemo(
    () =>
      (mentors ?? []).filter(
        (m) => (!filiereFilter || m.filieres.includes(filiereFilter)) && (!domaine || m.domaine === domaine) && m.uid !== user?.uid,
      ),
    [mentors, filiereFilter, domaine, user],
  );

  const open = (m: MentorProfile) => {
    setTarget(m);
    setSubject('');
    setMessage('');
    setError('');
  };

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    setError('');
    try {
      const id = await startThread(target, subject, message);
      navigate(`/messages/${id}`);
    } catch {
      setError("L'envoi a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setBusy(false);
    }
  };

  const valid = subject.trim().length >= 3 && message.trim().length >= 10 && charte;

  return (
    <Container maxWidth="lg">
      <PageHeader
        title="Mentors"
        subtitle="Des étudiants avancés et des professionnels vérifiés répondent à tes questions : concours, vie étudiante, réalité du métier…"
        action={
          <Button component={RouterLink} to="/devenir-mentor" variant="outlined">
            Devenir mentor
          </Button>
        }
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, alignItems: { sm: 'center' } }}>
        <TextField select label="Domaine" value={domaine} onChange={(e) => setDomaine(e.target.value)} sx={{ minWidth: 260 }}>
          <MenuItem value="">Tous les domaines</MenuItem>
          {DOMAINES.map((d) => (
            <MenuItem key={d} value={d}>
              {d}
            </MenuItem>
          ))}
        </TextField>
        {filiereFilter && FILIERES_BY_ID[filiereFilter] && (
          <Chip label={`Filière : ${FILIERES_BY_ID[filiereFilter].nom}`} onDelete={() => setParams({}, { replace: true })} color="primary" />
        )}
      </Stack>

      {loadError && <Alert severity="error">Impossible de charger les mentors. Vérifie ta connexion.</Alert>}
      {mentors === null && !loadError ? (
        <PageLoader />
      ) : list.length ? (
        <CardGrid min={300}>
          {list.map((m) => (
            <Card key={m.uid} sx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700 }}>{m.nom[0]}</Avatar>
                <div>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                    <Typography variant="h6" component="h2" sx={{ lineHeight: 1.2 }}>
                      {m.nom}
                    </Typography>
                    <VerifiedRounded color="primary" sx={{ fontSize: 18 }} titleAccess="Mentor vérifié" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {m.metier} · {m.ville}
                  </Typography>
                </div>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, flex: 1, whiteSpace: 'pre-wrap' }}>
                {m.parcours.length > 320 ? `${m.parcours.slice(0, 320)}…` : m.parcours}
              </Typography>
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75, mt: 2 }}>
                {m.sujets.map((s) => (
                  <Chip key={s} size="small" label={s} variant="outlined" />
                ))}
              </Stack>
              <Button sx={{ mt: 2 }} variant="contained" onClick={() => open(m)}>
                Poser une question
              </Button>
            </Card>
          ))}
        </CardGrid>
      ) : (
        <Card sx={{ p: { xs: 3, md: 4 }, textAlign: 'center' }}>
          {mentors?.length ? (
            <>
              <Typography variant="h6" gutterBottom>
                Pas encore de mentor pour {filiereFilter && FILIERES_BY_ID[filiereFilter] ? `« ${FILIERES_BY_ID[filiereFilter].nom} »` : 'ce domaine'}
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2, maxWidth: 560, mx: 'auto' }}>
                D'autres mentors vérifiés peuvent déjà répondre à tes questions sur les concours et la vie étudiante.
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  setDomaine('');
                  setParams({}, { replace: true });
                }}
              >
                Voir tous les mentors
              </Button>
            </>
          ) : (
            <>
              <Typography variant="h6" gutterBottom>
                Le mentorat ouvre bientôt
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 580, mx: 'auto' }}>
                Nous vérifions un par un les étudiants et professionnels qui vont répondre à tes questions. Reviens dans quelques jours ! En
                attendant, le test, les fiches filières et le guide des concours t'aident déjà à avancer.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'center' }}>
                <Button component={RouterLink} to="/test" variant="contained">
                  Passer le test
                </Button>
                <Button component={RouterLink} to="/guide" variant="outlined">
                  Lire le guide des concours
                </Button>
              </Stack>
            </>
          )}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            Tu es étudiant avancé ou professionnel ?{' '}
            <Link component={RouterLink} to="/devenir-mentor">
              Deviens mentor
            </Link>
          </Typography>
        </Card>
      )}

      <Dialog open={Boolean(target)} onClose={() => setTarget(null)} fullWidth maxWidth="sm">
        {target && !user ? (
          <DialogContent sx={{ p: 0 }}>
            <AuthPanel title={`Connecte-toi pour écrire à ${target.nom}`} subtitle="Un compte permet de retrouver tes échanges et protège les élèves comme les mentors." />
          </DialogContent>
        ) : (
          <>
            <DialogTitle>Question pour {target?.nom}</DialogTitle>
            <DialogContent>
              <Alert severity="info" sx={{ mb: 2 }}>
                Reste dans la messagerie CAPSULE : ne partage pas ton numéro, ton adresse ni tes réseaux sociaux. Un mentor ne te demandera jamais d'argent.
              </Alert>
              <TextField
                fullWidth
                label="Sujet"
                placeholder="Ex. Préparer le concours de l'ENSP"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 120 } }}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                minRows={4}
                label="Ton message"
                placeholder="Présente-toi (classe, série) et pose ta question."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 2000 } }}
                helperText={message.trim().length < 10 ? '10 caractères minimum' : ' '}
              />
              <FormControlLabel
                control={<Checkbox checked={charte} onChange={(e) => setCharte(e.target.checked)} />}
                label={
                  <Typography variant="body2">
                    Je respecte la{' '}
                    <Link component={RouterLink} to="/charte" target="_blank">
                      charte
                    </Link>{' '}
                    et, si j'ai moins de 18 ans, mes parents savent que j'utilise ce service.
                  </Typography>
                }
              />
              {error && <Alert severity="error">{error}</Alert>}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setTarget(null)}>Annuler</Button>
              <Button variant="contained" onClick={submit} disabled={busy || !valid}>
                Envoyer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
}
