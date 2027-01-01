import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { MENTORS } from '../data/mentors';
import { FILIERES_BY_ID } from '../data/filieres';
import type { Mentor } from '../data/types';
import { useAppStore } from '../store/useAppStore';
import CardGrid from '../components/CardGrid';
import PageHeader from '../components/PageHeader';

export default function Mentors() {
  const [params, setParams] = useSearchParams();
  const filiereFilter = params.get('filiere') ?? '';
  const requests = useAppStore((s) => s.mentorRequests);
  const addMentorRequest = useAppStore((s) => s.addMentorRequest);
  const prenom = useAppStore((s) => s.profile.prenom);
  const [target, setTarget] = useState<Mentor | null>(null);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const list = filiereFilter ? MENTORS.filter((m) => m.filieres.includes(filiereFilter)) : MENTORS;

  const submit = () => {
    if (!target || message.trim().length < 10) return;
    addMentorRequest(target.id, message.trim());
    setTarget(null);
    setMessage('');
    setSent(true);
  };

  return (
    <Container maxWidth="lg">
      <PageHeader
        title="Mentors"
        subtitle="Des professionnels partagent leur parcours. Prépare tes questions : concours, vie étudiante, réalité du métier…"
      />
      <Alert severity="info" sx={{ mb: 3 }}>
        Version de démonstration : ces profils sont des exemples et tes demandes sont enregistrées sur ton appareil. La mise en relation
        réelle avec des mentors vérifiés arrivera avec les comptes en ligne.
      </Alert>
      {filiereFilter && FILIERES_BY_ID[filiereFilter] && (
        <Chip
          label={`Filière : ${FILIERES_BY_ID[filiereFilter].nom}`}
          onDelete={() => setParams({}, { replace: true })}
          color="primary"
          sx={{ mb: 2 }}
        />
      )}
      <CardGrid min={300}>
        {list.map((m) => {
          const asked = requests.some((r) => r.mentorId === m.id);
          return (
            <Card key={m.id} sx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700 }}>{m.nom[0]}</Avatar>
                <div>
                  <Typography variant="h6" component="h2" sx={{ lineHeight: 1.2 }}>
                    {m.nom}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {m.metier} · {m.ville}
                  </Typography>
                </div>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, flex: 1 }}>
                {m.parcours}
              </Typography>
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75, mt: 2 }}>
                {m.sujets.map((s) => (
                  <Chip key={s} size="small" label={s} variant="outlined" />
                ))}
              </Stack>
              <Button sx={{ mt: 2 }} variant={asked ? 'outlined' : 'contained'} onClick={() => setTarget(m)}>
                {asked ? 'Poser une autre question' : 'Poser une question'}
              </Button>
            </Card>
          );
        })}
      </CardGrid>

      <Dialog open={Boolean(target)} onClose={() => setTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Question pour {target?.nom}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            multiline
            minRows={4}
            fullWidth
            sx={{ mt: 1 }}
            label="Ton message"
            placeholder={`Bonjour, je m'appelle ${prenom || '…'}. J'aimerais savoir…`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            helperText={message.trim().length < 10 ? '10 caractères minimum' : ' '}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTarget(null)}>Annuler</Button>
          <Button variant="contained" onClick={submit} disabled={message.trim().length < 10}>
            Enregistrer la demande
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={sent} autoHideDuration={3500} onClose={() => setSent(false)} message="Demande enregistrée dans ton profil" />
    </Container>
  );
}
