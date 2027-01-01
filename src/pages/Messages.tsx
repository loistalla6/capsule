import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Avatar, Button, Card, Container, List, ListItemAvatar, ListItemButton, ListItemText, Typography } from '@mui/material';
import { useAuth } from '../firebase/useAuth';
import { watchMyThreads } from '../firebase/services';
import { logout } from '../firebase/auth';
import type { Thread } from '../firebase/types';
import AuthPanel from '../components/AuthPanel';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';

export default function Messages() {
  const { user, loading } = useAuth();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) return;
    return watchMyThreads(user.uid, setThreads, () => setError(true));
  }, [user]);

  if (loading) return <PageLoader />;
  if (!user)
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <AuthPanel title="Mes messages" subtitle="Connecte-toi pour retrouver tes échanges avec les mentors." />
      </Container>
    );

  return (
    <Container maxWidth="md">
      <PageHeader
        title="Mes messages"
        subtitle={`Connecté en tant que ${user.email}`}
        action={
          <Button color="inherit" onClick={logout}>
            Se déconnecter
          </Button>
        }
      />
      {error && <Alert severity="error">Impossible de charger tes conversations.</Alert>}
      {threads === null && !error ? (
        <PageLoader />
      ) : threads && threads.length ? (
        <Card>
          <List disablePadding>
            {threads.map((t) => {
              const iAmMentor = t.mentorUid === user.uid;
              const other = iAmMentor ? t.studentName : t.mentorName;
              const unread = t.lastAuthorUid !== user.uid;
              return (
                <ListItemButton key={t.id} component={RouterLink} to={`/messages/${t.id}`} divider>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: iAmMentor ? 'secondary.main' : 'primary.main' }}>{other[0]}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${t.subject} · ${other}${iAmMentor ? ' (élève)' : ''}`}
                    secondary={`${unread ? '● ' : ''}${t.lastMessage}`}
                    slotProps={{ primary: { sx: { fontWeight: unread ? 700 : 500 } }, secondary: { noWrap: true } }}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Card>
      ) : (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Aucune conversation pour l'instant.
          </Typography>
          <Button component={RouterLink} to="/mentors" variant="contained">
            Trouver un mentor
          </Button>
        </Card>
      )}
    </Container>
  );
}
