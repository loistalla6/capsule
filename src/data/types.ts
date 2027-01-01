export type Dimension = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export const DIMENSIONS: Dimension[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export type Scores = Record<Dimension, number>;

export type Serie = 'A' | 'C' | 'D' | 'E' | 'TI' | 'F' | 'G' | 'GCE Arts' | 'GCE Science' | 'Sans bac';
export const SERIES: { id: Serie; label: string }[] = [
  { id: 'A', label: 'A – Lettres / Philo' },
  { id: 'C', label: 'C – Maths & Sciences physiques' },
  { id: 'D', label: 'D – Maths & SVT' },
  { id: 'E', label: 'E – Maths & Techniques' },
  { id: 'TI', label: 'TI – Technologies de l’information' },
  { id: 'F', label: 'F – Enseignement technique industriel' },
  { id: 'G', label: 'G – Enseignement technique tertiaire' },
  { id: 'GCE Arts', label: 'GCE A-Level – Arts' },
  { id: 'GCE Science', label: 'GCE A-Level – Science' },
  { id: 'Sans bac', label: 'Pas de bac (BEPC, CAP, probatoire, O-Level)' },
];

export type Matiere =
  | 'Mathématiques'
  | 'Physique-Chimie'
  | 'SVT'
  | 'Informatique'
  | 'Français'
  | 'Anglais'
  | 'Philosophie'
  | 'Histoire-Géographie'
  | 'Économie'
  | 'Arts'
  | 'Sport';
export const MATIERES: Matiere[] = [
  'Mathématiques',
  'Physique-Chimie',
  'SVT',
  'Informatique',
  'Français',
  'Anglais',
  'Philosophie',
  'Histoire-Géographie',
  'Économie',
  'Arts',
  'Sport',
];

export type Domaine =
  | 'Santé'
  | 'Ingénierie & Numérique'
  | 'Sciences & Agronomie'
  | 'Droit & Politique'
  | 'Économie & Gestion'
  | 'Lettres, Communication & Éducation'
  | 'Arts & Sport'
  | 'Défense & Sécurité'
  | 'Métiers techniques & artisanat';

export interface Question {
  id: string;
  dimension: Dimension;
  text: string;
}

export interface Filiere {
  id: string;
  nom: string;
  domaine: Domaine;
  /** Code RIASEC (2 ou 3 lettres), de la plus à la moins dominante. */
  code: string;
  resume: string;
  description: string;
  duree: string;
  series: Serie[];
  matieres: Matiere[];
  competences: string[];
  debouches: string[];
  ecoles: string[];
  /** Niveaux de formation possibles, du plus court au plus long. */
  parcours?: string[];
}

export type AccesEcole = 'Concours' | 'Sur dossier' | 'Concours post-licence' | 'Se renseigner';

export type CategorieEcole = 'Université' | 'Grande école' | 'Institut privé agréé' | 'Formation professionnelle';

export interface Ecole {
  id: string;
  categorie?: CategorieEcole;
  sigle: string;
  nom: string;
  tutelle?: string;
  ville: string;
  pays?: string;
  statut: 'Public' | 'Privé' | 'Inter-États';
  acces: AccesEcole;
  description: string;
  /** Site officiel, uniquement s'il a été vérifié. */
  site?: string;
  /** Précision sur l'admission (conditions vérifiées, avec l'année de la source). */
  admission?: string;
}

export interface Mentor {
  id: string;
  nom: string;
  metier: string;
  domaine: Domaine;
  ville: string;
  parcours: string;
  sujets: string[];
  filieres: string[];
}
