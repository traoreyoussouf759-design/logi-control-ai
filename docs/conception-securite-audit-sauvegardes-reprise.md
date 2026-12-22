# Conception de la sécurité, de l'audit et de la résilience

**Statut :** conception fonctionnelle et technique — aucune migration SQL ni modification Supabase  
**Branche cible :** `architecture/universal-core-plan`

## 1. Objectifs de sécurité

Protéger les données, documents et opérations de chaque organisation, assurer la traçabilité des actions sensibles et préparer une reprise fiable après incident. La sécurité doit être appliquée dans l'interface, les API, la base de données, le stockage de fichiers et les traitements asynchrones.

Principes :
- refus par défaut et privilèges minimaux;
- isolation stricte entre workspaces;
- contrôle serveur de chaque action;
- séparation des tâches sensibles;
- traçabilité sans journaliser de secrets;
- sauvegardes indépendantes et restauration testée;
- évolutions additives et réversibles autant que possible.

## 2. Identité et authentification

Prévoir :
- authentification via le fournisseur d'identité retenu;
- confirmation d'adresse et récupération de compte sécurisée;
- MFA pour les rôles sensibles et les administrateurs;
- gestion des sessions et révocation des sessions compromises;
- politique de mot de passe et protection contre les tentatives répétées;
- processus contrôlé de départ d'un collaborateur;
- comptes de service distincts des comptes humains.

L'authentification confirme qui est connecté; elle ne donne pas à elle seule le droit d'accéder à une entreprise ou à une fonction.

## 3. Autorisation et isolation multi-entreprises

Chaque requête doit vérifier :
1. l'identité active;
2. l'appartenance au workspace;
3. le rôle et les permissions;
4. le périmètre établissement, le cas échéant;
5. le statut de l'objet et les règles de séparation des tâches.

Règles :
- RLS activée et testée sur chaque table exposée;
- politiques explicites pour SELECT, INSERT, UPDATE et DELETE;
- contrôles équivalents sur Storage, fonctions RPC, vues et tâches asynchrones;
- pas de confiance dans un filtre appliqué uniquement par le navigateur;
- aucune clé service_role ou secret dans le client;
- fonctions SECURITY DEFINER limitées, avec search_path maîtrisé, droits EXECUTE minimaux et revue de leur corps;
- tests négatifs systématiques entre workspaces et établissements.

Les rôles existants restent inchangés dans la phase de conception. Les permissions détaillées seront mises en œuvre par migration additive après audit et sauvegarde.

## 4. Séparation des tâches

Pour les opérations à risque, prévoir des règles configurables telles que :
- l'auteur d'un paiement ne peut pas l'approuver seul au-delà d'un seuil;
- l'auteur d'une écriture sensible ne peut pas effectuer seul sa validation;
- les modifications de coordonnées bancaires exigent une validation renforcée;
- les corrections de stock et suppressions de documents sont auditées;
- les actions d'administration et d'accès aux données RH sont limitées.

Les seuils, exceptions et approbateurs dépendent du pays et de l'organisation. Toute exception doit être justifiée et journalisée.

## 5. Journal d'audit

Événements à tracer selon leur sensibilité :
- connexion, déconnexion, échec répété et changement de sécurité;
- invitation, ajout, retrait et changement de rôle;
- création, modification, validation, annulation et archivage d'objets métier;
- accès, téléchargement, partage et suppression de documents sensibles;
- export de données;
- changement de configuration, de permissions ou de modules;
- exécution et échec de tâches automatisées;
- restauration ou intervention administrative.

Chaque événement devrait contenir :
- identifiant d'événement;
- horodatage UTC;
- workspace et établissement si applicable;
- acteur humain ou service;
- action et type d'objet;
- identifiant de l'objet;
- résultat et motif, si pertinent;
- identifiant de corrélation;
- métadonnées minimales non sensibles.

Ne pas stocker mots de passe, jetons, clés, contenu intégral de documents ou données personnelles inutiles dans les journaux. Prévoir une protection contre l'altération et une politique de rétention adaptée.

## 6. Sécurité des documents et Storage

- buckets privés par défaut;
- politiques d'accès basées sur le workspace, les permissions et la catégorie;
- chemins de stockage générés par le serveur;
- URL signées courtes, uniquement après autorisation;
- limites de taille et types autorisés;
- contrôle MIME réel et analyse antimalware lorsque disponible;
- aucun lien public permanent pour les documents confidentiels;
- journalisation des consultations et téléchargements sensibles;
- sauvegarde distincte des objets Storage et de leurs métadonnées;
- vérification de l'intégrité et test de restauration des fichiers.

Une sauvegarde de la base PostgreSQL ne sauvegarde pas le contenu binaire des buckets Storage. Les deux volets sont obligatoires.

## 7. Secrets et intégrations

- secrets conservés dans un gestionnaire sécurisé ou les secrets serveur du fournisseur;
- clés séparées entre développement, test et production;
- rotation et révocation documentées;
- aucune clé privée dans Git, le code client ou les journaux;
- accès OAuth limités aux scopes nécessaires;
- webhooks authentifiés, signés si possible, horodatés et protégés contre le rejeu;
- Make, n8n, OCR, cartographie et IA utilisent des identifiants dédiés et des permissions minimales;
- revue des données transmises à chaque prestataire externe.

## 8. Sauvegardes et reprise après incident

### Périmètre à sauvegarder
1. base PostgreSQL de production;
2. base PostgreSQL de test;
3. objets binaires de chaque bucket Storage;
4. code source et documentation Git;
5. configurations nécessaires à la reconstruction, sans secrets en clair;
6. schémas, politiques RLS, fonctions, migrations et paramètres d'intégration.

### Stratégie
- définir fréquence et rétention selon criticité, volume, coût et plan fournisseur;
- conserver des copies indépendantes du projet principal;
- protéger les archives par chiffrement et accès restreint;
- dater et identifier chaque sauvegarde;
- documenter les étapes de restauration;
- ne jamais considérer une sauvegarde comme valide sans vérification.

### Contrôles de restauration
- vérifier que les archives existent et ne sont pas vides;
- vérifier leur intégrité cryptographique lorsque possible;
- restaurer périodiquement dans un environnement isolé;
- contrôler tables, relations, politiques, fonctions et données;
- vérifier séparément les objets Storage et leurs références;
- documenter durée de restauration et écarts observés.

### RPO et RTO
Chaque organisation devra choisir :
- **RPO :** quantité maximale de données qu'elle accepte de perdre, exprimée en durée;
- **RTO :** durée maximale cible pour remettre le service en fonctionnement.

Ces objectifs ne doivent pas être promis avant validation des capacités réelles du fournisseur, des procédures et des coûts.

## 9. Réponse aux incidents

Procédure cible :
1. détecter et qualifier l'incident;
2. contenir l'accès ou le composant compromis;
3. préserver les preuves et journaux;
4. révoquer les secrets ou sessions concernés;
5. déterminer l'étendue et les données affectées;
6. restaurer depuis une source vérifiée si nécessaire;
7. tester le service et les permissions;
8. informer les parties concernées selon les obligations applicables;
9. documenter les causes et actions préventives.

Aucune restauration ne doit écraser l'environnement sain avant vérification et approbation.

## 10. Surveillance et contrôles continus

Surveiller :
- erreurs d'authentification et accès refusés;
- changements de permissions;
- erreurs RLS et Storage;
- fonctions privilégiées et appels RPC;
- volumes inhabituels d'export ou de téléchargement;
- échecs de sauvegarde et tâches planifiées;
- disponibilité, latence et saturation;
- alertes de sécurité du fournisseur.

Les alertes doivent être actionnables, attribuées à un responsable et conservées dans un historique.

## 11. Sécurité applicative et développement

- revue de code obligatoire pour les changements sensibles;
- dépendances maintenues et mises à jour contrôlées;
- validation des entrées côté serveur;
- protection contre injection SQL, XSS, CSRF selon l'architecture, SSRF et abus d'API;
- limitation de débit et quotas;
- messages d'erreur sans fuite de secrets ou données;
- tests automatisés des permissions et cas négatifs;
- environnements test et production séparés;
- migrations relues, testées et accompagnées d'un plan de retour arrière;
- aucune donnée réelle sensible dans les jeux de test sans anonymisation appropriée.

## 12. Matrice de validation avant mise en production

| Domaine | Contrôle minimum |
|---|---|
| Identité | sessions, récupération et MFA selon risque |
| RLS | tests positifs et négatifs par workspace |
| Établissements | limitation effective du périmètre |
| Storage | accès privé et politiques testées |
| Fonctions | revue SECURITY DEFINER, search_path et grants |
| Secrets | absence dans le client et le dépôt |
| Audit | événements sensibles traçables |
| Sauvegarde | base et Storage sauvegardés |
| Restauration | test documenté dans environnement isolé |
| Exports | permission et journalisation |
| Intégrations | scopes minimaux et secrets séparés |
| Incidents | procédure et responsables définis |

## 13. Plan d'implémentation progressif

1. Inventorier les politiques RLS, fonctions, grants, buckets et secrets sans les modifier.
2. Sauvegarder et vérifier base et Storage des environnements concernés.
3. Corriger en priorité les risques confirmés et documentés.
4. Ajouter des tests automatisés d'isolation et d'autorisation.
5. Mettre en place audit et surveillance par étapes.
6. Formaliser et tester la restauration.
7. Déployer d'abord sur le projet de test.
8. Faire valider les résultats avant production.

## 14. Points à décider

- MFA obligatoire pour quels rôles?
- durée de rétention des journaux et sauvegardes?
- RPO/RTO visés par niveau d'abonnement?
- règles d'approbation à deux personnes et seuils?
- exigences légales par pays et secteur?
- responsable opérationnel des incidents et sauvegardes?

---
**Règle de protection :** cette conception n'autorise aucune modification de Supabase, Storage, des politiques ou des secrets. Les sauvegardes existantes ne sont pas présumées réalisées. Toute modification réelle devra être précédée d'une sauvegarde vérifiée, testée sur l'environnement de test et approuvée.
