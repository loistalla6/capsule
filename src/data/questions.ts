import type { Dimension, Question } from './types';

const raw: Record<Dimension, string[]> = {
  R: [
    'Réparer un appareil électrique ou un moteur en panne.',
    'Travailler dehors : sur un chantier, dans un champ ou en forêt.',
    'Fabriquer ou assembler quelque chose de mes mains.',
    'Utiliser des outils, des machines ou du matériel technique.',
    'Faire une activité physique ou sportive exigeante.',
    'Installer un réseau, un panneau solaire ou un circuit électrique.',
  ],
  I: [
    'Comprendre comment fonctionne le corps humain ou une maladie.',
    'Résoudre un problème de maths difficile pour le plaisir.',
    'Faire des expériences au laboratoire.',
    'Chercher la cause d’un phénomène et vérifier mes hypothèses.',
    'Lire des articles de science ou de technologie.',
    'Analyser des données pour en tirer des conclusions.',
  ],
  A: [
    'Dessiner, peindre ou créer des visuels.',
    'Écrire des textes, des poèmes ou des histoires.',
    'Jouer de la musique, chanter, danser ou faire du théâtre.',
    'Imaginer le design d’un objet, d’un vêtement ou d’un bâtiment.',
    'Réaliser des vidéos ou des photos.',
    'Trouver des idées originales que personne n’a eues.',
  ],
  S: [
    'Expliquer une leçon à un camarade qui a du mal.',
    'Écouter et conseiller quelqu’un qui a un problème.',
    'Prendre soin de personnes malades, âgées ou d’enfants.',
    'Participer à une association ou à une action solidaire.',
    'Travailler en équipe plutôt que seul.',
    'Aider à résoudre un conflit entre deux personnes.',
  ],
  E: [
    'Convaincre un groupe d’adopter mon idée.',
    'Lancer mon propre business ou un petit commerce.',
    'Diriger une équipe ou être délégué de classe.',
    'Négocier un prix ou un accord.',
    'Prendre la parole en public.',
    'Prendre des décisions rapides et assumer les risques.',
  ],
  C: [
    'Tenir un budget ou des comptes à jour.',
    'Classer et organiser des documents ou des fichiers.',
    'Suivre une procédure précise étape par étape.',
    'Vérifier un travail pour qu’il n’y ait aucune erreur.',
    'Remplir un tableau de données ou un tableur.',
    'Planifier mon emploi du temps à l’avance.',
  ],
};

/** Questions entrelacées (R, I, A, S, E, C, R, …) pour éviter les séries monotones. */
export const QUESTIONS: Question[] = Array.from({ length: 6 }, (_, i) =>
  (Object.keys(raw) as Dimension[]).map((d) => ({ id: `${d}${i + 1}`, dimension: d, text: raw[d][i] })),
).flat();

export const LIKERT = [
  { value: 1, label: 'Pas du tout' },
  { value: 2, label: 'Plutôt non' },
  { value: 3, label: 'Neutre' },
  { value: 4, label: 'Plutôt oui' },
  { value: 5, label: 'Tout à fait' },
] as const;

export const DIMENSION_INFO: Record<Dimension, { nom: string; court: string; description: string; color: string }> = {
  R: {
    nom: 'Réaliste',
    court: 'Concret',
    description: 'Tu aimes le concret, les machines, les outils et le travail de terrain.',
    color: '#f59e0b',
  },
  I: {
    nom: 'Investigateur',
    court: 'Curieux',
    description: 'Tu aimes comprendre, analyser, chercher et résoudre des problèmes complexes.',
    color: '#3b82f6',
  },
  A: {
    nom: 'Artistique',
    court: 'Créatif',
    description: 'Tu aimes créer, imaginer et t’exprimer par l’écriture, l’image ou la musique.',
    color: '#ec4899',
  },
  S: {
    nom: 'Social',
    court: 'Altruiste',
    description: 'Tu aimes aider, enseigner, soigner et travailler avec les autres.',
    color: '#10b981',
  },
  E: {
    nom: 'Entreprenant',
    court: 'Leader',
    description: 'Tu aimes convaincre, diriger, entreprendre et prendre des initiatives.',
    color: '#ef4444',
  },
  C: {
    nom: 'Conventionnel',
    court: 'Organisé',
    description: 'Tu aimes l’ordre, la précision, les chiffres et les méthodes claires.',
    color: '#8b5cf6',
  },
};
