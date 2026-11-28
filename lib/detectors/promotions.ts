import type { Signal } from '../types';
import { pageText } from '../text';

const SCARCITY = /(plus que|il ne reste (?:plus )?que|seulement|only)\s*\d{1,3}\s*(?:articles?|pièces?|produits?|unités?|exemplaires?|items?|en stock|left|in stock)/i;
const VIEWERS = /\d{1,4}\s*(?:personnes?|people|visiteurs?|clients?|users?)\s*(?:regardent|consultent|sont en train de regarder|are viewing|are looking|are watching|watching|viewing)/i;
const RECENT_BUY = /(vient d['’]acheter|viennent d['’]acheter|a acheté il y a|vient de commander|just (?:purchased|bought|ordered)|recently (?:purchased|bought))/i;
const DISCOUNT = /(?:-\s?(\d{2})\s?%)|(?:(\d{2})\s?%\s?(?:off|de réduction|de remise|de rabais|offerts?))/gi;

/** Plus forte réduction affichée sur la page (en %). */
export function maxDiscount(text: string): number {
  let max = 0;
  for (const m of text.matchAll(DISCOUNT)) {
    const v = parseInt(m[1] ?? m[2] ?? "0", 10);
    if (v <= 95 && v > max) max = v;
  }
  return max;
}

/**
 * Fausses promotions et pression psychologique.
 * `dynamicTexts` = textes apparus après le chargement (notifications « X vient d'acheter »).
 */
export function promotionSignals(doc: Document, dynamicTexts: string[] = []): Signal[] {
  const text = pageText(doc);
  const signals: Signal[] = [];

  const discount = maxDiscount(text);
  if (discount >= 70) {
    signals.push({ id: 'big-discount', label: `Réduction extrême affichée (-${discount} %)`, scam: 15, dropship: 15 });
  } else if (discount >= 50) {
    signals.push({ id: 'big-discount', label: `Grosse réduction affichée (-${discount} %)`, scam: 5, dropship: 10 });
  }

  const struck = [...doc.querySelectorAll('s, del, strike, [class*="compare-at" i], [class*="compare_at" i], [class*="old-price" i], [class*="was-price" i], [class*="price--compare" i]')]
    .filter((el) => /\d/.test(el.textContent || ''));
  if (struck.length >= 4) {
    signals.push({ id: 'everything-on-sale', label: 'Presque tous les produits sont « en promotion » (prix barrés)', detail: `${struck.length} prix barrés`, scam: 5, dropship: 10 });
  }

  const scarcity = text.match(SCARCITY);
  if (scarcity) {
    signals.push({ id: 'scarcity', label: 'Message de stock limité pour pousser à l’achat', detail: scarcity[0], scam: 10, dropship: 10 });
  }
  const viewers = text.match(VIEWERS);
  if (viewers) {
    signals.push({ id: 'viewers', label: 'Faux compteur de visiteurs en direct', detail: viewers[0], scam: 10, dropship: 10 });
  }
  const recent = [text, ...dynamicTexts].map((t) => t.match(RECENT_BUY)).find(Boolean);
  if (recent) {
    signals.push({ id: 'recent-buyers', label: 'Notifications « quelqu’un vient d’acheter » (souvent générées)', detail: recent[0], scam: 10, dropship: 15 });
  }
  return signals;
}
