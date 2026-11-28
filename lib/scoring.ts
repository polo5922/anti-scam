import type { Level, Signal } from './types';

export const WARNING_THRESHOLD = 30;
export const DANGER_THRESHOLD = 60;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Garde un seul signal par id (le plus fort), pour ne pas compter deux fois le même indice. */
export function dedupeSignals(signals: Signal[]): Signal[] {
  const byId = new Map<string, Signal>();
  for (const s of signals) {
    const prev = byId.get(s.id);
    if (!prev || Math.max(s.scam, s.dropship) > Math.max(prev.scam, prev.dropship)) byId.set(s.id, s);
  }
  return [...byId.values()];
}

export function levelFor(score: number): Level {
  if (score >= DANGER_THRESHOLD) return 'danger';
  if (score >= WARNING_THRESHOLD) return 'warning';
  return 'ok';
}

export function computeScores(signals: Signal[]) {
  const unique = sortSignals(dedupeSignals(signals));
  const scamScore = clamp(unique.reduce((sum, s) => sum + s.scam, 0));
  const dropshipScore = clamp(unique.reduce((sum, s) => sum + s.dropship, 0));
  return { signals: unique, scamScore, dropshipScore, level: levelFor(Math.max(scamScore, dropshipScore)) };
}

/** Les indices les plus forts en premier. */
export function sortSignals(signals: Signal[]): Signal[] {
  return [...signals].sort((a, b) => Math.max(b.scam, b.dropship) - Math.max(a.scam, a.dropship));
}

export function levelRank(level: Level): number {
  return level === 'danger' ? 2 : level === 'warning' ? 1 : 0;
}

export function headline(scamScore: number, dropshipScore: number): string {
  const max = Math.max(scamScore, dropshipScore);
  const both = Math.min(scamScore, dropshipScore) >= DANGER_THRESHOLD;
  const kind = both ? "d'arnaque ou de dropshipping" : scamScore >= dropshipScore ? "d'arnaque" : 'de dropshipping';
  return max >= DANGER_THRESHOLD
    ? `Attention : ce site a de fortes chances d'être un site ${kind}`
    : `Prudence : ce site présente des indices de site ${kind}`;
}
