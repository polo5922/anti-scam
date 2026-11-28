<div align="center">

<img src="public/icon/128.png" width="80" alt="" />

# Anti-Scam

**Repérez les boutiques d'arnaque et de dropshipping avant d'acheter.**

Extension pour Chrome et Firefox qui analyse chaque boutique en ligne visitée, calcule en temps réel un score d'arnaque et un score de dropshipping, et vous prévient directement sur la page.

[**Télécharger la dernière version**](https://github.com/polo5922/anti-scam/releases/latest) · [Installation](#installation) · [Ce qui est détecté](#ce-qui-est-détecté) · [Vie privée](#vie-privée)

<img src="docs/screenshots/banner-light.png" width="820" alt="Carte d'alerte Anti-Scam affichée sur une fausse boutique de dropshipping" />

</div>

## En bref

- **Alerte sur la page** : une carte discrète apparaît en haut à droite quand une boutique est suspecte, avec les principales raisons. Elle se ferme d'un clic.
- **Badge sur l'icône** : le score s'affiche sur l'icône de l'extension (`OK` en vert, score en orange ou en rouge).
- **Popup détaillé** : deux scores sur 100, la liste complète des indices avec leur poids, et une comparaison de prix avec AliExpress.
- **Comparaison de prix** : le produit est recherché sur AliExpress, avec des liens vers Temu, Google Shopping et Google Lens.
- **Aucun compte, aucun serveur** : toute l'analyse se fait dans votre navigateur.
- **Thèmes clair et sombre**, qui suivent ceux du système.

## Aperçu

| Boutique suspecte | Boutique fiable | Thème sombre | Réglages |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/popup-danger.png" width="200" alt="Popup en danger" /> | <img src="docs/screenshots/popup-ok.png" width="200" alt="Popup sur un site fiable" /> | <img src="docs/screenshots/popup-dark.png" width="200" alt="Popup en thème sombre" /> | <img src="docs/screenshots/settings.png" width="200" alt="Réglages" /> |

<details>
<summary>La carte d'alerte en thème sombre</summary>

<img src="docs/screenshots/banner-dark.png" width="820" alt="Carte d'alerte en thème sombre" />

</details>

## Installation

Les extensions sont publiées dans les [Releases](https://github.com/polo5922/anti-scam/releases/latest), en attendant leur arrivée sur les stores officiels.

### Chrome, Edge, Brave, Opera

1. Téléchargez `anti-scam-x.y.z-chrome.zip` et **décompressez-le** dans un dossier que vous garderez (ne le supprimez pas ensuite).
2. Ouvrez `chrome://extensions` (ou `edge://extensions`).
3. Activez le **Mode développeur** (en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier décompressé.
5. Épinglez l'icône Anti-Scam dans la barre d'outils pour voir le badge.

### Firefox

1. Téléchargez `anti-scam-x.y.z-firefox.zip`.
2. Ouvrez `about:debugging#/runtime/this-firefox`.
3. Cliquez sur **Charger un module complémentaire temporaire…** et sélectionnez le fichier zip.

> Firefox retire les modules temporaires à sa fermeture. Pour une installation permanente, il faudra attendre la version signée publiée sur addons.mozilla.org (ou utiliser Firefox Developer Edition avec `xpinstall.signatures.required` à `false`).

## Ce qui est détecté

Chaque indice ajoute des points à l'un des deux scores, ou aux deux : **arnaque** et **dropshipping** (100 au maximum chacun).

| Niveau | Score | Affichage |
| --- | --- | --- |
| Fiable | moins de 30 | badge vert `OK`, pas d'alerte |
| Prudence | de 30 à 59 | badge orange, alerte (selon vos réglages) |
| Danger | 60 et plus | badge rouge, alerte |

| Catégorie | Exemples d'indices |
| --- | --- |
| **Nom de domaine** | domaine créé il y a moins de 30 jours ou de 6 mois (via RDAP), extension à risque (`.shop`, `.store`, `.top`…), nom de marque associé à « outlet » ou « promo » |
| **Comptes à rebours** | timer d'urgence sur la page, **timer qui repart à zéro** quand on recharge la page ou qui redémarre tout seul |
| **Fausses promotions** | réductions extrêmes (-70 %), quasiment tout le catalogue en promotion, « plus que 3 en stock », « 27 personnes regardent ce produit », notifications « Marie de Lyon vient d'acheter » |
| **Dropshipping** | boutique Shopify, applications de dropshipping (DSers, Zendrop, CJ…), avis importés d'AliExpress, images hébergées chez AliExpress, livraison en 7 à 20 jours |
| **Transparence** | pas de mentions légales, de SIRET, de CGV, de contact ou de politique de retour, adresse Gmail ou Hotmail |
| **Prix** | même produit beaucoup moins cher sur AliExpress (ce critère ne pèse lourd que si d'autres indices de dropshipping le confirment) |

Les grands sites marchands connus (Amazon, Fnac, Cdiscount…) ne sont jamais analysés. Vous pouvez aussi ignorer n'importe quel site depuis la carte d'alerte ou le popup.

## Réglages

Accessibles par la roue dentée du popup :

- activer ou désactiver l'analyse automatique ;
- activer ou désactiver la comparaison de prix avec AliExpress ;
- choisir quand l'alerte apparaît : dès **Prudence** (30 et plus) ou seulement en **Danger** (60 et plus) ;
- gérer la liste des sites ignorés.

## Vie privée

Anti-Scam fonctionne sans serveur et sans compte. La page est analysée localement ; seules deux informations quittent votre navigateur :

- le **nom de domaine**, envoyé à [rdap.org](https://rdap.org) pour connaître sa date de création ;
- le **titre du produit**, envoyé à AliExpress pour comparer les prix (désactivable dans les réglages).

Les résultats sont mis en cache 24 h sur votre ordinateur.

## Limites

Anti-Scam donne une **estimation**, pas une certitude : une boutique honnête peut cumuler quelques indices, et une arnaque soignée peut passer entre les mailles. La comparaison AliExpress repose sur la page de recherche du site et peut cesser de fonctionner si AliExpress la modifie. Les dates de création de domaine ne sont pas disponibles pour toutes les extensions.

## Développement

Projet [WXT](https://wxt.dev) + React + TypeScript.

```powershell
pnpm install
pnpm dev              # lance Chrome avec l'extension (rechargement à chaud)
pnpm test             # tests Vitest des détecteurs
pnpm compile          # vérification des types
pnpm build            # build Chrome (.output/chrome-mv3)
pnpm build:firefox    # build Firefox (.output/firefox-mv2)
pnpm zip              # zip Chrome
pnpm zip:firefox      # zip Firefox (+ zip des sources pour addons.mozilla.org)
```

Pour tester sur une fausse boutique, servez les pages d'exemple puis ouvrez `http://localhost:8765/fake-dropship.html` :

```powershell
npx serve tests/fixtures -l 8765
```

```
entrypoints/
  background.ts        scores, âge du domaine, comparaison de prix, badge
  content/             analyse de la page et carte d'alerte (Shadow DOM)
  popup/               popup et réglages
lib/
  detectors/           un fichier par famille d'indices
  scoring.ts           calcul des scores et des niveaux
  ui/                  icônes, jauge circulaire, textes partagés
tests/                 tests et pages d'exemple (fausse boutique, vraie boutique)
```
