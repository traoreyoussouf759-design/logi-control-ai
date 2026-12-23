# Analyse documentaire — fondation V1

## Objectif

Comparer les informations déjà extraites d'une facture et d'un document de transport, puis signaler les écarts. La fondation V1 est volontairement déterministe : elle ne devine aucune valeur et ne remplace pas la validation d'un agent logistique.

## Champs pris en charge

- Facture : numéro, client, montant, devise et date du document.
- Transport : client, montant si présent, devise, matricule, date de chargement et date de livraison.
- Les dates doivent être fournies au format ISO `AAAA-MM-JJ`. Une date ambiguë n'est pas convertie.

## Contrôles

- Écart de client, matricule, montant, devise ou dates de transport : anomalie critique.
- Champs obligatoires manquants sur la facture : contrôle humain requis.
- Facture datée après le document de transport : avertissement.
- Numéro de facture répété dans le même espace de travail : doublon critique.
- Deux espaces de travail différents restent isolés lors du contrôle des doublons.

## Limites et sécurité

- Aucun OCR, lecture de PDF, appel réseau, stockage ou écriture Supabase dans cette V1.
- Le module reçoit uniquement des champs structurés fournis par une étape d'extraction ou une saisie validée.
- Une valeur absente ou illisible reste vide ; elle n'est jamais inventée.
- Les résultats sont des signaux d'aide à la décision, pas une preuve de fraude.
- Avant d'ajouter l'OCR ou la persistance, il faudra définir les autorisations, les limites de taille, la conservation des documents, la protection des données et les tests d'isolation multi-entreprise.

## Exécuter les tests

Avec Node.js 18 ou supérieur :

```bash
node --test tests/document-analysis.test.js
```
