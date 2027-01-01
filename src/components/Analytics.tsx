import { useEffect } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Button, Link, Paper, Stack, Typography } from '@mui/material';
import { useAppStore } from '../store/useAppStore';

type AnalyticsModule = typeof import('firebase/analytics');
let analytics: { mod: AnalyticsModule; instance: ReturnType<AnalyticsModule['getAnalytics']> } | null = null;

async function enable() {
  const mod = await import('firebase/analytics');
  if (!(await mod.isSupported())) return;
  const { app } = await import('../firebase/app');
  analytics ??= { mod, instance: mod.getAnalytics(app) };
  mod.setAnalyticsCollectionEnabled(analytics.instance, true);
}

/** Statistiques chargées uniquement après accord explicite, avec bandeau de consentement. */
export default function Analytics() {
  const consent = useAppStore((s) => s.analyticsConsent);
  const setConsent = useAppStore((s) => s.setAnalyticsConsent);
  const { pathname } = useLocation();

  useEffect(() => {
    if (consent === 'granted') enable().catch(() => undefined);
    else if (analytics) analytics.mod.setAnalyticsCollectionEnabled(analytics.instance, false);
  }, [consent]);

  useEffect(() => {
    if (consent === 'granted' && analytics) analytics.mod.logEvent(analytics.instance, 'page_view', { page_path: pathname });
  }, [pathname, consent]);

  if (consent !== 'unknown') return null;
  return (
    <Paper
      elevation={6}
      sx={{ position: 'fixed', zIndex: 20, left: 16, right: 16, bottom: { xs: 80, md: 16 }, maxWidth: 560, mx: 'auto', p: 2, borderRadius: 3 }}
      role="dialog"
      aria-label="Statistiques de visite"
    >
      <Typography variant="body2">
        Acceptes-tu des statistiques de visite anonymes pour nous aider à améliorer CAPSULE ?{' '}
        <Link component={RouterLink} to="/confidentialite">
          En savoir plus
        </Link>
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: 'flex-end' }}>
        <Button color="inherit" onClick={() => setConsent('denied')}>
          Refuser
        </Button>
        <Button variant="contained" onClick={() => setConsent('granted')}>
          Accepter
        </Button>
      </Stack>
    </Paper>
  );
}
