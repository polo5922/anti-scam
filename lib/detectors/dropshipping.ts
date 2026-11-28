import type { Signal } from '../types';
import { pageText } from '../text';

/** Applications/outils de dropshipping repérables dans les scripts, liens ou le HTML. */
const DROPSHIP_TOOLS: [RegExp, string][] = [
  [/dsers/i, 'DSers'],
  [/oberlo/i, 'Oberlo'],
  [/zendrop/i, 'Zendrop'],
  [/cjdropshipping|cjpacket/i, 'CJ Dropshipping'],
  [/spocket/i, 'Spocket'],
  [/autods/i, 'AutoDS'],
  [/alidropship/i, 'AliDropship'],
  [/syncee/i, 'Syncee'],
];
const REVIEW_IMPORTERS: [RegExp, string][] = [
  [/ali-?reviews|alireviews/i, 'Ali Reviews'],
  [/ryviu/i, 'Ryviu'],
  [/rivyo/i, 'Rivyo'],
  [/vitals\.co|vitals-app|appsolve/i, 'Vitals'],
];

const LONG_SHIPPING = /(\d{1,2})\s*(?:-|à|a|to|–)\s*(\d{1,2})\s*(?:jours|days|business days|jours ouvrés|jours ouvrables)/gi;
const WORLDWIDE = /(livraison (?:gratuite )?(?:dans le monde entier|partout dans le monde|internationale gratuite)|free worldwide shipping|worldwide free shipping)/i;

function resourceUrls(doc: Document): string {
  const urls = [...doc.querySelectorAll<HTMLElement>('script[src], link[href], img[src], img[data-src], iframe[src]')]
    .map((el) => el.getAttribute('src') || el.getAttribute('href') || el.getAttribute('data-src') || '');
  // Scripts inline (configs d'apps) : on n'en garde qu'un extrait pour rester rapide.
  const inline = [...doc.querySelectorAll('script:not([src])')].map((s) => (s.textContent || '').slice(0, 5000));
  return [...urls, ...inline].join('\n');
}

export function isShopify(doc: Document): boolean {
  return !!doc.querySelector('script[src*="cdn.shopify.com"], link[href*="cdn.shopify.com"], meta[name="shopify-checkout-api-token"], meta[name="shopify-digital-wallet"]') ||
    /Shopify\.shop\s*=|myshopify\.com/.test([...doc.querySelectorAll('script:not([src])')].map((s) => s.textContent).join('').slice(0, 200_000));
}

export function dropshippingSignals(doc: Document): Signal[] {
  const signals: Signal[] = [];
  const resources = resourceUrls(doc);
  const text = pageText(doc);

  if (isShopify(doc)) {
    signals.push({ id: 'shopify', label: 'Boutique Shopify (plateforme très utilisée en dropshipping)', scam: 0, dropship: 10 });
  }

  const tools = DROPSHIP_TOOLS.filter(([re]) => re.test(resources)).map(([, name]) => name);
  if (tools.length) {
    signals.push({ id: 'dropship-tool', label: `Outil de dropshipping détecté : ${tools.join(', ')}`, scam: 5, dropship: 35 });
  }
  const reviews = REVIEW_IMPORTERS.filter(([re]) => re.test(resources)).map(([, name]) => name);
  if (reviews.length) {
    signals.push({ id: 'review-importer', label: `Avis importés depuis AliExpress ou app de « boost » : ${reviews.join(', ')}`, scam: 10, dropship: 20 });
  }

  const aliImages = doc.querySelectorAll('img[src*="alicdn.com"], img[data-src*="alicdn.com"], img[srcset*="alicdn.com"]').length;
  if (aliImages > 0) {
    signals.push({ id: 'alicdn-images', label: 'Images hébergées directement sur les serveurs d’AliExpress', detail: `${aliImages} image(s)`, scam: 5, dropship: 40 });
  }

  let maxDays = 0;
  for (const m of text.matchAll(LONG_SHIPPING)) maxDays = Math.max(maxDays, parseInt(m[2] ?? "0", 10));
  if (maxDays >= 10 && maxDays <= 60) {
    signals.push({ id: 'long-shipping', label: `Délai de livraison très long (jusqu'à ${maxDays} jours), typique d'un envoi depuis la Chine`, scam: 5, dropship: 25 });
  }
  if (WORLDWIDE.test(text)) {
    signals.push({ id: 'worldwide-shipping', label: 'Livraison gratuite dans le monde entier', scam: 0, dropship: 10 });
  }
  return signals;
}
