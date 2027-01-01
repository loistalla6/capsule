import { useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, Divider, Link, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import { authErrorMessage, loginWithEmail, loginWithGoogle, registerWithEmail, resetPassword } from '../firebase/auth';

/** Connexion / inscription (Google ou e-mail). */
export default function AuthPanel({ title, subtitle }: { title: string; subtitle?: string }) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>) => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (tab === 'login') run(() => loginWithEmail(email.trim(), password));
    else run(() => registerWithEmail(name.trim(), email.trim(), password));
  };

  return (
    <Card sx={{ p: { xs: 3, md: 4 }, maxWidth: 460, mx: 'auto' }}>
      <Typography variant="h5" component="h2" gutterBottom>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {subtitle}
        </Typography>
      )}
      <Button fullWidth variant="outlined" size="large" startIcon={<GoogleIcon />} disabled={busy} onClick={() => run(loginWithGoogle)}>
        Continuer avec Google
      </Button>
      <Divider sx={{ my: 2.5 }}>ou</Divider>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth" sx={{ mb: 2 }}>
        <Tab value="login" label="J'ai un compte" />
        <Tab value="register" label="Créer un compte" />
      </Tabs>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {tab === 'register' && (
            <TextField label="Prénom et nom" value={name} onChange={(e) => setName(e.target.value)} required slotProps={{ htmlInput: { maxLength: 80 } }} />
          )}
          <TextField label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <TextField
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
            helperText={tab === 'register' ? '6 caractères minimum' : ' '}
          />
          {error && <Alert severity="error">{error}</Alert>}
          {info && <Alert severity="success">{info}</Alert>}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {tab === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </Button>
          {tab === 'login' && (
            <Button
              size="small"
              color="inherit"
              disabled={busy}
              onClick={() => {
                if (!email.trim()) return setError('Saisis ton e-mail pour recevoir le lien.');
                run(async () => {
                  await resetPassword(email.trim());
                  setInfo('Si un compte existe, un e-mail de réinitialisation a été envoyé.');
                });
              }}
            >
              Mot de passe oublié ?
            </Button>
          )}
        </Stack>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        En continuant, tu acceptes la{' '}
        <Link component={RouterLink} to="/confidentialite">
          politique de confidentialité
        </Link>{' '}
        et la{' '}
        <Link component={RouterLink} to="/charte">
          charte du mentorat
        </Link>
        .
      </Typography>
    </Card>
  );
}
