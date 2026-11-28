# Politique de confidentialité — Anti-Scam

*Dernière mise à jour : 28 novembre 2026*

Anti-Scam est une extension de navigateur qui estime si une boutique en ligne est une arnaque ou un site de dropshipping. Elle fonctionne **sans serveur et sans compte** : l'éditeur de l'extension ne reçoit, ne stocke et ne vend aucune donnée.

## Ce que l'extension lit

Sur les pages que vous visitez, l'extension lit localement le contenu de la page (textes, prix, liens, scripts chargés) pour détecter des indices : comptes à rebours, fausses promotions, absence de mentions légales, outils de dropshipping, etc. Cette analyse a lieu entièrement dans votre navigateur.

## Ce qui quitte votre navigateur

Deux informations seulement sont envoyées, directement depuis votre navigateur, à des services tiers :

| Donnée | Destinataire | Pourquoi |
| --- | --- | --- |
| Nom de domaine du site visité (ex. `boutique-exemple.com`) | [rdap.org](https://rdap.org), service public d'annuaire des noms de domaine | Connaître la date de création du domaine |
| Titre du produit affiché sur la page | [AliExpress](https://www.aliexpress.com) (page de recherche) | Comparer le prix avec AliExpress |

La comparaison AliExpress peut être désactivée dans les réglages de l'extension. Ces requêtes ne contiennent ni identifiant, ni adresse de page complète, ni donnée personnelle. Les services tiers appliquent leur propre politique de confidentialité.

## Ce qui est stocké sur votre ordinateur

Dans le stockage local de l'extension, uniquement :

- vos réglages et la liste des sites que vous avez choisi d'ignorer ;
- les résultats d'analyse (âge du domaine, prix AliExpress), conservés 24 heures pour éviter des requêtes répétées ;
- la valeur des comptes à rebours rencontrés, pour détecter ceux qui se réinitialisent ;
- le rapport de l'onglet en cours, effacé à la fermeture de l'onglet.

Ces données ne sont jamais transmises à l'éditeur. Désinstaller l'extension les supprime.

## Ce que l'extension ne fait pas

- Aucune collecte de données personnelles, d'historique complet, de mots de passe ou de moyens de paiement.
- Aucun traçage, aucune publicité, aucune statistique d'usage.
- Aucune vente ni transmission de données à des tiers, hormis les deux requêtes décrites ci-dessus.

## Contact

Questions ou signalements : [ouvrez une issue sur GitHub](https://github.com/polo5922/anti-scam/issues).
