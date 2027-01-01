# CAPSULE – Orientation scolaire

Application web progressive (PWA) qui aide les lycéens camerounais à choisir leur voie après le bac.

**En ligne :** https://capsule-eae59.web.app (Firebase) · miroir : https://loistalla6.github.io/capsule/

## Fonctionnalités

- **Test d'orientation** : 36 questions (modèle RIASEC de Holland), progression sauvegardée, raccourcis clavier.
- **Résultats** : code d'intérêts, graphique radar, filières classées par compatibilité (profil, série, matières préférées), export **PDF** et partage.
- **35 fiches filières** : contenu, durée, séries conseillées, matières clés, débouchés, écoles.
- **49 établissements** (grandes écoles, 11 universités d'État, privés) : recherche par nom, ville, statut et mode d'admission, conditions vérifiées et sites officiels.
- **Guide des concours** : calendrier, démarches, FAQ et sources.
- **Mentorat** (démo) : profils d'exemple et demandes enregistrées sur l'appareil.
- **Profil** : classe, série, matières, historique des tests, favoris, thème clair/sombre.
- **PWA** : installable, fonctionne hors connexion, mise à jour proposée à l'utilisateur.
- Aucune inscription : toutes les données restent dans le navigateur (localStorage).

## Stack

React 19 · TypeScript · Vite · MUI · React Router · Zustand · vite-plugin-pwa · jsPDF · Vitest

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests unitaires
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
  pages/       Accueil, Test, Résultats, Filières, Écoles, Guide, Mentors, Profil
```

Pour ajouter une filière ou une école, il suffit de compléter `src/data/filieres.ts` ou `src/data/ecoles.ts`
(les tests vérifient que chaque filière pointe vers des écoles existantes).

## Déploiement

**Firebase Hosting** (principal) :

```bash
npm run deploy:firebase
```

**GitHub Pages** :

```bash
npm run deploy     # build avec le bon chemin (/capsule/) puis publication sur la branche gh-pages
```

GitHub Pages sert la branche `gh-pages`. Pour automatiser (tests + déploiement à chaque push),
copier `ci/github-pages-workflow.yml` dans `.github/workflows/`, passer la source Pages sur
« GitHub Actions », et pousser avec un jeton qui possède le droit `workflow`.

> Les informations sur les filières et les établissements sont indicatives : les conditions d'admission
> et les dates de concours changent chaque année.
