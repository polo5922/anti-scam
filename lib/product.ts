import type { ProductInfo } from './types';
import { detectCurrency, parsePrice } from './text';

type Json = Record<string, any>;

function findProductNode(node: unknown): Json | undefined {
  if (!node || typeof node !== 'object') return undefined;
  if (Array.isArray(node)) {
    for (const n of node) {
      const found = findProductNode(n);
      if (found) return found;
    }
    return undefined;
  }
  const obj = node as Json;
  const type = obj['@type'];
  if (type === 'Product' || (Array.isArray(type) && type.includes('Product'))) return obj;
  return findProductNode(obj['@graph']);
}

function jsonLdProduct(doc: Document): ProductInfo | undefined {
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    let data: unknown;
    try {
      data = JSON.parse(script.textContent || '');
    } catch {
      continue;
    }
    const p = findProductNode(data);
    if (!p) continue;
    const offers = Array.isArray(p.offers) ? p.offers[0] : p.offers;
    const image = Array.isArray(p.image) ? p.image[0] : typeof p.image === 'object' ? p.image?.url : p.image;
    return {
      title: typeof p.name === 'string' ? p.name : undefined,
      price: parsePrice(offers?.price ?? offers?.lowPrice),
      currency: offers?.priceCurrency,
      image: typeof image === 'string' ? image : undefined,
    };
  }
  return undefined;
}

const meta = (doc: Document, key: string) =>
  doc.querySelector<HTMLMetaElement>(`meta[property="${key}"], meta[name="${key}"]`)?.content?.trim() || undefined;

/** Extrait le produit affiché : JSON-LD, puis balises Open Graph, puis h1 / prix visible. */
export function extractProduct(doc: Document): ProductInfo | undefined {
  const ld = jsonLdProduct(doc) ?? {};
  const priceText =
    meta(doc, 'product:price:amount') ?? meta(doc, 'og:price:amount') ??
    doc.querySelector('[itemprop="price"]')?.getAttribute('content') ?? undefined;
  const visiblePrice = doc.querySelector('[class*="price" i]:not(s):not(del)')?.textContent ?? '';

  const product: ProductInfo = {
    title: ld.title ?? meta(doc, 'og:title') ?? doc.querySelector('h1')?.textContent?.trim() ?? undefined,
    price: ld.price ?? parsePrice(priceText) ?? parsePrice(visiblePrice),
    currency:
      ld.currency ?? meta(doc, 'product:price:currency') ?? meta(doc, 'og:price:currency') ?? detectCurrency(visiblePrice),
    image: ld.image ?? meta(doc, 'og:image'),
  };
  if (product.image) {
    try {
      product.image = new URL(product.image, doc.baseURI).href;
    } catch {
      /* URL invalide : on la garde telle quelle */
    }
  }
  return product.title || product.price ? product : undefined;
}

/** La page ressemble-t-elle à une boutique en ligne ? (évite d'analyser les blogs, la presse, etc.) */
export function isShopPage(doc: Document): boolean {
  if (jsonLdProduct(doc)) return true;
  if (meta(doc, 'og:type')?.includes('product')) return true;
  if (doc.querySelector('script[src*="cdn.shopify.com"], link[href*="cdn.shopify.com"], [class*="woocommerce"]')) return true;
  const text = (doc.body?.textContent || '').slice(0, 200_000);
  return /ajouter au panier|add to cart|acheter maintenant|buy now|commander maintenant|mon panier|your cart/i.test(text);
}
