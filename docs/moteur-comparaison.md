# Moteur de comparaison documentaire — phase initiale

## Fonction
`supabase/functions/compare-logistics-documents/index.ts` fournit un premier moteur déterministe qui compare jusqu'à 20 documents d'un même espace de travail.

Il compare les champs disponibles : références d'expédition/transport, numéros de documents, devise, montants déclarés, poids brut/net, colis, quantités, expéditeur, destinataire, origine, destination et immatriculation.

## Déploiement
1. Installer/mettre à jour Supabase CLI.
2. Vérifier le projet de test et les migrations SQL.
3. Déployer : `supabase functions deploy compare-logistics-documents`.
4. L'Edge Function utilise le JWT de l'utilisateur et la clé publishable/anon côté serveur. Aucune clé service_role n'est utilisée.
5. Appeler en POST avec `workspace_id` et 2 à 20 `document_ids`, avec l'en-tête Authorization Bearer du membre connecté.

## Limites
- Le moteur ne réalise pas d'OCR et ne lit pas les PDF/images.
- Les champs doivent être préalablement extraits et enregistrés dans `extracted_fields` ou les colonnes structurées.
- Les champs absents sont ignorés ; aucune valeur n'est devinée.
- Les différences sont des alertes à examiner, pas une preuve de fraude ni une déclaration d'invalidité.
- Les règles génériques ne remplacent pas les règles métier propres à chaque document et pays.
- Tester les autorisations, les types de données et les faux positifs avec des dossiers anonymisés avant production.
