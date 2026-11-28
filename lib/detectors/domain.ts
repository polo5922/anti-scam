import type { Signal } from '../types';

const MULTI_PART_SUFFIXES = ['co.uk', 'org.uk', 'com.au', 'co.jp', 'com.br', 'co.nz', 'com.cn', 'com.tr', 'co.za'];

/** Domaine enregistrable approximatif : « boutique.exemple.co.uk » → « exemple.co.uk ». */
export function registrableDomain(hostname: string): string {
  const parts = hostname.toLowerCase().replace(/^www\./, '').split('.');
  const lastTwo = parts.slice(-2).join('.');
  const take = MULTI_PART_SUFFIXES.includes(lastTwo) ? 3 : 2;
  return parts.slice(-take).join('.');
}

const RISKY_TLDS = ['shop', 'store', 'top', 'xyz', 'online', 'site', 'buzz', 'icu', 'club', 'vip', 'live', 'fun', 'sbs', 'cfd', 'cyou', 'click'];
const BRANDS = ['nike', 'adidas', 'apple', 'iphone', 'samsung', 'rolex', 'gucci', 'louisvuitton', 'dyson', 'ray-ban', 'rayban', 'moncler', 'canadagoose', 'ugg', 'lego', 'zara', 'lacoste', 'chanel', 'dior', 'ps5', 'playstation'];
const BAIT_WORDS = ['outlet', 'soldes', 'sale', 'promo', 'discount', 'cheap', 'deal', 'destockage', 'liquidation', 'official', 'officiel', 'store', 'shop'];

/** Indices tirés du seul nom de domaine. */
export function hostnameSignals(hostname: string): Signal[] {
  const domain = registrableDomain(hostname);
  const [name = '', ...rest] = domain.split('.');
  const tld = rest.join('.');
  const signals: Signal[] = [];

  if (RISKY_TLDS.includes(tld)) {
    signals.push({ id: 'risky-tld', label: `Extension de domaine souvent utilisée par des boutiques éphémères (.${tld})`, scam: 10, dropship: 10 });
  }
  const hyphens = (name.match(/-/g) || []).length;
  if (hyphens >= 2 || /\d{3,}/.test(name)) {
    signals.push({ id: 'odd-domain', label: 'Nom de domaine inhabituel (tirets ou chiffres multiples)', detail: domain, scam: 10, dropship: 0 });
  }
  const brand = BRANDS.find((b) => name.includes(b));
  if (brand && BAIT_WORDS.some((w) => name.includes(w))) {
    signals.push({ id: 'brand-bait', label: `Le domaine utilise la marque « ${brand} » avec un mot d'appât`, detail: domain, scam: 30, dropship: 0 });
  }
  return signals;
}

/**
 * Indices liés à l'âge du domaine. Un domaine ancien est un indice de confiance (poids négatifs) :
 * les boutiques d'arnaque vivent rarement plus de quelques mois.
 */
export function domainAgeSignals(ageDays: number | undefined): Signal[] {
  if (ageDays == null) return [];
  const years = Math.floor(ageDays / 365);
  if (years >= 10) return [{ id: 'domain-age', label: `Domaine ancien (créé il y a ${years} ans)`, scam: -25, dropship: -15 }];
  if (years >= 5) return [{ id: 'domain-age', label: `Domaine établi (créé il y a ${years} ans)`, scam: -15, dropship: -10 }];
  if (ageDays < 30) return [{ id: 'domain-age', label: `Domaine créé il y a seulement ${ageDays} jour(s)`, scam: 35, dropship: 15 }];
  if (ageDays < 180) return [{ id: 'domain-age', label: `Domaine récent (créé il y a ${Math.round(ageDays / 30)} mois)`, scam: 20, dropship: 10 }];
  if (ageDays < 365) return [{ id: 'domain-age', label: "Domaine de moins d'un an", scam: 8, dropship: 5 }];
  return [];
}

/** Lit la date d'enregistrement dans une réponse RDAP. */
export function parseRdapRegistration(rdap: any): Date | undefined {
  const events: any[] = Array.isArray(rdap?.events) ? rdap.events : [];
  const reg = events.find((e) => e?.eventAction === 'registration');
  const date = reg?.eventDate ? new Date(reg.eventDate) : undefined;
  return date && !Number.isNaN(date.getTime()) ? date : undefined;
}

/** Âge du domaine en jours via RDAP (successeur public et gratuit de WHOIS). */
export async function fetchDomainAgeDays(domain: string, now = Date.now()): Promise<number | undefined> {
  try {
    const res = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { accept: 'application/rdap+json' },
    });
    if (!res.ok) return undefined;
    const date = parseRdapRegistration(await res.json());
    return date ? Math.max(0, Math.floor((now - date.getTime()) / 86_400_000)) : undefined;
  } catch {
    return undefined;
  }
}
