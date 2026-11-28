/** Un indice détecté sur la page, avec son poids pour chaque catégorie de risque. */
export interface Signal {
  id: string;
  label: string;
  detail?: string;
  /** Poids pour le score « arnaque » (négatif pour un indice de confiance). */
  scam: number;
  /** Poids pour le score « dropshipping » (négatif pour un indice de confiance). */
  dropship: number;
}

export type Level = 'ok' | 'warning' | 'danger';

export interface ProductInfo {
  title?: string;
  price?: number;
  currency?: string;
  image?: string;
}

export interface PriceComparison {
  source: 'aliexpress';
  searchUrl: string;
  /** Prix de référence AliExpress (médiane des moins chers), si trouvé. */
  referencePrice?: number;
  currency?: string;
  /** Prix du site / prix AliExpress. */
  ratio?: number;
}

/** Ce que le content script envoie au background. */
export interface PageAnalysis {
  url: string;
  hostname: string;
  signals: Signal[];
  product?: ProductInfo;
}

/** Rapport final affiché (badge, bannière, popup). */
export interface Report {
  url: string;
  hostname: string;
  signals: Signal[];
  scamScore: number;
  dropshipScore: number;
  level: Level;
  product?: ProductInfo;
  comparison?: PriceComparison;
  domainAgeDays?: number;
  analyzedAt: number;
}

export interface Settings {
  enabled: boolean;
  /** Niveau minimum pour afficher la bannière sur la page. */
  bannerLevel: Exclude<Level, 'ok'>;
  priceCompare: boolean;
}
