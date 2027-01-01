import type { Mentor } from './types';

/**
 * Profils d'exemple (fictifs) utilisés pour présenter la fonctionnalité de mentorat.
 * À remplacer par de vrais mentors vérifiés lorsqu'un back-end sera branché.
 */
export const MENTORS: Mentor[] = [
  {
    id: 'm1',
    nom: 'Aïcha N.',
    metier: 'Médecin généraliste',
    domaine: 'Santé',
    ville: 'Yaoundé',
    parcours: 'Bac D, concours de médecine, 7 ans d’études puis internat en hôpital de district.',
    sujets: ['Préparer le concours', 'Vie d’étudiant en médecine', 'Stages'],
    filieres: ['medecine', 'soins-infirmiers', 'pharmacie'],
  },
  {
    id: 'm2',
    nom: 'Junior T.',
    metier: 'Développeur mobile',
    domaine: 'Ingénierie & Numérique',
    ville: 'Douala',
    parcours: 'Bac C, DUT en génie informatique puis licence pro. Travaille aujourd’hui en remote pour une start-up.',
    sujets: ['Apprendre à coder', 'Freelance', 'Premiers projets'],
    filieres: ['genie-informatique', 'data-ia', 'telecoms'],
  },
  {
    id: 'm3',
    nom: 'Brice K.',
    metier: 'Ingénieur génie civil',
    domaine: 'Ingénierie & Numérique',
    ville: 'Yaoundé',
    parcours: 'Bac E, école d’ingénieurs sur concours, conducteur de travaux sur des chantiers routiers.',
    sujets: ['Concours des écoles d’ingénieurs', 'Métiers du BTP'],
    filieres: ['genie-civil', 'genie-electrique', 'architecture'],
  },
  {
    id: 'm4',
    nom: 'Nadège M.',
    metier: 'Avocate',
    domaine: 'Droit & Politique',
    ville: 'Douala',
    parcours: 'Bac A, licence et master en droit des affaires, stage puis inscription au barreau.',
    sujets: ['Réussir en fac de droit', 'Devenir avocat', 'Concours administratifs'],
    filieres: ['droit', 'administration', 'relations-internationales'],
  },
  {
    id: 'm5',
    nom: 'Samuel E.',
    metier: 'Ingénieur agronome',
    domaine: 'Sciences & Agronomie',
    ville: 'Dschang',
    parcours: 'Bac D, école d’agronomie, a créé une exploitation de maïs et de volaille.',
    sujets: ['Agriculture moderne', 'Entreprendre dans l’agro'],
    filieres: ['agronomie', 'agro-industrie', 'sciences-biologiques'],
  },
  {
    id: 'm6',
    nom: 'Clarisse F.',
    metier: 'Responsable marketing digital',
    domaine: 'Économie & Gestion',
    ville: 'Douala',
    parcours: 'Bac G, école de commerce, puis marketing dans une entreprise de télécoms.',
    sujets: ['Écoles de commerce', 'Métiers du marketing', 'Réseaux sociaux'],
    filieres: ['commerce-marketing', 'economie-gestion', 'journalisme'],
  },
];
