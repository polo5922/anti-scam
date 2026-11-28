# Journal des modifications

## 0.1.1 — 28 novembre 2026

Moins de faux positifs sur les boutiques honnêtes, notamment hors de France.

### Détection

- Mentions légales, politique de confidentialité (RGPD), CGV, politique de retour et contact reconnus en **français, anglais, allemand, espagnol, italien, néerlandais et portugais** (« Impressum », « Datenschutz », « AGB », « Widerruf », « Aviso legal », « Devoluciones », « Note legali », « Resi », « Algemene voorwaarden », « Retourneren »…).
- Ces pages sont aussi repérées par l'adresse des liens (`/policies/refund-policy`, `/impressum`, `/datenschutz`…) ; un lien `mailto:` ou `tel:` compte comme contact.
- Numéros d'entreprise étrangers reconnus : Companies House (« Registered in England », « Company No »), USt-IdNr, Partita IVA, KvK, CIF, ABN…
- Hors des sites français, des CGV et une politique de confidentialité suffisent : l'absence de « mentions légales » n'est plus signalée.
- Nouvel indice léger : pas de politique de confidentialité.
- Correction : le lien « Delivery & Returns » n'était pas reconnu comme politique de retour.

### Score

- **Indices de confiance** : un domaine de plus de 5 ans (−15) ou de 10 ans (−25) fait baisser le score. Ils apparaissent en vert dans le popup.
- La comparaison AliExpress est ignorée au-delà d'un écart de ×15 (la recherche a trouvé un autre produit) ; le popup l'indique.
- Un surprix AliExpress n'est plus « confirmé » par de simples promotions ou par Shopify, seulement par de vrais indices de dropshipping (outil d'import, avis importés, images AliExpress, livraison longue).

### Firefox

- Le manifeste déclare la collecte de données exigée par addons.mozilla.org (nom de domaine et titre du produit).

## 0.1.0 — 28 novembre 2026

Première version : score d'arnaque et de dropshipping en temps réel, carte d'alerte sur la page, badge, popup détaillé avec comparaison de prix, réglages, thèmes clair et sombre.
