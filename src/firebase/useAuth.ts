import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { SITE } from '../config';

interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

let current: AuthState = { user: null, loading: true, isAdmin: false };
const listeners = new Set<(s: AuthState) => void>();
let started = false;

/** Firebase Auth n'est chargé qu'après l'affichage initial, pour garder l'app légère en 3G. */
function start() {
  if (started) return;
  started = true;
  Promise.all([import('./app'), import('firebase/auth')])
    .then(([{ auth }, { onAuthStateChanged }]) => {
      onAuthStateChanged(auth, (user) => {
        current = {
          user,
          loading: false,
          isAdmin: Boolean(user?.emailVerified && user.email && SITE.admins.includes(user.email)),
        };
        listeners.forEach((l) => l(current));
      });
    })
    .catch(() => {
      // Hors ligne au premier chargement : l'app reste utilisable sans compte.
      current = { user: null, loading: false, isAdmin: false };
      listeners.forEach((l) => l(current));
      started = false;
    });
}

/** État de connexion partagé par toute l'app. */
export function useAuth(): AuthState {
  const [state, setState] = useState(current);
  useEffect(() => {
    listeners.add(setState);
    setState(current);
    start();
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
}
