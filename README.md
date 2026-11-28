# Anti-Scam

Extension Chrome (Manifest V3, [WXT](https://wxt.dev) + React + TypeScript) qui évalue en temps réel si une boutique en ligne est probablement une **arnaque** ou un site de **dropshipping**, et prévient l'utilisateur :

- **bannière** en haut de la page (Shadow DOM, n'interfère pas avec le site) ;
- **badge** sur l'icône (score coloré vert / orange / rouge) ;
- **popup** détaillée : deux scores, chaque indice avec son poids, liens de comparaison de prix, réglages.

## Indices analysés

| Détecteur | Fichier | Exemples |
| --- | --- | --- |
| Domaine | `lib/detectors/domain.ts` | âge via RDAP, TLD à risque (.shop, .store…), marque + « outlet » dans le domaine |
| Timers | `lib/detectors/timers.ts` | comptes à rebours, **réinitialisation au rechargement**, redémarrage automatique |
| Fausses promos | `lib/detectors/promotions.ts` | -70 %, prix barrés partout, « plus que 3 en stock », « 27 personnes regardent », « Marie vient d'acheter » |
| Dropshipping | `lib/detectors/dropshipping.ts` | Shopify, DSers/Zendrop/CJ…, avis importés, images alicdn, livraison 7-20 jours |
| Transparence | `lib/detectors/legal.ts` | mentions légales, CGV, contact, SIRET, email Gmail |
| Prix | `lib/detectors/priceCompare.ts` | recherche du produit sur AliExpress, ratio de prix (fort seulement si d'autres indices le confirment) |

Les poids sont additionnés par catégorie (plafond 100) dans `lib/scoring.ts` : < 30 OK, 30-59 prudence, ≥ 60 danger.

Aucun serveur : seuls le nom de domaine (vers rdap.org) et le titre du produit (vers aliexpress.com) quittent le navigateur. Les grands sites connus (`lib/trustedSites.ts`) et les sites ignorés par l'utilisateur ne sont jamais analysés.

## Développement

```powershell
pnpm install
pnpm dev        # ouvre Chrome avec l'extension chargée (rechargement à chaud)
pnpm test       # tests Vitest des détecteurs (pages d'exemple dans tests/fixtures)
pnpm build      # build de production dans .output/chrome-mv3
pnpm zip        # archive prête pour le Chrome Web Store
```

Pour l'installer à la main : `chrome://extensions` → mode développeur → « Charger l'extension non empaquetée » → dossier `.output/chrome-mv3`.

Page de test : `tests/fixtures/fake-dropship.html` simule une boutique de dropshipping (timer qui repart à 15 min, fausses notifications, etc.).
