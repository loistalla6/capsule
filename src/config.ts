/** Configuration générale du site (à adapter si besoin). */
export const SITE = {
  nom: 'CAPSULE',
  url: 'https://capsule-eae59.web.app',
  editeur: 'Herman Kenfack',
  hebergeur: 'Google Firebase Hosting – Google Ireland Ltd, Gordon House, Barrow Street, Dublin 4, Irlande',
  /** Comptes autorisés à ouvrir l'espace admin (doit correspondre à firestore.rules). */
  admins: ['loistalla6@gmail.com'],
  miseAJour: 'janvier 2027',
};

/** Clés web Firebase : publiques par conception, la sécurité repose sur les règles Firestore. */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDpy2eOB-fSqoRvBOcFpFL9tY9mbNkq2Zo',
  // Même domaine que le site : évite le blocage des cookies tiers par Chrome/Safari pendant la connexion Google.
  authDomain: 'capsule-eae59.web.app',
  projectId: 'capsule-eae59',
  storageBucket: 'capsule-eae59.firebasestorage.app',
  messagingSenderId: '512394568119',
  appId: '1:512394568119:web:f6955806fcd0f8a77ec832',
  measurementId: 'G-4X7JTZQLC0',
};
