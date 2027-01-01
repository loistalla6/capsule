import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from './app';

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, provider);
  } catch (e) {
    // Fenêtre bloquée (navigateur intégré, mode appli installée…) : on bascule sur une redirection.
    if ((e as { code?: string })?.code === 'auth/popup-blocked') return signInWithRedirect(auth, provider);
    throw e;
  }
}
export const loginWithEmail = (email: string, password: string) => signInWithEmailAndPassword(auth, email, password);
export async function registerWithEmail(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await sendEmailVerification(cred.user).catch(() => undefined);
  return cred;
}
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);

export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
    'auth/wrong-password': 'E-mail ou mot de passe incorrect.',
    'auth/user-not-found': 'Aucun compte avec cet e-mail.',
    'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail. Connecte-toi.',
    'auth/weak-password': 'Mot de passe trop faible (6 caractères minimum).',
    'auth/invalid-email': 'Adresse e-mail invalide.',
    'auth/popup-closed-by-user': "La fenêtre Google s'est fermée avant la fin. Réessaie, ou connecte-toi avec ton e-mail.",
    'auth/cancelled-popup-request': 'Une connexion est déjà en cours.',
    'auth/popup-blocked': 'Le navigateur a bloqué la fenêtre de connexion. Autorise les pop-ups.',
    'auth/network-request-failed': 'Pas de connexion internet.',
    'auth/operation-not-allowed': "Cette méthode de connexion n'est pas encore activée.",
    'auth/unauthorized-domain': "Ce site n'est pas autorisé pour la connexion. Utilise capsule-eae59.web.app.",
    'auth/too-many-requests': 'Trop de tentatives. Réessaie dans quelques minutes.',
  };
  return map[code] ?? 'Une erreur est survenue. Réessaie.';
}

