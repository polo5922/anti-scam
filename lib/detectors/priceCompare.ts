import type { PriceComparison, ProductInfo, Signal } from '../types';
import { detectCurrency, parsePrice } from '../text';

const STOP_WORDS = new Set([
  'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et', 'pour', 'avec', 'en', 'à', 'au', 'aux', 'the', 'a', 'an', 'for', 'with', 'and', 'of',
  'nouveau', 'new', 'promo', 'offre', 'gratuit', 'free', 'livraison', 'shipping', '2024', '2025', '2026', 'pro', 'premium', 'original', 'officiel',
]);

/** Requête de recherche courte et utile à partir du titre produit. */
export function buildSearchQuery(title: string): string {
  const cleaned = title
    .split(/[|–—]| - /)[0]!
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  return cleaned.slice(0, 7).join(' ');
}

export function aliexpressSearchUrl(query: string): string {
  return `https://www.aliexpress.com/w/wholesale-${encodeURIComponent(query.trim().replace(/\s+/g, '-'))}.html`;
}

/** Liens de comparaison manuelle proposés dans le popup. */
export function comparisonLinks(product: ProductInfo | undefined) {
  const query = product?.title ? buildSearchQuery(product.title) : '';
  const q = encodeURIComponent(query);
  const links: { label: string; url: string }[] = [];
  if (query) {
    links.push(
      { label: 'AliExpress', url: aliexpressSearchUrl(query) },
      { label: 'Temu', url: `https://www.temu.com/search_result.html?search_key=${q}` },
      { label: 'Google Shopping', url: `https://www.google.com/search?tbm=shop&q=${q}` },
    );
  }
  if (product?.image && /^https?:/.test(product.image)) {
    links.push({ label: 'Google Lens (image)', url: `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(product.image)}` });
  }
  return links;
}

/**
 * Extrait les prix d'une page de résultats AliExpress (best-effort : données JSON embarquées).
 * Renvoie une liste vide si le format a changé ou si la page est un captcha.
 */
export function parseAliexpressPrices(html: string): { prices: number[]; currency?: string } {
  const prices: number[] = [];
  let currency: string | undefined;
  for (const m of html.matchAll(/"formattedPrice"\s*:\s*"([^"]{1,40})"/g)) {
    const p = parsePrice(m[1]);
    if (p) prices.push(p);
    currency ??= detectCurrency(m[1]!);
  }
  if (prices.length === 0) {
    for (const m of html.matchAll(/"(?:minPrice|salePrice|minAmount)"\s*:\s*\{?[^}]{0,80}?"?(?:value"?\s*:\s*)?"?(\d+(?:\.\d+)?)/g)) {
      const p = parsePrice(Number(m[1]));
      if (p) prices.push(p);
    }
    const cur = html.match(/"currency(?:Code)?"\s*:\s*"([A-Z]{3})"/);
    currency = cur?.[1];
  }
  return { prices, currency };
}

/** Prix de référence robuste : médiane des 5 prix les plus bas (évite les accessoires à 0,99 €). */
export function referencePrice(prices: number[]): number | undefined {
  if (prices.length === 0) return undefined;
  const lowest = [...prices].sort((a, b) => a - b).slice(0, 5);
  return lowest[Math.floor(lowest.length / 2)];
}

export async function compareWithAliexpress(product: ProductInfo): Promise<PriceComparison | undefined> {
  if (!product.title) return undefined;
  const query = buildSearchQuery(product.title);
  if (!query) return undefined;
  const searchUrl = aliexpressSearchUrl(query);
  const comparison: PriceComparison = { source: 'aliexpress', searchUrl };
  try {
    const res = await fetch(searchUrl, { credentials: 'omit' });
    if (!res.ok) return comparison;
    const { prices, currency } = parseAliexpressPrices(await res.text());
    const ref = referencePrice(prices);
    if (ref == null) return comparison;
    comparison.referencePrice = ref;
    comparison.currency = currency;
    const sameCurrency = !currency || !product.currency || currency === product.currency;
    if (product.price && sameCurrency) comparison.ratio = Math.round((product.price / ref) * 10) / 10;
  } catch {
    /* hors ligne, captcha, format changé : comparaison non disponible */
  }
  return comparison;
}

/**
 * Au-delà de cet écart, la recherche par titre a presque toujours trouvé autre chose
 * (accessoire, patron, contrefaçon bas de gamme) : on n'en tire aucune conclusion.
 */
export const MAX_PLAUSIBLE_RATIO = 15;

/** Indices propres au dropshipping, qui confirment un surprix AliExpress (pas les promos ni Shopify, communs aux boutiques honnêtes). */
const CORROBORATING = new Set(['dropship-tool', 'review-importer', 'alicdn-images', 'long-shipping', 'worldwide-shipping']);

export function isCorroborated(signals: Signal[]): boolean {
  return signals.some((s) => CORROBORATING.has(s.id));
}

/**
 * La recherche par titre est approximative (un « tablier en lin » artisanal trouvera toujours des tabliers à 3 €).
 * Le signal n'est donc fort que s'il est `corroborated` par d'autres indices de dropshipping sur la page.
 */
export function priceSignals(comparison: PriceComparison | undefined, corroborated: boolean): Signal[] {
  if (!comparison?.ratio || !comparison.referencePrice || comparison.ratio > MAX_PLAUSIBLE_RATIO) return [];
  const ref = `${comparison.referencePrice.toFixed(2)} ${comparison.currency ?? ''}`.trim();
  const label = `Produit similaire ~${comparison.ratio}× moins cher sur AliExpress`;
  if (!corroborated) {
    return comparison.ratio >= 3
      ? [{ id: 'price-markup', label: `${label} (à vérifier)`, detail: `À partir de ${ref}, résultat de recherche approximatif`, scam: 0, dropship: 10 }]
      : [];
  }
  if (comparison.ratio >= 3) {
    return [{ id: 'price-markup', label, detail: `À partir de ${ref} (estimation)`, scam: 5, dropship: 40 }];
  }
  if (comparison.ratio >= 2) {
    return [{ id: 'price-markup', label, detail: `À partir de ${ref} (estimation)`, scam: 0, dropship: 20 }];
  }
  return [];
}
