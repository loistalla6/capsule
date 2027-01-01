import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;
const ADMIN = { email: 'loistalla6@gmail.com', email_verified: true };

const application = (uid: string, email: string) => ({
  uid,
  email,
  nom: 'Aïcha N.',
  telephone: '690000000',
  metier: 'Médecin',
  employeur: 'Hôpital',
  domaine: 'Santé',
  filieres: ['medecine'],
  ville: 'Yaoundé',
  parcours: 'Bac D, puis 7 ans de médecine à Yaoundé.',
  sujets: ['Préparer un concours'],
  preuve: 'https://linkedin.com/in/x',
  disponibilites: 'Le week-end',
  charte: true,
  status: 'pending',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const mentorProfile = { uid: 'mentor', nom: 'Aïcha N.', metier: 'Médecin', domaine: 'Santé', ville: 'Yaoundé', parcours: 'x'.repeat(30), sujets: [], filieres: [], active: true };

const thread = (student: string, mentor = 'mentor', mentorName = 'Aïcha N.') => ({
  studentUid: student,
  studentName: 'Élève',
  mentorUid: mentor,
  mentorName,
  subject: 'Concours ENSP',
  participants: [student, mentor],
  createdAt: serverTimestamp(),
  lastMessageAt: serverTimestamp(),
  lastMessage: 'Bonjour',
  lastAuthorUid: student,
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-capsule',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(() => env?.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'mentors/mentor'), mentorProfile);
    await setDoc(doc(ctx.firestore(), 'mentors/ghost'), { ...mentorProfile, uid: 'ghost', active: false });
    await setDoc(doc(ctx.firestore(), 'threads/t1'), { ...thread('alice'), createdAt: new Date(), lastMessageAt: new Date() });
    await setDoc(doc(ctx.firestore(), 'threads/t1/messages/m1'), { authorUid: 'alice', text: 'Bonjour', createdAt: new Date() });
  });
});

const as = (uid: string, token: Record<string, unknown> = { email: `${uid}@test.cm`, email_verified: true }) =>
  env.authenticatedContext(uid, token).firestore();
const anon = () => env.unauthenticatedContext().firestore();

describe('candidatures', () => {
  it('un utilisateur peut déposer SA candidature en attente', async () => {
    await assertSucceeds(setDoc(doc(as('bob'), 'mentorApplications/bob'), application('bob', 'bob@test.cm')));
  });
  it('impossible de se déclarer directement validé', async () => {
    await assertFails(setDoc(doc(as('bob'), 'mentorApplications/bob'), { ...application('bob', 'bob@test.cm'), status: 'approved' }));
  });
  it('impossible de candidater au nom de quelqu’un d’autre', async () => {
    await assertFails(setDoc(doc(as('bob'), 'mentorApplications/carol'), application('carol', 'bob@test.cm')));
  });
  it('un candidat ne peut pas lire les autres candidatures, l’admin oui', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'mentorApplications/carol'), { ...application('carol', 'c@test.cm'), createdAt: new Date(), updatedAt: new Date() }));
    await assertFails(getDoc(doc(as('bob'), 'mentorApplications/carol')));
    await assertFails(getDocs(collection(as('bob'), 'mentorApplications')));
    await assertSucceeds(getDocs(collection(as('admin', ADMIN), 'mentorApplications')));
  });
  it('un admin à l’e-mail non vérifié est refusé', async () => {
    await assertFails(getDocs(collection(as('admin', { ...ADMIN, email_verified: false }), 'mentorApplications')));
  });
});

describe('profils mentors', () => {
  it('tout le monde lit les mentors actifs, pas les suspendus', async () => {
    await assertSucceeds(getDocs(query(collection(anon(), 'mentors'), where('active', '==', true))));
    await assertFails(getDoc(doc(anon(), 'mentors/ghost')));
  });
  it('seul l’admin publie un mentor', async () => {
    await assertFails(setDoc(doc(as('bob'), 'mentors/bob'), { ...mentorProfile, uid: 'bob' }));
    await assertSucceeds(setDoc(doc(as('admin', ADMIN), 'mentors/bob'), { ...mentorProfile, uid: 'bob' }));
  });
});

describe('messagerie', () => {
  it('un élève peut écrire à un mentor actif', async () => {
    await assertSucceeds(addDoc(collection(as('bob'), 'threads'), thread('bob')));
  });
  it('impossible d’écrire à un mentor suspendu ou inexistant', async () => {
    await assertFails(addDoc(collection(as('bob'), 'threads'), thread('bob', 'ghost')));
    await assertFails(addDoc(collection(as('bob'), 'threads'), thread('bob', 'nobody')));
  });
  it('impossible d’usurper le nom du mentor', async () => {
    await assertFails(addDoc(collection(as('bob'), 'threads'), thread('bob', 'mentor', 'Faux nom')));
  });
  it('seuls les participants lisent une conversation', async () => {
    await assertSucceeds(getDoc(doc(as('alice'), 'threads/t1')));
    await assertSucceeds(getDoc(doc(as('mentor'), 'threads/t1')));
    await assertFails(getDoc(doc(as('eve'), 'threads/t1')));
    await assertFails(getDocs(collection(as('eve'), 'threads/t1/messages')));
    await assertSucceeds(getDocs(query(collection(as('alice'), 'threads'), where('participants', 'array-contains', 'alice'))));
    await assertSucceeds(getDocs(collection(as('admin', ADMIN), 'threads/t1/messages')));
  });
  it('un participant envoie un message (message + mise à jour du fil)', async () => {
    const db = as('mentor');
    const b = writeBatch(db);
    b.set(doc(collection(db, 'threads/t1/messages')), { authorUid: 'mentor', text: 'Avec plaisir', createdAt: serverTimestamp() });
    b.update(doc(db, 'threads/t1'), { lastMessage: 'Avec plaisir', lastMessageAt: serverTimestamp(), lastAuthorUid: 'mentor' });
    await assertSucceeds(b.commit());
  });
  it('un intrus ne peut pas écrire, ni se faire passer pour un autre', async () => {
    await assertFails(addDoc(collection(as('eve'), 'threads/t1/messages'), { authorUid: 'eve', text: 'Salut', createdAt: serverTimestamp() }));
    await assertFails(addDoc(collection(as('alice'), 'threads/t1/messages'), { authorUid: 'mentor', text: 'Salut', createdAt: serverTimestamp() }));
  });
  it('un message ne peut pas être modifié', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'threads/t1/messages/m1'), { text: 'modifié' }));
  });
  it('un participant ne peut pas changer les participants', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'threads/t1'), { participants: ['alice', 'eve'] }));
  });
});

describe('signalements et avis', () => {
  it('un visiteur peut envoyer un avis, mais pas le lire', async () => {
    await assertSucceeds(
      addDoc(collection(anon(), 'feedback'), { type: 'erreur', message: 'Date fausse', page: '/ecoles', contact: '', uid: null, status: 'new', createdAt: serverTimestamp() }),
    );
    await assertFails(getDocs(collection(anon(), 'feedback')));
    await assertSucceeds(getDocs(collection(as('admin', ADMIN), 'feedback')));
  });
  it('un signalement exige un compte', async () => {
    const r = { threadId: 't1', messageId: 'm1', reason: 'Demande de numéro', status: 'new', createdAt: serverTimestamp() };
    await assertFails(addDoc(collection(anon(), 'reports'), { ...r, reporterUid: 'x' }));
    await assertSucceeds(addDoc(collection(as('alice'), 'reports'), { ...r, reporterUid: 'alice' }));
  });
});
