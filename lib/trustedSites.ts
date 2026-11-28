/** Grands sites marchands connus : jamais signalés (évite les faux positifs). */
const TRUSTED = [
  'amazon.fr', 'amazon.com', 'amazon.de', 'amazon.co.uk', 'amazon.es', 'amazon.it', 'amazon.ca',
  'fnac.com', 'darty.com', 'cdiscount.com', 'boulanger.com', 'ldlc.com', 'leroymerlin.fr',
  'carrefour.fr', 'auchan.fr', 'e.leclerc', 'decathlon.fr', 'decathlon.com',
  'zalando.fr', 'zalando.com', 'ikea.com', 'apple.com', 'samsung.com', 'ebay.fr', 'ebay.com',
  'leboncoin.fr', 'vinted.fr', 'rakuten.fr', 'manomano.fr', 'castorama.fr', 'sephora.fr',
  'laredoute.fr', 'veepee.fr', 'backmarket.fr', 'etsy.com', 'walmart.com', 'bestbuy.com',
  'target.com', 'aliexpress.com', 'aliexpress.us', 'temu.com', 'shein.com', 'alibaba.com',
  'google.com', 'google.fr', 'youtube.com', 'wikipedia.org', 'github.com',
];

const normalize = (hostname: string) => hostname.toLowerCase().replace(/^www\./, '');

export function isListed(hostname: string, list: string[]): boolean {
  const host = normalize(hostname);
  return list.some((t) => host === t || host.endsWith('.' + t));
}

export function isTrustedHost(hostname: string): boolean {
  return isListed(hostname, TRUSTED);
}
