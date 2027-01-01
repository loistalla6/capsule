import { QUESTIONS } from '../data/questions';
import type { Dimension } from '../data/types';
import { computeScores, hollandCode, recommendFilieres } from './riasec';

function answersFor(levels: Partial<Record<Dimension, number>>, fallback = 2) {
  return Object.fromEntries(QUESTIONS.map((q) => [q.id, levels[q.dimension] ?? fallback]));
}

describe('computeScores', () => {
  it('maps Likert 1..5 to 0..100', () => {
    const s = computeScores(answersFor({}, 5));
    expect(Object.values(s).every((v) => v === 100)).toBe(true);
    expect(computeScores(answersFor({}, 1)).R).toBe(0);
    expect(computeScores(answersFor({}, 3)).C).toBe(50);
  });

  it('ignores missing and invalid answers', () => {
    const s = computeScores({ R1: 5, R2: 9, I1: 1 });
    expect(s.R).toBe(100);
    expect(s.I).toBe(0);
    expect(s.A).toBe(0);
  });
});

describe('hollandCode', () => {
  it('returns the three strongest dimensions', () => {
    expect(hollandCode({ R: 10, I: 90, A: 20, S: 80, E: 30, C: 40 })).toBe('ISC');
  });
});

describe('recommendFilieres', () => {
  it('puts health studies first for an investigative + social profile', () => {
    const scores = computeScores(answersFor({ I: 5, S: 5, R: 4 }, 1));
    const top = recommendFilieres(scores, { serie: 'D' }, 4).map((m) => m.filiere.id);
    expect(top).toContain('medecine');
  });

  it('favours computing for an investigative + realistic profile in série C', () => {
    const scores = computeScores(answersFor({ I: 5, R: 4, C: 4 }, 1));
    const top = recommendFilieres(scores, { serie: 'C', matieres: ['Informatique'] }, 3).map((m) => m.filiere.id);
    expect(top).toContain('genie-informatique');
  });

  it('penalises filières that do not admit the student’s série', () => {
    const scores = computeScores(answersFor({ I: 5, S: 5 }, 1));
    const withA = recommendFilieres(scores, { serie: 'A' }).find((m) => m.filiere.id === 'medecine')!;
    const withD = recommendFilieres(scores, { serie: 'D' }).find((m) => m.filiere.id === 'medecine')!;
    expect(withD.score).toBeGreaterThan(withA.score);
  });

  it('propose des métiers techniques à un profil concret sans bac', () => {
    const scores = computeScores(answersFor({ R: 5, C: 4 }, 1));
    const top = recommendFilieres(scores, { serie: 'Sans bac' }, 6).map((m) => m.filiere.domaine);
    expect(top.filter((d) => d === 'Métiers techniques & artisanat').length).toBeGreaterThanOrEqual(3);
  });

  it('keeps scores within 0..99', () => {
    for (const lvl of [1, 3, 5]) {
      for (const m of recommendFilieres(computeScores(answersFor({}, lvl)))) {
        expect(m.score).toBeGreaterThanOrEqual(0);
        expect(m.score).toBeLessThanOrEqual(99);
      }
    }
  });
});
