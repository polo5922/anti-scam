import type { Level, Signal } from '../types';

/** Indice de confiance (poids négatifs), qui fait baisser les scores. */
export const isTrust = (s: Signal) => s.scam < 0 || s.dropship < 0;

/** Gravité d'un indice, pour la pastille de couleur. */
export function severity(s: Signal): 'high' | 'medium' | 'low' | 'trust' {
  if (isTrust(s)) return 'trust';
  const w = Math.max(s.scam, s.dropship);
  return w >= 25 ? 'high' : w >= 10 ? 'medium' : 'low';
}

export const LEVEL_TEXT: Record<Level, { short: string; title: string }> = {
  ok: { short: 'Fiable', title: 'Aucun indice préoccupant' },
  warning: { short: 'Prudence', title: 'Site à surveiller' },
  danger: { short: 'Danger', title: 'Site très suspect' },
};

/** Ce que le score dit du site, en une phrase courte. */
export function verdict(scamScore: number, dropshipScore: number, level: Level): string {
  if (level === 'ok') return "Rien d'alarmant détecté sur cette boutique.";
  const both = Math.min(scamScore, dropshipScore) >= 60;
  if (both) return "Fortes chances d'arnaque ou de dropshipping.";
  const kind = scamScore >= dropshipScore ? "d'arnaque" : 'de dropshipping';
  return level === 'danger' ? `Fortes chances d'être un site ${kind}.` : `Quelques indices de site ${kind}.`;
}

export function formatPrice(value: number | undefined, currency = 'EUR'): string {
  if (value == null) return '—';
  try {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}
