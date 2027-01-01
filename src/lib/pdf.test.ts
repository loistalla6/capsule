import { exportResultPdf } from './pdf';
import { recommendFilieres } from './riasec';

const saved: string[] = [];
vi.mock('jspdf', async (importOriginal) => {
  const mod = await importOriginal<typeof import('jspdf')>();
  // jsPDF définit `save` dans son constructeur : on le remplace après coup.
  class TestPDF extends mod.jsPDF {
    constructor(...args: ConstructorParameters<typeof mod.jsPDF>) {
      super(...args);
      Object.assign(this, { save: (filename: string) => saved.push(filename) });
    }
  }
  return { ...mod, jsPDF: TestPDF };
});

describe('exportResultPdf', () => {
  it('builds the report and saves it with the profile code', async () => {
    const scores = { R: 20, I: 90, A: 30, S: 85, E: 40, C: 25 };
    await exportResultPdf(
      { id: '1', date: new Date().toISOString(), scores, code: 'ISE' },
      recommendFilieres(scores, { serie: 'D' }),
      { prenom: 'Awa', classe: 'Terminale', serie: 'D', ville: 'Douala', matieres: [] },
    );
    expect(saved).toEqual(['capsule-orientation-ISE.pdf']);
  });
});
