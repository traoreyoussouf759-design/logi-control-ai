# LogiControl AI

Application de contrôle logistique : suivi des camions, contrôle des livraisons, détection des doublons et préparation de l'analyse des factures.

## État actuel

- Démonstrateur web HTML/CSS/JavaScript.
- Les données créées hors connexion restent dans le navigateur (localStorage). Les opérations chargées ou synchronisées explicitement sont partagées dans l'espace Supabase sélectionné.
- Un premier module de langue est présent dans lang.js. La couverture des traductions doit encore être vérifiée et complétée.
- Une première interface de connexion/inscription Supabase et de sélection/création d'espace est présente sur la branche de développement (configurée sur le projet de test). Les invitations et la gestion des membres restent à développer.
- L'import Excel/CSV est disponible. Les nouvelles lignes peuvent être envoyées explicitement vers un espace Supabase ; le chargement depuis un espace remplace la liste locale après confirmation. Les modifications et suppressions des lignes déjà synchronisées sont répercutées en ligne, sous réserve des permissions RLS et du rôle du membre.
- Le socle de base de données multi-entreprise est préparé dans supabase/schema.sql.
- Le module documentaire de la branche de développement permet aux membres autorisés de déposer, consulter et, pour les rôles owner/admin/manager, supprimer les fichiers d'un espace dans le bucket privé `logistics-documents`. Formats : PDF, JPG/JPEG, PNG, WEBP, CSV, XLS et XLSX ; limite : 20 Mo.
- Les métadonnées des documents sont enregistrées dans `logistics_documents` avec un statut d'extraction `pending`. Aucun OCR, lecture automatique de facture ou comparaison n'est déclenché par le dépôt. L'ouverture utilise un lien signé temporaire.

## Architecture commerciale visée

LogiControl AI évolue vers un service multi-entreprise (multi-tenant) :

- chaque entreprise possède son propre espace de travail ;
- chaque opération et chaque facture est liée à un espace via workspace_id ;
- les utilisateurs sont membres d'un ou plusieurs espaces avec un rôle : propriétaire, administrateur, responsable, opérateur ou lecteur ;
- les règles de sécurité Supabase Row Level Security (RLS) isolent les données entre entreprises ;
- les fichiers de factures devront être conservés dans un espace de stockage privé.

## Vision complète du produit

La vision détaillée des modules, dépendances, règles de sécurité et phases de réalisation est décrite dans [docs/vision-produit.md](docs/vision-produit.md). Elle couvre la carte, le trafic, le suivi GPS, la flotte, les factures, les rapports et les abonnements/paiements.

## Déploiement de la fondation durcie

Consulter [docs/DEPLOIEMENT_PHASE1.md](docs/DEPLOIEMENT_PHASE1.md) pour l'ordre d'application des migrations. Le périmètre documentaire est décrit dans [docs/controle-documentaire.md](docs/controle-documentaire.md). Le moteur de comparaison initial est dans `supabase/functions/compare-logistics-documents/index.ts`. Le plan de recette sécurité et métier est dans [docs/plan-tests-avant-production.md](docs/plan-tests-avant-production.md). Le module d'import opérations est dans `import.js`.

## Prochaines étapes techniques

1. Effectuer un test navigateur réel du dépôt, de l'ouverture et de la suppression avec des comptes de test.
2. Vérifier les permissions avec plusieurs rôles et confirmer qu'un membre d'un autre espace ne peut pas lire les fichiers.
3. Ajouter l'extraction OCR/IA côté serveur, avec provenance page/champ et validation humaine.
4. Connecter ensuite l'interface au moteur de comparaison documentaire déjà préparé et déployé uniquement sur le projet de test.
5. Compléter les tests de sécurité, les conflits d'édition et la gestion des membres avant toute mise en production.

**Important :** le schéma SQL est une fondation technique, pas une application multi-entreprise déjà opérationnelle. Tant que l'authentification, la connexion de l'interface et les tests de sécurité ne sont pas terminés, ne pas y déposer de données réelles ou confidentielles.
