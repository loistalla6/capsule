import { Button, Snackbar } from '@mui/material';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** Propose de recharger quand une nouvelle version de l'app est disponible. */
export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <>
      <Snackbar
        open={needRefresh}
        message="Une nouvelle version de CAPSULE est disponible."
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        action={
          <>
            <Button color="primary" size="small" onClick={() => updateServiceWorker(true)}>
              Mettre à jour
            </Button>
            <Button color="inherit" size="small" onClick={() => setNeedRefresh(false)}>
              Plus tard
            </Button>
          </>
        }
      />
      <Snackbar
        open={offlineReady}
        autoHideDuration={4000}
        onClose={() => setOfflineReady(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        message="CAPSULE fonctionne maintenant hors connexion."
      />
    </>
  );
}
