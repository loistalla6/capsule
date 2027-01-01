import type { Timestamp } from 'firebase/firestore';
import type { Domaine } from '../data/types';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface MentorApplication {
  uid: string;
  email: string;
  nom: string;
  telephone: string;
  metier: string;
  employeur: string;
  domaine: Domaine;
  filieres: string[];
  ville: string;
  parcours: string;
  sujets: string[];
  preuve: string;
  disponibilites: string;
  charte: true;
  status: ApplicationStatus;
  motif?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Profil public d'un mentor validé (aucune donnée de contact). */
export interface MentorProfile {
  uid: string;
  nom: string;
  metier: string;
  domaine: Domaine;
  ville: string;
  parcours: string;
  sujets: string[];
  filieres: string[];
  active: boolean;
  validatedAt: Timestamp;
}

export interface Thread {
  id: string;
  studentUid: string;
  studentName: string;
  mentorUid: string;
  mentorName: string;
  subject: string;
  participants: string[];
  createdAt: Timestamp;
  lastMessageAt: Timestamp;
  lastMessage: string;
  lastAuthorUid: string;
}

export interface Message {
  id: string;
  authorUid: string;
  text: string;
  createdAt: Timestamp | null;
}

export type FeedbackType = 'erreur' | 'avis' | 'contact';

export interface Feedback {
  id: string;
  type: FeedbackType;
  message: string;
  page: string;
  contact: string;
  uid: string | null;
  status: 'new' | 'done';
  createdAt: Timestamp;
}

export interface Report {
  id: string;
  reporterUid: string;
  threadId: string;
  messageId: string;
  reason: string;
  status: 'new' | 'done';
  createdAt: Timestamp;
}
