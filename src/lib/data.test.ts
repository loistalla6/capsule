import { ECOLES_BY_ID } from '../data/ecoles';
import { FILIERES } from '../data/filieres';
import { MENTORS } from '../data/mentors';
import { QUESTIONS } from '../data/questions';

describe('données', () => {
  it('has 6 questions per dimension with unique ids', () => {
    expect(QUESTIONS).toHaveLength(36);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(36);
  });

  it('references only existing schools', () => {
    for (const f of FILIERES) for (const e of f.ecoles) expect(ECOLES_BY_ID[e], `${f.id} -> ${e}`).toBeDefined();
  });

  it('uses valid RIASEC codes and unique ids', () => {
    expect(new Set(FILIERES.map((f) => f.id)).size).toBe(FILIERES.length);
    for (const f of FILIERES) expect(f.code).toMatch(/^[RIASEC]{2,3}$/);
  });

  it('links mentors to existing filières', () => {
    const ids = new Set(FILIERES.map((f) => f.id));
    for (const m of MENTORS) for (const f of m.filieres) expect(ids.has(f)).toBe(true);
  });
});
