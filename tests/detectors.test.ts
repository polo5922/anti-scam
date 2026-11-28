import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { promotionSignals, maxDiscount } from '../lib/detectors/promotions';
import { dropshippingSignals } from '../lib/detectors/dropshipping';
import { legalSignals } from '../lib/detectors/legal';
import { findCountdowns, liveCountdowns, parseCountdown, timerSignals } from '../lib/detectors/timers';
import { domainAgeSignals, hostnameSignals, parseRdapRegistration, registrableDomain } from '../lib/detectors/domain';
import { buildSearchQuery, parseAliexpressPrices, priceSignals, referencePrice } from '../lib/detectors/priceCompare';
import { extractProduct, isShopPage } from '../lib/product';
import { computeScores } from '../lib/scoring';
import { parsePrice } from '../lib/text';

function load(name: string): Document {
  const html = readFileSync(join(__dirname, 'fixtures', name), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}

const ids = (signals: { id: string }[]) => signals.map((s) => s.id);

describe('parsePrice', () => {
  it.each([
    ['1 299,99 €', 1299.99],
    ['$12.50', 12.5],
    ['89,99', 89.99],
    ['1,299.00 USD', 1299],
    ['2.499 €', 2499],
  ])('%s → %d', (raw, expected) => expect(parsePrice(raw)).toBe(expected));
});

describe('page de dropshipping', () => {
  const doc = load('fake-dropship.html');

  it('est reconnue comme boutique et le produit est extrait', () => {
    expect(isShopPage(doc)).toBe(true);
    expect(extractProduct(doc)).toMatchObject({ title: 'Montre Connectée Ultra Pro 2026', price: 89.99, currency: 'EUR' });
  });

  it('détecte les fausses promotions', () => {
    expect(maxDiscount('Prix -70% aujourd’hui, 20 % de réduction')).toBe(70);
    const s = ids(promotionSignals(doc, ['Marie de Lyon vient d’acheter cette montre']));
    expect(s).toEqual(expect.arrayContaining(['big-discount', 'everything-on-sale', 'scarcity', 'viewers', 'recent-buyers']));
  });

  it('détecte les indices de dropshipping', () => {
    const s = ids(dropshippingSignals(doc));
    expect(s).toEqual(expect.arrayContaining(['shopify', 'dropship-tool', 'review-importer', 'alicdn-images', 'long-shipping', 'worldwide-shipping']));
  });

  it("détecte l'absence d'informations légales", () => {
    const s = ids(legalSignals(doc));
    expect(s).toEqual(expect.arrayContaining(['no-legal', 'no-terms', 'no-contact', 'no-returns', 'free-email']));
  });

  it('obtient un score de danger', () => {
    const { level, dropshipScore, scamScore } = computeScores([
      ...promotionSignals(doc),
      ...dropshippingSignals(doc),
      ...legalSignals(doc),
    ]);
    expect(level).toBe('danger');
    expect(dropshipScore).toBeGreaterThanOrEqual(60);
    expect(scamScore).toBeGreaterThanOrEqual(30);
  });
});

describe('boutique honnête', () => {
  const doc = load('legit-shop.html');

  it("n'est pas signalée", () => {
    const signals = [...promotionSignals(doc), ...dropshippingSignals(doc), ...legalSignals(doc), ...hostnameSignals('atelier-dupont.fr')];
    expect(signals).toEqual([]);
    expect(computeScores(signals).level).toBe('ok');
  });
});

describe('comptes à rebours', () => {
  it('lit plusieurs formats', () => {
    expect(parseCountdown('00:14:59')).toBe(899);
    expect(parseCountdown('Se termine dans 1h 05m 30s')).toBe(3930);
    expect(parseCountdown('Il est 10:30')).toBeUndefined();
  });

  it('trouve un timer découpé en <span> et détecte la réinitialisation', () => {
    const doc = load('fake-dropship.html');
    const first = findCountdowns(doc);
    expect(first).toHaveLength(1);
    expect(first[0]!.seconds).toBe(899);

    doc.getElementById('s')!.textContent = '55';
    const { live, restarted } = liveCountdowns(first, findCountdowns(doc));
    expect(live).toHaveLength(1);
    expect(restarted).toBe(false);

    // Visite précédente il y a 5 min avec 14:59 restantes → on devrait voir ~10 min, on voit encore 14:55.
    const now = Date.now();
    const s = ids(timerSignals(live, restarted, { seconds: 899, at: now - 5 * 60_000 }, now));
    expect(s).toEqual(['countdown', 'countdown-reset']);
  });

  it("ne signale pas un nouveau timer si l'ancien était terminé", () => {
    const doc = load('fake-dropship.html');
    const live = findCountdowns(doc);
    const now = Date.now();
    expect(ids(timerSignals(live, false, { seconds: 600, at: now - 86_400_000 }, now))).toEqual(['countdown']);
  });
});

describe('domaine', () => {
  it('extrait le domaine enregistrable', () => {
    expect(registrableDomain('www.boutique.exemple.co.uk')).toBe('exemple.co.uk');
    expect(registrableDomain('shop.exemple.fr')).toBe('exemple.fr');
  });

  it('repère les noms de domaine suspects', () => {
    expect(ids(hostnameSignals('nike-outlet-soldes.shop'))).toEqual(['risky-tld', 'odd-domain', 'brand-bait']);
    expect(hostnameSignals('fnac.com')).toEqual([]);
  });

  it("note l'âge du domaine", () => {
    expect(domainAgeSignals(10)[0]!.scam).toBe(35);
    expect(domainAgeSignals(90)[0]!.scam).toBe(20);
    expect(domainAgeSignals(3000)).toEqual([]);
    expect(parseRdapRegistration({ events: [{ eventAction: 'registration', eventDate: '2026-11-01T00:00:00Z' }] })?.getUTCDate()).toBe(1);
  });
});

describe('comparaison de prix', () => {
  it('construit une requête courte', () => {
    expect(buildSearchQuery('Montre Connectée Ultra Pro 2026 – SuperDeals')).toBe('montre connectée ultra');
  });

  it('extrait les prix AliExpress et calcule le signal', () => {
    const html = '..."formattedPrice":"12,34 €"...,"formattedPrice":"15,00 €"...,"formattedPrice":"0,99 €"...,"formattedPrice":"18,50 €"...';
    const { prices, currency } = parseAliexpressPrices(html);
    expect(prices).toEqual([12.34, 15, 0.99, 18.5]);
    expect(currency).toBe('EUR');
    expect(referencePrice(prices)).toBe(15);
    const cmp = { source: 'aliexpress' as const, searchUrl: '', referencePrice: 15 };
    expect(priceSignals({ ...cmp, ratio: 6 }, true)[0]!.dropship).toBe(40);
    // Sans autre indice de dropshipping, un surprix seul reste faible (recherche approximative).
    expect(priceSignals({ ...cmp, ratio: 17 }, false)[0]!.dropship).toBe(10);
    expect(priceSignals({ ...cmp, ratio: 1.2 }, true)).toEqual([]);
  });
});
