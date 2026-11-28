/** Convertit « 1 299,99 € », « $12.50 », « 12,50 » en nombre. */
export function parsePrice(raw: string | number | undefined | null): number | undefined {
  if (raw == null) return undefined;
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? raw : undefined;
  const m = raw.replace(/ | /g, ' ').match(/\d[\d\s.,]*/);
  if (!m) return undefined;
  let s = m[0].replace(/\s/g, '').replace(/[.,]$/, '');
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot) {
    // virgule décimale (FR) si 1-2 chiffres après, sinon séparateur de milliers
    s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (lastDot > lastComma) {
    s = /\.\d{1,2}$/.test(s) ? s.replace(/,/g, '') : s.replace(/[.,]/g, '');
  }
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function detectCurrency(raw: string): string | undefined {
  if (/€|eur/i.test(raw)) return 'EUR';
  if (/£|gbp/i.test(raw)) return 'GBP';
  if (/\$|usd/i.test(raw)) return 'USD';
  return undefined;
}

/** Texte de la page, espaces normalisés. */
export function pageText(doc: Document): string {
  return (doc.body?.innerText || doc.body?.textContent || '').replace(/\s+/g, ' ');
}
