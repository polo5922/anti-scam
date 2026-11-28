# Fiches des stores — Anti-Scam

Tout ce qu'il faut copier-coller pour publier l'extension sur le **Chrome Web Store** et sur **addons.mozilla.org (AMO)**. Les images sont dans [`store/images`](images).

| | Chrome Web Store | Firefox (AMO) |
| --- | --- | --- |
| Console | https://chrome.google.com/webstore/devconsole | https://addons.mozilla.org/developers/addon/submit/ |
| Compte | 5 $ (une fois) | gratuit |
| Fichier à envoyer | `.output/anti-scam-<version>-chrome.zip` | `.output/anti-scam-<version>-firefox.zip` + `…-sources.zip` |
| Commande | `pnpm zip` | `pnpm zip:firefox` |

---

## 1. Textes communs

### Nom

```
Anti-Scam
```

### Description courte

Chrome reprend automatiquement la `description` du manifeste (132 caractères max). Sur AMO, collez-la dans « Résumé » (250 max).

```
Détecte en temps réel les sites d'arnaque et de dropshipping.
```

Variante plus longue pour le résumé AMO (173 caractères) :

```
Repérez les boutiques d'arnaque et de dropshipping avant d'acheter : score en temps réel, alerte sur la page, comparaison de prix avec AliExpress. Sans compte, sans serveur.
```

### Description détaillée

Fonctionne telle quelle sur les deux stores (texte brut, pas de Markdown sur Chrome).

```
Vous hésitez devant une boutique inconnue trouvée sur Instagram ou TikTok ? Anti-Scam l'analyse pour vous et vous prévient si elle a de fortes chances d'être une arnaque ou un site de dropshipping qui revend 3 fois plus cher un produit AliExpress.

★ CE QUE FAIT ANTI-SCAM
• Une alerte claire, directement sur la page, avec les principales raisons.
• Un score sur l'icône de l'extension : vert, orange ou rouge.
• Un détail complet : score d'arnaque et score de dropshipping sur 100, chaque indice expliqué avec son poids.
• Une comparaison de prix : le produit est recherché sur AliExpress, avec des liens vers Temu, Google Shopping et Google Lens.

★ CE QUI EST DÉTECTÉ
• Nom de domaine créé il y a quelques jours ou quelques mois, extensions à risque (.shop, .store, .top…).
• Comptes à rebours « offre limitée » qui repartent à zéro quand on recharge la page.
• Fausses promotions : -70 % partout, « plus que 3 en stock », « 27 personnes regardent ce produit », « Marie de Lyon vient d'acheter ».
• Dropshipping : boutiques Shopify avec applications d'import (DSers, Zendrop, CJ…), avis importés d'AliExpress, images hébergées chez AliExpress, livraison en 7 à 20 jours.
• Manque de transparence : pas de mentions légales, de SIRET, de CGV, de contact ou de politique de retour, adresse Gmail ou Hotmail.
• Prix bien plus élevé que le même produit sur AliExpress.

★ RESPECT DE LA VIE PRIVÉE
• Aucun compte, aucun serveur, aucune publicité, aucun traçage.
• L'analyse se fait dans votre navigateur.
• Seuls le nom de domaine (pour connaître son âge via rdap.org) et le titre du produit (pour la comparaison AliExpress, désactivable) quittent votre navigateur.

★ RÉGLAGES
• Alerte dès le niveau « Prudence » ou seulement en « Danger ».
• Liste des sites ignorés.
• Comparaison de prix activable ou non.
• Thèmes clair et sombre automatiques.

Les grands sites marchands connus (Amazon, Fnac, Cdiscount, Zalando…) ne sont jamais signalés.

Anti-Scam donne une estimation, pas une certitude : vérifiez toujours avant de payer.

Code source : https://github.com/polo5922/anti-scam
```

### Version anglaise (facultative, pour une fiche traduite)

Nom : `Anti-Scam`

Description courte :

```
Spot scam and dropshipping stores before you buy: real-time score, on-page alert and AliExpress price check.
```

Description détaillée :

```
Not sure about an unknown store you found on Instagram or TikTok? Anti-Scam checks it for you and warns you when it is likely a scam, or a dropshipping site reselling an AliExpress product at three times the price.

★ WHAT IT DOES
• A clear alert right on the page, with the main reasons.
• A score on the extension icon: green, orange or red.
• Full details: a scam score and a dropshipping score out of 100, every signal explained.
• Price comparison: the product is searched on AliExpress, with links to Temu, Google Shopping and Google Lens.

★ WHAT IT DETECTS
• Domains registered only days or months ago, risky extensions (.shop, .store, .top…).
• "Limited offer" countdowns that restart when you reload the page.
• Fake promotions: -70% everywhere, "only 3 left", "27 people are viewing this", "Marie from Lyon just bought…".
• Dropshipping: Shopify stores with import apps (DSers, Zendrop, CJ…), reviews imported from AliExpress, images hosted on AliExpress, 7–20 day shipping.
• Lack of transparency: no legal notice, company ID, terms, contact or return policy, Gmail or Hotmail address.
• Prices far above the same product on AliExpress.

★ PRIVACY
• No account, no server, no ads, no tracking.
• Pages are analysed inside your browser.
• Only the domain name (to look up its age on rdap.org) and the product title (for the AliExpress comparison, can be turned off) leave your browser.

The interface is in French. Anti-Scam gives an estimate, not a certainty: always double-check before paying.

Source code: https://github.com/polo5922/anti-scam
```

### Liens

| Champ | Valeur |
| --- | --- |
| Site / page d'accueil | `https://github.com/polo5922/anti-scam` |
| Assistance | `https://github.com/polo5922/anti-scam/issues` |
| Politique de confidentialité | `https://github.com/polo5922/anti-scam/blob/main/PRIVACY.md` |

---

## 2. Chrome Web Store

### Onglet « Fiche Play Store » (Store listing)

| Champ | Valeur |
| --- | --- |
| Langue principale | Français |
| Catégorie | **Shopping** (Achats) |
| Icône 128×128 | [`images/icon-128.png`](images/icon-128.png) |
| Vignette promotionnelle 440×280 (obligatoire) | [`images/promo-small-440x280.png`](images/promo-small-440x280.png) |
| Vignette promotionnelle de grande taille 1400×560 (facultative) | [`images/promo-marquee-1400x560.png`](images/promo-marquee-1400x560.png) |
| Captures d'écran 1280×800 (1 à 5) | les 5 fichiers `images/screenshot-*.png`, dans l'ordre |
| Vidéo YouTube | facultative |

### Onglet « Pratiques de confidentialité » (Privacy practices)

**Objectif unique (Single purpose)**

```
Évaluer si la boutique en ligne visitée est probablement une arnaque ou un site de dropshipping, et en avertir l'utilisateur.
```

**Justification des autorisations**

| Autorisation | Justification à coller |
| --- | --- |
| `storage` | `Enregistre les réglages de l'utilisateur, la liste des sites ignorés, le rapport d'analyse de l'onglet en cours et un cache de 24 h (âge du domaine, prix AliExpress) pour éviter des requêtes répétées.` |
| `tabs` | `Lit l'adresse de l'onglet actif pour afficher son rapport dans le popup, met à jour le badge de chaque onglet et efface le rapport quand l'onglet change de page ou se ferme.` |
| Autorisations d'hôte (`<all_urls>`) | `L'extension doit analyser localement le contenu de n'importe quelle boutique en ligne visitée (comptes à rebours, promotions, mentions légales, outils de dropshipping) et y afficher une alerte. Aucune donnée de page n'est envoyée à l'éditeur.` |
| Autorisations d'hôte (`rdap.org`) | `Interroge l'annuaire public RDAP avec le seul nom de domaine visité pour connaître sa date de création : un domaine très récent est un indice fort d'arnaque.` |
| Autorisations d'hôte (`aliexpress.com`) | `Recherche le titre du produit sur AliExpress pour comparer son prix avec celui de la boutique visitée (désactivable dans les réglages).` |
| Code distant | `Non, je n'utilise pas de code distant.` |

**Utilisation des données**

Cochez :

- **Historique Web** (le nom de domaine visité est envoyé à rdap.org) ;
- **Contenu du site Web** (le titre du produit est envoyé à AliExpress).

Puis cochez les trois certifications :

- je ne vends pas et ne transfère pas les données utilisateur à des tiers, en dehors des cas d'utilisation approuvés ;
- je n'utilise pas et ne transfère pas les données utilisateur à des fins sans rapport avec l'objectif unique de mon article ;
- je n'utilise pas et ne transfère pas les données utilisateur pour déterminer la solvabilité ou à des fins de prêt.

URL de la politique de confidentialité : `https://github.com/polo5922/anti-scam/blob/main/PRIVACY.md`

### Onglet « Distribution »

- Visibilité : **Public**.
- Régions : toutes (ou France, Belgique, Suisse, Canada, Luxembourg si vous voulez commencer par la francophonie).
- Prix : gratuit.

> L'autorisation `<all_urls>` entraîne un examen plus approfondi : comptez quelques jours. Des justifications précises, comme ci-dessus, évitent la plupart des refus.

---

## 3. Firefox (addons.mozilla.org)

### Envoi

1. « Soumettre un nouveau module » → **Sur ce site** (listé sur AMO).
2. Envoyez `anti-scam-<version>-firefox.zip`.
3. À la question « Faut-il fournir le code source ? » répondez **Oui** (le code est compilé par Vite) et envoyez `anti-scam-<version>-sources.zip`.

### Fiche

| Champ | Valeur |
| --- | --- |
| Nom | `Anti-Scam` |
| URL du module | `anti-scam` |
| Résumé | la variante longue ci-dessus |
| Description | la description détaillée ci-dessus |
| Catégories (2 max) | **Shopping** et **Confidentialité et sécurité** |
| Tags | `shopping`, `security`, `privacy`, `anti-scam`, `dropshipping` |
| Ce module est-il expérimental ? | Non |
| Nécessite un paiement ? | Non |
| Adresse e-mail d'assistance | votre adresse (non publique si vous préférez) |
| Site d'assistance | `https://github.com/polo5922/anti-scam/issues` |
| Page d'accueil | `https://github.com/polo5922/anti-scam` |
| Licence | à choisir (MIT si vous voulez autoriser la réutilisation du code ; « Tous droits réservés » sinon) |
| Politique de confidentialité | collez le contenu de [`PRIVACY.md`](../PRIVACY.md) |
| Icône | prise dans le manifeste (ou [`images/icon-128.png`](images/icon-128.png)) |
| Captures d'écran | les 5 fichiers `images/screenshot-*.png` (1280×800, format recommandé par AMO) |

### Collecte de données

Le manifeste Firefox déclare déjà `data_collection_permissions: { required: ["browsingActivity", "websiteContent"] }` : Firefox l'affiche à l'installation et AMO le reprend sur la fiche. Rien à ajouter.

### Notes pour les relecteurs (Notes to reviewer)

```
Build reproducible from the attached sources zip:

Requirements: Node.js 24 (tested with 24.11.1), pnpm 10 (tested with 10.23.0), any OS.

  pnpm install --frozen-lockfile
  pnpm zip:firefox

The built add-on is written to .output/firefox-mv2 and zipped as .output/anti-scam-<version>-firefox.zip.
Framework: WXT 0.21 + React 19 + TypeScript, bundled with Vite. No remote code, no obfuscation.

Network requests (both from the background script):
- https://rdap.org/domain/<domain> — registration date of the visited domain (domain name only).
- https://www.aliexpress.com/w/wholesale-<product title>.html — price comparison (can be disabled in settings).

Test page: run `npx serve tests/fixtures -l 8765` and open http://localhost:8765/fake-dropship.html — the alert card appears after a few seconds.
```

---

## 4. Images fournies

| Fichier | Taille | Usage |
| --- | --- | --- |
| `icon-128.png` | 128×128 | icône du store Chrome (zone utile 96 px + marge transparente) |
| `promo-small-440x280.png` | 440×280 | vignette Chrome (obligatoire) |
| `promo-marquee-1400x560.png` | 1400×560 | grande bannière Chrome (facultative, nécessaire pour être mis en avant) |
| `screenshot-1-alerte.png` | 1280×800 | l'alerte sur une boutique suspecte |
| `screenshot-2-indices.png` | 1280×800 | le détail des indices |
| `screenshot-3-prix.png` | 1280×800 | la comparaison de prix |
| `screenshot-4-verdict.png` | 1280×800 | boutique fiable et boutique suspecte côte à côte |
| `screenshot-5-reglages.png` | 1280×800 | réglages et thème sombre |

## 5. Avant chaque nouvelle version

1. Augmentez `version` dans `package.json`.
2. `pnpm test`, puis `pnpm zip` et `pnpm zip:firefox`.
3. Chrome : « Package » → « Importer un nouveau package ». Firefox : « Nouvelle version », avec le zip des sources.
4. Publiez les mêmes zips dans une release GitHub.
