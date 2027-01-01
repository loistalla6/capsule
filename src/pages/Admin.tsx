import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Stack,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { FILIERES_BY_ID } from '../data/filieres';
import { useAuth } from '../firebase/useAuth';
import {
  approveApplication,
  markDone,
  rejectApplication,
  setMentorSuspended,
  watchAllMentors,
  watchApplications,
  watchFeedback,
  watchReports,
} from '../firebase/services';
import type { ApplicationStatus, Feedback, MentorApplication, MentorProfile, Report } from '../firebase/types';
import AuthPanel from '../components/AuthPanel';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';

const STATUS: Record<ApplicationStatus, { label: string; color: 'warning' | 'success' | 'error' | 'default' }> = {
  pending: { label: 'En attente', color: 'warning' },
  approved: { label: 'Validé', color: 'success' },
  rejected: { label: 'Refusé', color: 'error' },
  suspended: { label: 'Suspendu', color: 'default' },
};

const fmt = (t?: { toDate?: () => Date } | null) => (t?.toDate ? t.toDate().toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

function ApplicationCard({ a, onReject }: { a: MentorApplication; onReject: (a: MentorApplication) => void }) {
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  const preuveIsUrl = /^https?:\/\//i.test(a.preuve);
  return (
    <Card sx={{ p: 2.5 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h6">{a.nom}</Typography>
          <Typography variant="body2" color="text.secondary">
            {a.metier}
            {a.employeur ? ` · ${a.employeur}` : ''} · {a.ville} · {a.domaine}
          </Typography>
        </Box>
        <Chip label={STATUS[a.status].label} color={STATUS[a.status].color} size="small" />
      </Stack>
      <Typography variant="body2" sx={{ mt: 1.5, whiteSpace: 'pre-wrap' }}>
        {a.parcours}
      </Typography>
      <Box sx={{ mt: 1.5, display: 'grid', gap: 0.5, fontSize: 14 }}>
        <span>
          <strong>E-mail :</strong> {a.email} · <strong>Tél. :</strong> {a.telephone || '—'}
        </span>
        <span>
          <strong>Preuve :</strong>{' '}
          {preuveIsUrl ? (
            <Link href={a.preuve} target="_blank" rel="noopener noreferrer">
              {a.preuve}
            </Link>
          ) : (
            a.preuve || '—'
          )}
        </span>
        <span>
          <strong>Disponibilités :</strong> {a.disponibilites || '—'}
        </span>
        <span>
          <strong>Filières :</strong> {a.filieres.map((f) => FILIERES_BY_ID[f]?.nom ?? f).join(', ') || '—'}
        </span>
        <span>
          <strong>Sujets :</strong> {a.sujets.join(', ') || '—'}
        </span>
        <span style={{ opacity: 0.7 }}>
          Reçue le {fmt(a.createdAt)} · modifiée le {fmt(a.updatedAt)}
          {a.motif ? ` · motif : ${a.motif}` : ''}
        </span>
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
        {(a.status === 'pending' || a.status === 'rejected') && (
          <Button variant="contained" disabled={busy} onClick={() => run(() => approveApplication(a))}>
            Valider et publier
          </Button>
        )}
        {a.status === 'pending' && (
          <Button color="error" variant="outlined" disabled={busy} onClick={() => onReject(a)}>
            Refuser
          </Button>
        )}
        {a.status === 'approved' && (
          <Button color="warning" variant="outlined" disabled={busy} onClick={() => run(() => setMentorSuspended(a.uid, true))}>
            Suspendre
          </Button>
        )}
        {a.status === 'suspended' && (
          <Button variant="outlined" disabled={busy} onClick={() => run(() => setMentorSuspended(a.uid, false))}>
            Réactiver
          </Button>
        )}
      </Stack>
    </Card>
  );
}

export default function Admin() {
  const { user, loading, isAdmin } = useAuth();
  const [tab, setTab] = useState(0);
  const [apps, setApps] = useState<MentorApplication[]>([]);
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('pending');
  const [rejecting, setRejecting] = useState<MentorApplication | null>(null);
  const [motif, setMotif] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    const unsubs = [
      watchApplications(setApps, () => setError('Accès refusé par les règles Firestore : vérifie que ton e-mail est bien vérifié.')),
      watchAllMentors(setMentors),
      watchReports(setReports),
      watchFeedback(setFeedback),
    ];
    return () => unsubs.forEach((u) => u());
  }, [isAdmin]);

  const shown = useMemo(() => (filter === 'all' ? apps : apps.filter((a) => a.status === filter)), [apps, filter]);
  const pending = apps.filter((a) => a.status === 'pending').length;
  const newReports = reports.filter((r) => r.status === 'new').length;
  const newFeedback = feedback.filter((f) => f.status === 'new').length;

  if (loading) return <PageLoader />;
  if (!user)
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <AuthPanel title="Espace administrateur" subtitle="Connecte-toi avec le compte administrateur." />
      </Container>
    );
  if (!isAdmin)
    return (
      <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Accès réservé
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Ce compte ({user.email}) n'a pas accès à l'administration.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Retour à l'accueil
        </Button>
      </Container>
    );

  return (
    <Container maxWidth="lg">
      <PageHeader title="Administration" subtitle={`${mentors.filter((m) => m.active).length} mentor(s) actif(s) · connecté en tant que ${user.email}`} />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label={<Badge color="warning" badgeContent={pending}>Candidatures&nbsp;&nbsp;</Badge>} />
        <Tab label={<Badge color="error" badgeContent={newReports}>Signalements&nbsp;&nbsp;</Badge>} />
        <Tab label={<Badge color="primary" badgeContent={newFeedback}>Avis & erreurs&nbsp;&nbsp;</Badge>} />
      </Tabs>

      {tab === 0 && (
        <>
          <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} sx={{ mb: 2, flexWrap: 'wrap' }}>
            <ToggleButton value="pending">En attente ({pending})</ToggleButton>
            <ToggleButton value="approved">Validés</ToggleButton>
            <ToggleButton value="rejected">Refusés</ToggleButton>
            <ToggleButton value="suspended">Suspendus</ToggleButton>
            <ToggleButton value="all">Toutes ({apps.length})</ToggleButton>
          </ToggleButtonGroup>
          <Alert severity="info" sx={{ mb: 2 }}>
            Avant de valider : vérifie la preuve (LinkedIn, employeur…), appelle ou fais une visio avec la personne, et assure-toi qu'elle a compris la charte.
          </Alert>
          <Stack spacing={2}>
            {shown.map((a) => (
              <ApplicationCard key={a.uid} a={a} onReject={(x) => { setRejecting(x); setMotif(''); }} />
            ))}
            {!shown.length && <Typography color="text.secondary">Aucune candidature ici.</Typography>}
          </Stack>
        </>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          {reports.map((r) => (
            <Card key={r.id} sx={{ p: 2.5, opacity: r.status === 'done' ? 0.6 : 1 }}>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{r.reason}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                {fmt(r.createdAt)} · conversation {r.threadId}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                <Button size="small" component={RouterLink} to={`/messages/${r.threadId}`}>
                  Lire la conversation
                </Button>
                {r.status === 'new' && (
                  <Button size="small" onClick={() => markDone('reports', r.id)}>
                    Marquer comme traité
                  </Button>
                )}
              </Stack>
            </Card>
          ))}
          {!reports.length && <Typography color="text.secondary">Aucun signalement.</Typography>}
        </Stack>
      )}

      {tab === 2 && (
        <Stack spacing={2}>
          {feedback.map((f) => (
            <Card key={f.id} sx={{ p: 2.5, opacity: f.status === 'done' ? 0.6 : 1 }}>
              <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                <Chip size="small" label={f.type} color={f.type === 'erreur' ? 'warning' : f.type === 'contact' ? 'secondary' : 'default'} />
                <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                  {fmt(f.createdAt)} · {f.page}
                </Typography>
              </Stack>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{f.message}</Typography>
              {f.contact && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Contact :</strong> {f.contact}
                </Typography>
              )}
              {f.status === 'new' && (
                <Button size="small" sx={{ mt: 1 }} onClick={() => markDone('feedback', f.id)}>
                  Marquer comme traité
                </Button>
              )}
            </Card>
          ))}
          {!feedback.length && <Typography color="text.secondary">Aucun message.</Typography>}
        </Stack>
      )}

      <Dialog open={Boolean(rejecting)} onClose={() => setRejecting(null)} fullWidth maxWidth="sm">
        <DialogTitle>Refuser la candidature de {rejecting?.nom}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={2}
            sx={{ mt: 1 }}
            label="Motif (visible par le candidat)"
            placeholder="Ex. impossible de vérifier ton parcours : ajoute un lien LinkedIn."
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 300 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejecting(null)}>Annuler</Button>
          <Button
            color="error"
            variant="contained"
            onClick={async () => {
              if (rejecting) await rejectApplication(rejecting.uid, motif.trim());
              setRejecting(null);
            }}
          >
            Refuser
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
