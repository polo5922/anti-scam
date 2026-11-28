import type { Signal } from '../types';
import { pageText } from '../text';

const LEGAL = /mentions l[ée]gales|legal notice|imprint|impressum|informations l[ée]gales/i;
const TERMS = /\bcgv\b|conditions g[ée]n[ée]rales|terms (?:of service|and conditions)|terms of use/i;
const CONTACT = /contact|nous [ée]crire|service client|customer service|support/i;
const RETURNS = /retour|rembours|refund|return policy|r[ée]tractation/i;
const COMPANY_ID = /\b(siret|siren|rcs|n° ?tva|tva intracom|vat (?:number|id)|company (?:number|registration)|kvk|handelsregister|registro mercantil|partita iva)\b/i;
const FREE_EMAIL = /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud|proton(?:mail)?|gmx|aol|live)\.[a-z.]{2,6}/i;

function linksText(doc: Document): string {
  return [...doc.querySelectorAll('a')]
    .map((a) => `${a.textContent || ''} ${a.getAttribute('href') || ''}`)
    .join(' | ');
}

/** Transparence de l'entreprise : mentions légales, CGV, contact, identifiant société, email pro. */
export function legalSignals(doc: Document): Signal[] {
  const links = linksText(doc);
  const text = pageText(doc);
  const all = `${links} ${text}`;
  const signals: Signal[] = [];

  if (!LEGAL.test(all) && !COMPANY_ID.test(text)) {
    signals.push({ id: 'no-legal', label: "Pas de mentions légales ni d'identité de l'entreprise", scam: 20, dropship: 10 });
  } else if (!COMPANY_ID.test(text) && (doc.documentElement.lang || '').toLowerCase().startsWith('fr')) {
    signals.push({ id: 'no-company-id', label: "Aucun numéro SIRET/RCS/TVA visible sur la page", scam: 5, dropship: 5 });
  }
  if (!TERMS.test(all)) {
    signals.push({ id: 'no-terms', label: 'Pas de conditions générales de vente', scam: 10, dropship: 5 });
  }
  if (!CONTACT.test(links)) {
    signals.push({ id: 'no-contact', label: 'Aucun lien de contact', scam: 10, dropship: 0 });
  }
  if (!RETURNS.test(all)) {
    signals.push({ id: 'no-returns', label: 'Aucune politique de retour ou de remboursement', scam: 10, dropship: 0 });
  }
  const email = all.match(FREE_EMAIL);
  if (email) {
    signals.push({ id: 'free-email', label: 'Adresse de contact gratuite (Gmail, Hotmail…) au lieu d’une adresse professionnelle', detail: email[0], scam: 15, dropship: 5 });
  }
  return signals;
}
