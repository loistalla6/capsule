import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SendRounded from '@mui/icons-material/SendRounded';
import FlagRounded from '@mui/icons-material/FlagRounded';
import { useAuth } from '../firebase/useAuth';
import { reportMessage, sendMessage, watchMessages, watchThread } from '../firebase/services';
import type { Message, Thread as ThreadT } from '../firebase/types';
import AuthPanel from '../components/AuthPanel';
import PageLoader from '../components/PageLoader';

const CONTACT_PATTERN = /(\+?237)?[\s.-]?6(\s?\d){8}|@[a-z0-9_.]{3,}|whatsapp|facebook\.com|instagram/i;

export default function Thread() {
  const { id = '' } = useParams();
  const { user, loading, isAdmin } = useAuth();
  const [thread, setThread] = useState<ThreadT | null | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState<Message | null>(null);
  const [reason, setReason] = useState('');
  const [reported, setReported] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const u1 = watchThread(id, setThread, () => setThread(null));
    const u2 = watchMessages(id, setMessages, () => undefined);
    return () => {
      u1();
      u2();
    };
  }, [id, user]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (loading) return <PageLoader />;
  if (!user)
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <AuthPanel title="Connecte-toi pour lire cette conversation" />
      </Container>
    );
  if (thread === undefined) return <PageLoader />;
  if (thread === null)
    return (
      <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Conversation introuvable
        </Typography>
        <Button component={RouterLink} to="/messages" variant="contained">
          Mes messages
        </Button>
      </Container>
    );

  const participant = thread.participants.includes(user.uid);
  const iAmMentor = thread.mentorUid === user.uid;
  const nameOf = (uid: string) => (uid === thread.mentorUid ? thread.mentorName : thread.studentName);
  const warnContact = CONTACT_PATTERN.test(text);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    setBusy(true);
    setError('');
    try {
      await sendMessage(id, clean);
      setText('');
    } catch {
      setError("Message non envoyé. Vérifie ta connexion (ou ton profil de mentor a peut-être été suspendu).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Breadcrumbs sx={{ mt: 3, mb: 1 }}>
        <Link component={RouterLink} to={isAdmin && !participant ? '/admin' : '/messages'} underline="hover" color="inherit">
          {isAdmin && !participant ? 'Administration' : 'Mes messages'}
        </Link>
        <Typography color="text.primary">{thread.subject}</Typography>
      </Breadcrumbs>
      <Typography variant="h5" component="h1">
        {thread.subject}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {iAmMentor ? `Avec ${thread.studentName} (élève)` : `Avec ${thread.mentorName} (mentor)`}
        {isAdmin && !participant ? ' · lecture administrateur' : ''}
      </Typography>

      <Card sx={{ p: 2, minHeight: 300, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {messages.map((m) => {
          const mine = m.authorUid === user.uid;
          return (
            <Box key={m.id} sx={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  borderRadius: 3,
                  bgcolor: mine ? 'primary.main' : 'action.hover',
                  color: mine ? 'primary.contrastText' : 'text.primary',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {m.text}
              </Box>
              <Stack direction="row" spacing={0.5} sx={{ justifyContent: mine ? 'flex-end' : 'flex-start', alignItems: 'center', mt: 0.25 }}>
                <Typography variant="caption" color="text.secondary">
                  {mine ? 'Toi' : nameOf(m.authorUid)} · {m.createdAt ? m.createdAt.toDate().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'envoi…'}
                </Typography>
                {!mine && participant && (
                  <Tooltip title="Signaler ce message">
                    <IconButton size="small" onClick={() => { setReporting(m); setReason(''); }} aria-label="Signaler ce message">
                      <FlagRounded sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </Box>
          );
        })}
        <div ref={bottom} />
      </Card>

      {participant ? (
        <Box component="form" onSubmit={send} sx={{ mt: 2 }}>
          {warnContact && (
            <Alert severity="warning" sx={{ mb: 1 }}>
              Pour ta sécurité, n'échange pas de numéro de téléphone ni de réseaux sociaux : reste sur CAPSULE.
            </Alert>
          )}
          {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
          <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-end' }}>
            <TextField
              fullWidth
              multiline
              maxRows={6}
              placeholder="Écris ton message…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 2000 } }}
            />
            <IconButton type="submit" color="primary" disabled={busy || !text.trim()} aria-label="Envoyer" sx={{ mb: 0.5 }}>
              <SendRounded />
            </IconButton>
          </Stack>
        </Box>
      ) : null}

      <Dialog open={Boolean(reporting)} onClose={() => setReporting(null)} fullWidth maxWidth="sm">
        <DialogTitle>Signaler ce message</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            L'équipe CAPSULE lira la conversation et pourra suspendre le compte concerné.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label="Que s'est-il passé ?"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReporting(null)}>Annuler</Button>
          <Button
            color="error"
            variant="contained"
            disabled={reason.trim().length < 3}
            onClick={async () => {
              if (reporting) await reportMessage(id, reporting.id, reason);
              setReporting(null);
              setReported(true);
            }}
          >
            Signaler
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={reported} autoHideDuration={3500} onClose={() => setReported(false)} message="Merci, le signalement a été transmis." />
    </Container>
  );
}
