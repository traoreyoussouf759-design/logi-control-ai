# Architecture — normalisation des valeurs documentaires

## Objectif

Préparer les valeurs extraites des factures, documents de transport, documents douaniers et pièces d'entrepôt à des contrôles fiables, sans détruire la valeur source ni inventer de donnée.

## Contrat actuel

Le module partagé `supabase/functions/_shared/normalize-document-values.ts` fournit trois fonctions pures :

- `normalizeDateToIso` : convertit une date vers `YYYY-MM-DD`. Les formats non ISO exigent un ordre explicite DMY, MDY ou YMD. Une date impossible ou ambiguë renvoie `null`.
- `normalizeDecimalString` : normalise un nombre en chaîne décimale canonique sans utiliser de flottant binaire, sans arrondi et avec séparateurs décimaux/de groupement explicitement déclarés.
- `normalizeCurrencyCode` : normalise la casse et vérifie la forme de trois lettres. Cette vérification syntaxique ne certifie pas à elle seule que le code est une devise ISO valide.

## Règles obligatoires

1. Conserver la valeur OCR brute dans `raw_value`.
2. Stocker la valeur normalisée séparément dans `normalized_value`.
3. Ne jamais déduire automatiquement l'ordre d'une date ambiguë.
4. Ne jamais deviner le séparateur décimal ou le séparateur des milliers.
5. Ne jamais convertir une devise ou une unité sans règle explicite, traçable et validée.
6. Une valeur non interprétable reste non normalisée et doit être proposée à la revue humaine.
7. La normalisation ne constitue ni une validation juridique ni une preuve d'authenticité.

## Tests prévus

Le fichier `normalize-document-values.test.ts` couvre les dates ISO et les ordres explicites, les dates impossibles, les montants avec séparateurs différents, les groupements irréguliers, la conservation de la précision décimale et la forme des codes devise.

## Étape suivante

Relier ces fonctions au pipeline d'extraction après validation des tests dans l'environnement Deno du dépôt. Ajouter ensuite des règles versionnées par pays et par entreprise pour les formats locaux, puis des conversions d'unités et de devises uniquement lorsque les paramètres de référence sont explicites.

## Limites de réalisation

Cette architecture est du code partagé pur. Elle ne modifie aucune table Supabase, ne traite aucun document réel, ne contacte aucun fournisseur OCR et n'est pas déployée.
