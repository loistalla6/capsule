import { Snackbar } from '@mui/material';
import { useRegisterSW } from 'virtual:pwa-register/react';

const CHECK_EVERY_MS = 60 * 60 * 1000;

/** Enregistre le service worker, vérifie les mises à jour chaque heure et signale le mode hors connexion. */
export default function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => registration.update().catch(() => undefined), CHECK_EVERY_MS);
    },
  });

  return (
    <Snackbar
      open={offlineReady}
      autoHideDuration={4000}
      onClose={() => setOfflineReady(false)}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      message="CAPSULE fonctionne maintenant hors connexion."
    />
  );
}
