import type { Signal } from '../types';
import { pageText } from '../text';

/*
 * Chaque rubrique est cherchée dans le texte des liens, leur adresse (/policies/refund-policy, /impressum…)
 * et le texte de la page, en français, anglais, allemand, espagnol, italien, néerlandais et portugais.
 */

/** Mentions légales / éditeur du site. */
const LEGAL = new RegExp(
  [
    'mentions? l[ée]gales?', 'informations? l[ée]gales?', 'legal (?:notice|information|info|disclosure)', '\\blegal\\b', '\\bimprint\\b',
    'impressum', 'aviso legal', 'nota legal', 'informaci[óo]n legal', 'note legali', 'informazioni legali', 'colofon',
    'juridische informatie', 'informa[çc][õo]es legais', 'avisos? lega(?:l|is)',
    '/(?:pages/)?(?:legal|mentions-legales|impressum|imprint|aviso-legal|note-legali|colofon)\\b',
  ].join('|'),
  'i',
);

/** Politique de confidentialité / RGPD. */
const PRIVACY = new RegExp(
  [
    'confidentialit[ée]', 'vie priv[ée]e', 'donn[ée]es personnelles', '\\brgpd\\b', '\\bgdpr\\b', 'privacy', 'datenschutz',
    'privacidad', 'protecci[óo]n de datos', 'riservatezza', 'privacybeleid', 'privacyverklaring', 'privacidade',
    'prote[çc][ãa]o de dados', 'politique (?:de )?cookies', 'cookie policy',
    '/(?:policies/)?(?:privacy|datenschutz|privacidad|confidentialite)',
  ].join('|'),
  'i',
);

/** Conditions générales de vente / d'utilisation. */
const TERMS = new RegExp(
  [
    '\\bcg[vu]\\b', 'conditions g[ée]n[ée]rales', "conditions d['’ ]utilisation", 'conditions de vente', 'terms (?:of (?:service|sale|use)|(?:and|&) conditions)',
    '\\bt ?& ?cs?\\b', '\\bagb\\b', 'allgemeine gesch[äa]ftsbedingungen', 'nutzungsbedingungen', 'condiciones (?:generales|de (?:venta|uso))',
    't[ée]rminos (?:y condiciones|de (?:uso|servicio))', 'condizioni (?:generali|di vendita|d[\'’]uso)', 'termini e condizioni',
    'algemene voorwaarden', 'termos (?:e condi[çc][õo]es|de (?:uso|servi[çc]o))', 'condi[çc][õo]es gerais',
    '/(?:policies/)?(?:terms|cgv|cgu|agb|conditions)',
  ].join('|'),
  'i',
);

/** Retours, remboursements, droit de rétractation. */
const RETURNS = new RegExp(
  [
    // « returns » au pluriel seulement : « Return to collection » n'est pas une politique de retour.
    'retours?\\b', 'rembours', 'r[ée]tractation', '\\breturns\\b', 'return policy', 'refund', '\\bexchanges?\\b', 'money.back',
    'widerruf', 'r[üu]ckgabe', 'r[üu]cksendung', 'umtausch', 'erstattung',
    'devoluci[óo]n', 'devoluciones', 'reembolso', 'desistimiento', '\\bres[oi]\\b', 'rimbors', 'recesso',
    'retourneren', 'herroeping', 'terugbetaling', 'devolu[çc][ãa]o', 'devolu[çc][õo]es',
    '/(?:policies/)?(?:refund|returns?|retours?|widerruf|devoluciones|resi)',
  ].join('|'),
  'i',
);

const CONTACT = new RegExp(
  [
    'contact', 'kontakt', 'contacto', 'contatti', 'contato', 'nous [ée]crire', 'service client', 'customer (?:service|care)',
    '\\bsupport\\b', '\\bhelp\\b', '\\baide\\b', 'hilfe', 'kundenservice', 'ayuda', 'atenci[óo]n al cliente', 'assistenza',
    'klantenservice', 'atendimento', 'mailto:', 'tel:',
  ].join('|'),
  'i',
);

/** Identifiants d'entreprise (registre, TVA) dans plusieurs pays. */
const COMPANY_ID = new RegExp(
  [
    '\\bsiret\\b', '\\bsiren\\b', '\\brcs\\b', 'n° ?tva', 'tva intracom', '\\bvat (?:number|no|id|reg)', 'company (?:number|no|reg)',
    'registered in (?:england|scotland|wales|ireland)', 'registered office', 'companies house',
    'ust-?id', 'umsatzsteuer', 'handelsregister', '\\bhrb\\b', 'registro mercantil', '\\bcif\\b', 'partita iva', '\\bp\\. ?iva\\b',
    '\\bkvk\\b', 'btw-?(?:nummer|nr)', '\\bnipc\\b', '\\babn\\b',
  ].join('|'),
  'i',
);

const FREE_EMAIL = /[a-z0-9._%+-]+@(?:gmail|hotmail|outlook|yahoo|icloud|proton(?:mail)?|gmx|aol|live)\.[a-z.]{2,6}/i;

/** Texte, adresse et libellé accessible de chaque lien, plus les liens <link rel="privacy-policy|terms-of-service">. */
function linksText(doc: Document): string {
  const anchors = [...doc.querySelectorAll('a')].map(
    (a) => `${a.textContent || ''} ${a.getAttribute('href') || ''} ${a.getAttribute('aria-label') || ''} ${a.getAttribute('title') || ''}`,
  );
  const rels = [...doc.querySelectorAll('link[rel]')].map((l) => `${l.getAttribute('rel')} ${l.getAttribute('href') || ''}`);
  return [...anchors, ...rels].join(' | ');
}

/** Transparence de l'entreprise : mentions légales, confidentialité, CGV, retours, contact, identifiant société, email pro. */
export function legalSignals(doc: Document): Signal[] {
  const links = linksText(doc);
  const text = pageText(doc);
  const all = `${links} ${text}`;
  const signals: Signal[] = [];

  const french = (doc.documentElement.lang || '').toLowerCase().startsWith('fr');
  const hasLegal = LEGAL.test(all) || COMPANY_ID.test(text);
  const hasPrivacy = PRIVACY.test(all);
  const hasTerms = TERMS.test(all);

  // Les « mentions légales » sont une obligation française : ailleurs, les coordonnées de l'entreprise
  // figurent souvent dans les CGV ou la politique de confidentialité, qui suffisent.
  if (!hasLegal && (french || !(hasPrivacy && hasTerms))) {
    signals.push({ id: 'no-legal', label: "Pas de mentions légales ni d'identité de l'entreprise", scam: 20, dropship: 10 });
  } else if (french && !COMPANY_ID.test(text)) {
    signals.push({ id: 'no-company-id', label: 'Aucun numéro SIRET/RCS/TVA visible sur la page', scam: 5, dropship: 5 });
  }
  if (!hasPrivacy) {
    signals.push({ id: 'no-privacy', label: 'Pas de politique de confidentialité (RGPD)', scam: 5, dropship: 0 });
  }
  if (!hasTerms) {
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
