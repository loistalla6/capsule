import { DIMENSION_INFO, QUESTIONS } from '../data/questions';
import { FILIERES } from '../data/filieres';
import { DIMENSIONS, type Dimension, type Filiere, type Matiere, type Scores, type Serie } from '../data/types';

export type Answers = Record<string, number>;

const CODE_WEIGHTS = [3, 2, 1];

/** Score de 0 à 100 par dimension (moyenne des réponses Likert 1–5). */
export function computeScores(answers: Answers): Scores {
  const sums = Object.fromEntries(DIMENSIONS.map((d) => [d, { total: 0, count: 0 }])) as Record<
    Dimension,
    { total: number; count: number }
  >;
  for (const q of QUESTIONS) {
    const v = answers[q.id];
    if (typeof v === 'number' && v >= 1 && v <= 5) {
      sums[q.dimension].total += v;
      sums[q.dimension].count += 1;
    }
  }
  return Object.fromEntries(
    DIMENSIONS.map((d) => {
      const { total, count } = sums[d];
      return [d, count ? Math.round(((total / count - 1) / 4) * 100) : 0];
    }),
  ) as Scores;
}

/** Les dimensions triées de la plus forte à la plus faible (ordre RIASEC en cas d'égalité). */
export function rankDimensions(scores: Scores): Dimension[] {
  return [...DIMENSIONS].sort((a, b) => scores[b] - scores[a] || DIMENSIONS.indexOf(a) - DIMENSIONS.indexOf(b));
}

/** Code Holland à 3 lettres, ex. « ISR ». */
export function hollandCode(scores: Scores): string {
  return rankDimensions(scores).slice(0, 3).join('');
}

export interface MatchContext {
  serie?: Serie | '';
  matieres?: Matiere[];
}

export interface FiliereMatch {
  filiere: Filiere;
  score: number;
  reasons: string[];
}

function filiereWeights(code: string): Partial<Record<Dimension, number>> {
  const w: Partial<Record<Dimension, number>> = {};
  code.split('').forEach((letter, i) => {
    w[letter as Dimension] = CODE_WEIGHTS[i] ?? 0;
  });
  return w;
}

/** Compatibilité (0–99) entre un profil et une filière, avec les raisons lisibles. */
export function matchFiliere(scores: Scores, filiere: Filiere, ctx: MatchContext = {}): FiliereMatch {
  const weights = filiereWeights(filiere.code);
  const totalWeight = Object.values(weights).reduce((a, b) => a + (b ?? 0), 0);
  const base = (Object.entries(weights) as [Dimension, number][]).reduce((acc, [d, w]) => acc + w * scores[d], 0) / totalWeight;
  const mean = DIMENSIONS.reduce((acc, d) => acc + scores[d], 0) / DIMENSIONS.length;
  const relative = base - mean;

  let score = 0.5 * base + 0.5 * Math.max(0, Math.min(100, 50 + relative));
  const reasons: string[] = [];

  const strong = filiere.code
    .split('')
    .filter((d) => scores[d as Dimension] >= 60)
    .map((d) => DIMENSION_INFO[d as Dimension].nom.toLowerCase());
  if (strong.length) reasons.push(`Colle à ton côté ${strong.join(' et ')}`);

  if (ctx.serie) {
    if (filiere.series.includes(ctx.serie)) {
      score += 6;
      reasons.push(`Accessible avec la série ${ctx.serie}`);
    } else {
      score -= 10;
      reasons.push(`Série ${ctx.serie} peu courante dans cette filière : renseigne-toi`);
    }
  }

  const common = (ctx.matieres ?? []).filter((m) => filiere.matieres.includes(m));
  if (common.length) {
    score += Math.min(common.length * 3, 6);
    reasons.push(`Tu aimes : ${common.join(', ')}`);
  }

  return { filiere, score: Math.max(0, Math.min(99, Math.round(score))), reasons };
}

export function recommendFilieres(scores: Scores, ctx: MatchContext = {}, limit = FILIERES.length): FiliereMatch[] {
  return FILIERES.map((f) => matchFiliere(scores, f, ctx))
    .sort((a, b) => b.score - a.score || a.filiere.nom.localeCompare(b.filiere.nom))
    .slice(0, limit);
}
