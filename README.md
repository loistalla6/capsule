# CAPSULE – Orientation scolaire

Application web progressive (PWA) qui aide les lycéens camerounais à choisir leur voie après le bac.

**En ligne :** https://capsule-eae59.web.app (l'ancienne adresse GitHub Pages redirige ici)

## Fonctionnalités

- **Test d'orientation** : 36 questions (modèle RIASEC de Holland), progression sauvegardée, raccourcis clavier.
- **Résultats** : code d'intérêts, graphique radar, filières classées par compatibilité (profil, série, matières préférées), export **PDF** et partage.
- **47 fiches filières**, dont 12 métiers techniques accessibles avec ou sans bac (mécanique, électricité, froid, soudure, bois, bâtiment, hôtellerie…) : contenu, durée, séries conseillées, matières clés, débouchés, écoles.
- **90 établissements** (universités, grandes écoles, instituts privés autorisés par le MINESUP, centres MINEFOP) : recherche par nom, ville, statut et mode d'admission, conditions vérifiées et sites officiels.
- **Guide des concours** : calendrier, démarches, FAQ et sources.
- **Mentorat réel** : candidature « Devenir mentor », validation manuelle par l'admin, profils publics vérifiés,
  messagerie élève ↔ mentor en temps réel (sans échange de coordonnées), signalement des messages.
- **Espace admin** (`/admin`) : candidatures (valider / refuser avec motif / suspendre), signalements, avis et erreurs signalées.
- **Avis, erreurs et contact** : formulaires enregistrés dans Firestore.
- **Pages légales** : charte du mentorat, politique de confidentialité, mentions légales ; statistiques uniquement avec consentement.
- **Profil** : classe, série, matières, historique des tests, favoris, thème clair/sombre.
- **PWA** : installable, fonctionne hors connexion, mise à jour proposée à l'utilisateur.
- Sans compte pour le test, les fiches et le profil (données dans le navigateur) ; compte Google ou e-mail pour le mentorat.

## Stack

React 19 · TypeScript · Vite · MUI · React Router · Zustand · Firebase (Auth, Firestore, Hosting, Analytics) · vite-plugin-pwa · jsPDF · Vitest

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests unitaires
npm run test:rules # tests des règles Firestore (émulateur, nécessite Java 21+)
npm run build      # build de production dans dist/
npm run preview    # sert le build
```

## Structure

```
src/
  data/        questions, filières, écoles, mentors (contenu modifiable)
  lib/         moteur de recommandation RIASEC, export PDF, utilitaires
  store/       état global persistant (Zustand)
  components/  mise en page, cartes, radar, invite de mise à jour
  firebase/    init, authentification, services Firestore, types
  pages/       Accueil, Test, Résultats, Filières, Écoles, Guide, Mentors, Messages, Admin, pages légales…
firestore.rules  règles de sécurité (tout est refusé par défaut)
tests/           tests des règles Firestore
```

Pour ajouter une filière ou une école, il suffit de compléter `src/data/filieres.ts` ou `src/data/ecoles.ts`
(les tests vérifient que chaque filière pointe vers des écoles existantes).

## Déploiement

**Firebase Hosting** (principal) :

```bash
npm run deploy:firebase
```

**Redirection GitHub Pages** (l'ancienne adresse renvoie vers Firebase) :

```bash
npm run deploy
```

## Données Firestore

| Collection | Contenu | Accès |
|---|---|---|
| `mentorApplications/{uid}` | candidature complète (dont téléphone, preuve) | le candidat et l'admin |
| `mentors/{uid}` | profil public d'un mentor validé | public si `active`, écrit par l'admin |
| `threads/{id}` + `messages` | conversations élève ↔ mentor | les 2 participants et l'admin |
| `reports` | signalements de messages | création : connecté · lecture : admin |
| `feedback` | avis, erreurs signalées, contact | création : tous · lecture : admin |

L'admin est défini par son e-mail (vérifié) dans `firestore.rules` **et** `src/config.ts` : modifier les deux pour ajouter quelqu'un.

> Les informations sur les filières et les établissements sont indicatives : les conditions d'admission
> et les dates de concours changent chaque année.
