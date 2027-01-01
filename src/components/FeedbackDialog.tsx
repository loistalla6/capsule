import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Snackbar, TextField } from '@mui/material';
import { sendFeedback } from '../firebase/services';
import type { FeedbackType } from '../firebase/types';

const LABELS: Record<FeedbackType, string> = {
  erreur: 'Signaler une erreur',
  avis: 'Donner mon avis',
  contact: 'Contacter CAPSULE',
};

interface Props {
  open: boolean;
  onClose: () => void;
  type?: FeedbackType;
  context?: string;
}

export default function FeedbackDialog({ open, onClose, type: initialType = 'avis', context }: Props) {
  const { pathname } = useLocation();
  const [type, setType] = useState<FeedbackType>(initialType);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) setType(initialType);
  }, [open, initialType]);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await sendFeedback(type, message, (context ? `${context} · ` : '') + pathname, contact);
      setMessage('');
      setContact('');
      setSent(true);
      onClose();
    } catch {
      setError("L'envoi a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>{LABELS[type]}</DialogTitle>
        <DialogContent>
          <TextField select fullWidth label="Type" value={type} onChange={(e) => setType(e.target.value as FeedbackType)} sx={{ mt: 1, mb: 2 }}>
            {(Object.keys(LABELS) as FeedbackType[]).map((t) => (
              <MenuItem key={t} value={t}>
                {LABELS[t]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            autoFocus
            multiline
            minRows={4}
            fullWidth
            label="Ton message"
            placeholder={type === 'erreur' ? 'Quelle information est fausse ou dépassée ? Si possible, indique la bonne et ta source.' : ''}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 2000 } }}
            helperText={message.trim().length < 5 ? '5 caractères minimum' : ' '}
          />
          <TextField
            fullWidth
            label="E-mail ou téléphone (facultatif, pour te répondre)"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 200 } }}
            sx={{ mt: 1 }}
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button variant="contained" onClick={submit} disabled={busy || message.trim().length < 5}>
            Envoyer
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={sent} autoHideDuration={3500} onClose={() => setSent(false)} message="Merci ! Ton message a bien été envoyé." />
    </>
  );
}
