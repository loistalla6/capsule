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
  apiKey: 'AIzaSyBYunvxFMEPHuStLJZ5_7RiRIAuWsGQQ0o',
  authDomain: 'capsule-eae59.firebaseapp.com',
  projectId: 'capsule-eae59',
  storageBucket: 'capsule-eae59.firebasestorage.app',
  messagingSenderId: '512394568119',
  appId: '1:512394568119:web:70ddb20891bb32b57ec832',
  measurementId: 'G-N42KCMXRSY',
};
