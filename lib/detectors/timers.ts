import type { Signal } from '../types';
import type { StoredTimer } from '../storage';

export interface Countdown {
  text: string;
  seconds: number;
  element: Element;
}

const PATTERNS: RegExp[] = [
  // 01:23:45 ou 01 : 23 : 45
  /(?:(\d{1,2})\s*[:j]\s*)?(\d{1,2})\s*:\s*(\d{2})\s*:\s*(\d{2})/,
  // 01h 23m 45s / 1 h 23 min 45 s
  /(?:(\d{1,2})\s*(?:j|d|jours?|days?)\s*)?(\d{1,2})\s*(?:h|hrs?|heures?|hours?)\s*(\d{1,2})\s*(?:m|min|mins|minutes?)\s*(\d{1,2})\s*(?:s|sec|secondes?|seconds?)\b/i,
];

/** Convertit un texte de compte à rebours en secondes. */
export function parseCountdown(text: string): number | undefined {
  const clean = text.replace(/\s+/g, ' ');
  for (const re of PATTERNS) {
    const m = clean.match(re);
    if (!m) continue;
    const [days = 0, h = 0, min = 0, s = 0] = [m[1], m[2], m[3], m[4]].map((v) => (v ? parseInt(v, 10) : 0));
    if (min > 59 || s > 59) continue;
    return days * 86400 + h * 3600 + min * 60 + s;
  }
  return undefined;
}

/** Repère les éléments qui affichent un compte à rebours (élément le plus profond qui contient tout le texte). */
export function findCountdowns(doc: Document): Countdown[] {
  if (!doc.body) return [];
  const matches = new Map<Element, Countdown>();
  // On part des nœuds texte contenant des chiffres et on remonte (les chiffres sont souvent dans des <span> séparés).
  const walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!/\d/.test(node.nodeValue || '')) continue;
    let el = node.parentElement;
    for (let depth = 0; el && depth < 5; depth++, el = el.parentElement) {
      if (el.matches('script, style, noscript, anti-scam-banner')) break;
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length > 60) break;
      const seconds = parseCountdown(text);
      if (seconds != null) {
        matches.set(el, { text, seconds, element: el });
        break;
      }
    }
  }
  // Garde l'élément le plus profond quand plusieurs ancêtres contiennent le même compte à rebours.
  const all = [...matches.values()];
  return all.filter((c) => !all.some((o) => o !== c && c.element.contains(o.element)));
}

/**
 * Compare deux relevés du même compte à rebours pris à quelques secondes d'intervalle.
 * Ne garde que les vrais comptes à rebours (valeur qui baisse) et repère ceux qui redémarrent.
 */
export function liveCountdowns(first: Countdown[], second: Countdown[]) {
  const live: Countdown[] = [];
  let restarted = false;
  for (const b of second) {
    const a = first.find((c) => c.element === b.element);
    if (!a) continue;
    if (b.seconds < a.seconds) live.push(b);
    else if (b.seconds > a.seconds + 5 && a.seconds < 120) restarted = true;
  }
  return { live, restarted };
}

/**
 * Indices liés aux timers. `previous` est la valeur mémorisée lors d'une visite précédente du même site :
 * si le temps restant est plus long qu'attendu, le timer a été réinitialisé (fausse urgence).
 */
export function timerSignals(live: Countdown[], restarted: boolean, previous: StoredTimer | undefined, now = Date.now()): Signal[] {
  const signals: Signal[] = [];
  if (live.length === 0) return signals;

  signals.push({ id: 'countdown', label: "Compte à rebours d'urgence sur la page", detail: live[0]!.text, scam: 5, dropship: 10 });

  const current = live[0]!.seconds;
  if (previous) {
    const expected = previous.seconds - (now - previous.at) / 1000;
    // Uniquement si l'ancien timer devait encore tourner : une vraie promo terminée peut légitimement en lancer une nouvelle.
    if (expected > 60 && current > expected + 60) {
      signals.push({
        id: 'countdown-reset',
        label: "Le compte à rebours s'est réinitialisé depuis votre dernière visite (fausse urgence)",
        detail: `Attendu ≈ ${formatDuration(Math.max(0, expected))}, affiché ${formatDuration(current)}`,
        scam: 25,
        dropship: 20,
      });
    }
  }
  if (restarted) {
    signals.push({ id: 'countdown-reset', label: 'Le compte à rebours redémarre tout seul une fois terminé (fausse urgence)', scam: 25, dropship: 20 });
  }
  return signals;
}

export function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h${String(m).padStart(2, '0')}m${String(s % 60).padStart(2, '0')}s`;
}
