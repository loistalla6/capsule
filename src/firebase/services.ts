import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth } from './app';
import { db } from './db';
import type { Feedback, FeedbackType, Message, MentorApplication, MentorProfile, Report, Thread } from './types';

const withId = <T,>(d: { id: string; data: () => unknown }) => ({ id: d.id, ...(d.data() as object) }) as T;
/** Tri du plus récent au plus ancien ; un horodatage pas encore confirmé par le serveur passe en tête. */
const millis = (t: unknown) => (t as { toMillis?: () => number } | null)?.toMillis?.() ?? Infinity;
const byDateDesc = <T,>(key: keyof T) => (a: T, b: T) => millis(b[key]) - millis(a[key]);

// ——— Candidatures mentor ———
export type ApplicationInput = Omit<MentorApplication, 'uid' | 'email' | 'status' | 'motif' | 'createdAt' | 'updatedAt'>;

export async function submitApplication(input: ApplicationInput) {
  const user = auth.currentUser;
  if (!user) throw new Error('not-signed-in');
  const ref = doc(db, 'mentorApplications', user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    await updateDoc(ref, { ...input, status: 'pending', motif: '', updatedAt: serverTimestamp() });
  } else {
    await setDoc(ref, {
      ...input,
      uid: user.uid,
      email: user.email ?? '',
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export const watchMyApplication = (uid: string, cb: (a: MentorApplication | null) => void): Unsubscribe =>
  onSnapshot(doc(db, 'mentorApplications', uid), (s) => cb(s.exists() ? (s.data() as MentorApplication) : null), () => cb(null));

export const watchApplications = (cb: (list: MentorApplication[]) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(
    collection(db, 'mentorApplications'),
    (s) => cb(s.docs.map((d) => d.data() as MentorApplication).sort(byDateDesc<MentorApplication>('createdAt'))),
    onError,
  );

/** Validation par l'admin : publie le profil public et met à jour la candidature en une seule écriture. */
export async function approveApplication(a: MentorApplication) {
  const batch = writeBatch(db);
  const profile: Omit<MentorProfile, 'validatedAt'> = {
    uid: a.uid,
    nom: a.nom,
    metier: a.metier,
    domaine: a.domaine,
    ville: a.ville,
    parcours: a.parcours,
    sujets: a.sujets,
    filieres: a.filieres,
    active: true,
  };
  batch.set(doc(db, 'mentors', a.uid), { ...profile, validatedAt: serverTimestamp() });
  batch.update(doc(db, 'mentorApplications', a.uid), { status: 'approved', motif: '', updatedAt: serverTimestamp() });
  await batch.commit();
}

export const rejectApplication = (uid: string, motif: string) =>
  updateDoc(doc(db, 'mentorApplications', uid), { status: 'rejected', motif, updatedAt: serverTimestamp() });

export async function setMentorSuspended(uid: string, suspended: boolean) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'mentors', uid), { active: !suspended });
  batch.update(doc(db, 'mentorApplications', uid), { status: suspended ? 'suspended' : 'approved', updatedAt: serverTimestamp() });
  await batch.commit();
}

// ——— Mentors publics ———
export const watchActiveMentors = (cb: (list: MentorProfile[]) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(
    query(collection(db, 'mentors'), where('active', '==', true)),
    (s) => cb(s.docs.map((d) => d.data() as MentorProfile).sort((a, b) => a.nom.localeCompare(b.nom))),
    onError,
  );

export const watchAllMentors = (cb: (list: MentorProfile[]) => void): Unsubscribe =>
  onSnapshot(collection(db, 'mentors'), (s) => cb(s.docs.map((d) => d.data() as MentorProfile)));

// ——— Messagerie ———
export async function startThread(mentor: MentorProfile, subject: string, firstMessage: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('not-signed-in');
  const text = firstMessage.trim();
  const ref = await addDoc(collection(db, 'threads'), {
    studentUid: user.uid,
    studentName: user.displayName || 'Élève',
    mentorUid: mentor.uid,
    mentorName: mentor.nom,
    subject: subject.trim(),
    participants: [user.uid, mentor.uid],
    createdAt: serverTimestamp(),
    lastMessageAt: serverTimestamp(),
    lastMessage: text.slice(0, 140),
    lastAuthorUid: user.uid,
  });
  await addDoc(collection(db, 'threads', ref.id, 'messages'), { authorUid: user.uid, text, createdAt: serverTimestamp() });
  return ref.id;
}

export const watchMyThreads = (uid: string, cb: (list: Thread[]) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(
    query(collection(db, 'threads'), where('participants', 'array-contains', uid)),
    (s) => cb(s.docs.map((d) => withId<Thread>(d)).sort(byDateDesc<Thread>('lastMessageAt'))),
    onError,
  );

export const watchThread = (id: string, cb: (t: Thread | null) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(doc(db, 'threads', id), (s) => cb(s.exists() ? withId<Thread>(s) : null), onError);

export const watchMessages = (threadId: string, cb: (list: Message[]) => void, onError?: (e: Error) => void): Unsubscribe =>
  onSnapshot(query(collection(db, 'threads', threadId, 'messages'), orderBy('createdAt', 'asc'), limit(500)), (s) =>
    cb(s.docs.map((d) => withId<Message>(d))), onError);

export async function sendMessage(threadId: string, text: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('not-signed-in');
  const clean = text.trim();
  const batch = writeBatch(db);
  batch.set(doc(collection(db, 'threads', threadId, 'messages')), { authorUid: user.uid, text: clean, createdAt: serverTimestamp() });
  batch.update(doc(db, 'threads', threadId), { lastMessageAt: serverTimestamp(), lastMessage: clean.slice(0, 140), lastAuthorUid: user.uid });
  await batch.commit();
}

// ——— Signalements & avis ———
export const reportMessage = (threadId: string, messageId: string, reason: string) =>
  addDoc(collection(db, 'reports'), {
    reporterUid: auth.currentUser?.uid,
    threadId,
    messageId,
    reason: reason.trim(),
    status: 'new',
    createdAt: serverTimestamp(),
  });

export const watchReports = (cb: (list: Report[]) => void): Unsubscribe =>
  onSnapshot(collection(db, 'reports'), (s) => cb(s.docs.map((d) => withId<Report>(d)).sort(byDateDesc<Report>('createdAt'))));

export const sendFeedback = (type: FeedbackType, message: string, page: string, contact: string) =>
  addDoc(collection(db, 'feedback'), {
    type,
    message: message.trim(),
    page,
    contact: contact.trim(),
    uid: auth.currentUser?.uid ?? null,
    status: 'new',
    createdAt: serverTimestamp(),
  });

export const watchFeedback = (cb: (list: Feedback[]) => void): Unsubscribe =>
  onSnapshot(collection(db, 'feedback'), (s) => cb(s.docs.map((d) => withId<Feedback>(d)).sort(byDateDesc<Feedback>('createdAt'))));

export const markDone = (col: 'reports' | 'feedback', id: string) => updateDoc(doc(db, col, id), { status: 'done' });
