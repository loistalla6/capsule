import { DIMENSION_INFO } from '../data/questions';
import { DIMENSIONS } from '../data/types';
import { ECOLES_BY_ID } from '../data/ecoles';
import type { Profile, TestResult } from '../store/useAppStore';
import type { FiliereMatch } from './riasec';

/** Génère un rapport PDF du résultat (chargé à la demande pour alléger l'app). */
export async function exportResultPdf(result: TestResult, matches: FiliereMatch[], profile: Profile) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 16;
  let y = 0;

  doc.setFillColor(11, 17, 32);
  doc.rect(0, 0, W, 34, 'F');
  doc.setTextColor(15, 191, 133);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('CAPSULE', M, 16);
  doc.setTextColor(248, 250, 252);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text("Rapport d'orientation", M, 24);
  doc.text(new Date(result.date).toLocaleDateString('fr-FR', { dateStyle: 'long' }), W - M, 24, { align: 'right' });

  y = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  const who = [profile.prenom, profile.classe, profile.serie && `série ${profile.serie}`, profile.ville].filter(Boolean).join(' · ');
  if (who) {
    doc.text(who, M, y);
    y += 8;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`Ton code d'intérêts : ${result.code}`, M, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(result.code.split('').map((d) => DIMENSION_INFO[d as keyof typeof DIMENSION_INFO].nom).join(' · '), M, y);
  y += 10;

  for (const d of DIMENSIONS) {
    const info = DIMENSION_INFO[d];
    const v = result.scores[d];
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.text(info.nom, M, y + 3.5);
    doc.setFillColor(226, 232, 240);
    doc.roundedRect(M + 36, y, W - 2 * M - 52, 5, 2, 2, 'F');
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(info.color.slice(i, i + 2), 16));
    doc.setFillColor(r, g, b);
    if (v > 0) doc.roundedRect(M + 36, y, ((W - 2 * M - 52) * v) / 100, 5, 2, 2, 'F');
    doc.text(`${v}%`, W - M, y + 3.5, { align: 'right' });
    y += 9;
  }

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('Filières recommandées', M, y);
  y += 8;

  matches.slice(0, 6).forEach((m, i) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`${i + 1}. ${m.filiere.nom}`, M, y);
    doc.setTextColor(10, 150, 104);
    doc.text(`${m.score}%`, W - M, y, { align: 'right' });
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const lines = [
      m.filiere.resume,
      `Durée : ${m.filiere.duree}`,
      `Débouchés : ${m.filiere.debouches.slice(0, 4).join(', ')}`,
      `Où étudier : ${m.filiere.ecoles.map((e) => ECOLES_BY_ID[e]?.sigle).filter(Boolean).join(', ')}`,
    ];
    for (const line of lines) {
      const wrapped = doc.splitTextToSize(line, W - 2 * M) as string[];
      doc.text(wrapped, M, y);
      y += wrapped.length * 4.5;
    }
    y += 4;
  });

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Ce test donne des pistes, pas une décision. Informations indicatives : vérifie les conditions d'admission auprès des établissements.",
    M,
    289,
    { maxWidth: W - 2 * M },
  );

  doc.save(`capsule-orientation-${result.code}.pdf`);
}
