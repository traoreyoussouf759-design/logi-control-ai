# Conception — rôles, permissions et périmètres d'accès

**Statut :** spécification uniquement. Aucune modification Supabase, SQL ou interface n'est appliquée.
**Branche :** `architecture/universal-core-plan`
**Objectif :** définir un contrôle d'accès précis, vérifiable et évolutif pour les entreprises, établissements et modules de LogiControl AI.

## 1. Principes de sécurité

1. L'authentification répond à « qui est connecté ? ». L'autorisation répond à « que peut-il faire, sur quelles données et dans quel périmètre ? ».
2. L'appartenance à un workspace ne donne pas automatiquement tous les droits sur toutes les fonctions.
3. Les autorisations sont vérifiées côté serveur/base de données. Masquer un bouton dans l'interface n'est jamais une mesure de sécurité suffisante.
4. Le contrôle combine permission, workspace, établissement, module activé et droit commercial.
5. Le refus d'accès est le comportement par défaut en l'absence d'une permission explicite.
6. Les actions sensibles sont journalisées sans stocker de mots de passe, jetons ou secrets.
7. Les rôles existants restent compatibles durant la migration ; aucun utilisateur ne doit perdre ou gagner des droits par un mapping implicite.
8. Toute évolution sera additive, testée sur le projet Supabase de test et sauvegardée avant son déploiement principal.

## 2. Modèle d'autorisation proposé

### Utilisateur
L'identité de connexion reste gérée par Supabase Auth. Les informations de profil ne sont pas utilisées seules comme preuve d'autorisation.

### Membre du workspace
L'appartenance existante dans `workspace_members` demeure le point de rattachement à l'entreprise. Les rôles actuels `owner`, `admin`, `manager`, `operator`, `viewer` sont conservés pendant la transition.

### Rôle
Un rôle est un ensemble nommé de permissions, par exemple « Responsable d'agence » ou « Comptable ». Les rôles prédéfinis constituent des modèles. Une entreprise pourra ultérieurement créer des rôles personnalisés dans des limites sûres.

### Permission
Une permission représente une action précise sur une ressource, sous forme stable `ressource.action`, par exemple `invoices.validate` ou `vehicles.read`.

### Affectation et portée
Une affectation relie un membre à un rôle dans un workspace, avec une portée :
- workspace entier ;
- un ou plusieurs établissements ;
- éventuellement une portée métier limitée, si une fonction l'exige.

Un rôle n'est jamais global à toutes les entreprises de l'utilisateur.

## 3. Matrice de permissions de référence

Les droits exacts seront ajustés après validation métier. La matrice ci-dessous constitue une base de discussion, pas une attribution déjà appliquée.

| Domaine | Lecture | Création | Modification | Validation | Administration |
|---|---|---|---|---|---|
| Profil entreprise | organization.profile.read | organization.profile.create | organization.profile.update | — | organization.profile.manage |
| Membres | members.read | members.invite | members.update | members.approve | members.manage |
| Établissements | establishments.read | establishments.create | establishments.update | — | establishments.manage |
| Clients/fournisseurs | parties.read | parties.create | parties.update | parties.approve | parties.manage |
| Opérations logistiques | logistics.operations.read | logistics.operations.create | logistics.operations.update | logistics.operations.validate | logistics.operations.manage |
| Véhicules | vehicles.read | vehicles.create | vehicles.update | vehicles.approve | vehicles.manage |
| Documents | documents.read | documents.upload | documents.update | documents.validate | documents.manage |
| Factures | invoices.read | invoices.create | invoices.update | invoices.validate | invoices.manage |
| Stocks | inventory.read | inventory.create | inventory.update | inventory.adjust | inventory.manage |
| Trésorerie | finance.read | finance.create | finance.update | finance.approve | finance.manage |
| Rapports | reports.read | reports.create | reports.export | — | reports.manage |
| Modules | modules.catalog.read | modules.activation.request | — | modules.activation.approve | modules.activation.manage |
| Sécurité | security.audit.read | — | — | — | security.access.manage |

Les permissions `delete` ne sont pas accordées par défaut. Pour les données financières, logistiques et documentaires, privilégier annulation, archivage ou correction traçable.

## 4. Rôles prédéfinis proposés

### Propriétaire (owner)
Responsable principal du workspace. Gère l'organisation, les accès, les paramètres et les droits commerciaux. Les actions extrêmement sensibles peuvent nécessiter une confirmation renforcée.

### Administrateur (admin)
Administre les paramètres et les utilisateurs dans le périmètre délégué. Ne reçoit pas automatiquement les droits de propriétaire ou de facturation de l'abonnement.

### Directeur / responsable (manager)
Consulte et supervise les opérations de son périmètre, attribue les tâches autorisées et valide les opérations prévues par ses permissions.

### Opérateur (operator)
Crée et met à jour les informations nécessaires à son travail. Ne valide pas automatiquement les opérations sensibles et ne gère pas les accès.

### Lecteur (viewer)
Consulte uniquement les ressources autorisées. Aucun droit de création, modification ou validation par défaut.

### Rôles métier à proposer comme modèles
- Responsable logistique ;
- Agent de transit ;
- Gestionnaire de flotte ;
- Chauffeur ;
- Comptable ;
- Caissier ;
- Gestionnaire de stock ;
- Commercial ;
- Responsable RH ;
- Auditeur en lecture seule.

Ces modèles doivent être des ensembles de permissions configurables, pas des rôles codés en dur dans chaque module.

## 5. Portée établissement

Une permission doit être évaluée avec le périmètre de l'utilisateur :
- accès à tous les établissements du workspace ;
- accès à une liste d'établissements attribués ;
- accès limité à un établissement courant.

Exemple : un gestionnaire du dépôt d'Abidjan ne doit pas lire les stocks du dépôt de Bouaké, sauf permission multi-sites explicite.

Pour les données partagées au niveau de l'entreprise (ex. catalogue commun de clients), il faudra une règle dédiée : partage global en lecture, écriture restreinte, ou référentiel central avec droits particuliers. Ne pas supposer que toutes les données sont locales ou toutes globales.

## 6. Séparation des tâches

Pour les processus sensibles, prévoir des permissions distinctes :
- créer une facture ;
- modifier un brouillon ;
- soumettre à validation ;
- approuver ;
- annuler ou émettre un avoir.

Selon la taille de l'entreprise, une règle de double contrôle peut empêcher l'auteur d'une opération de l'approuver lui-même. Cette règle doit être configurable par processus et juridiction, avec une trace d'audit.

Les mêmes principes peuvent s'appliquer aux ajustements de stock, paiements, changements de coordonnées bancaires, clôtures et suppressions.

## 7. Modèle de données cible — conceptuel, non SQL

### `permissions`
Catalogue stable : code unique, domaine, description, niveau de sensibilité, état et version.

### `roles`
Rôles système et personnalisés : workspace éventuel, code, nom, description, type système/personnalisé, état et dates.

### `role_permissions`
Association rôle-permission, avec unicité et historique des changements.

### `member_role_assignments`
Membre, workspace, rôle, portée et dates d'effet. Une affectation peut cibler tout le workspace ou un établissement.

### `role_assignment_establishments`
Liste des établissements attribués lorsqu'une affectation est limitée à plusieurs sites.

### `authorization_events`
Historique des invitations, affectations, retraits et changements de permissions : acteur, cible, action, ancien/nouvel état, motif et horodatage.

Ce modèle doit être comparé aux capacités de `workspace_members` et aux politiques RLS existantes avant de décider s'il faut créer toutes ces tables ou étendre le modèle actuel.

## 8. Règles d'évaluation d'une action

Une action est autorisée uniquement si toutes les conditions applicables sont satisfaites :
1. session authentifiée et valide ;
2. utilisateur membre du workspace demandé ;
3. affectation de rôle active ;
4. permission précise présente ;
5. ressource rattachée au même workspace ;
6. établissement dans le périmètre autorisé, si la ressource en possède un ;
7. module activé et disponible ;
8. offre/licence autorisant la fonction ;
9. règles métier supplémentaires satisfaites (ex. séparation des tâches).

Le client ne peut pas s'octroyer un rôle en modifiant des métadonnées de profil ou des paramètres réseau. Les décisions d'autorisation doivent utiliser des données fiables contrôlées côté serveur/base, jamais des champs de profil librement modifiables par l'utilisateur.

## 9. Tests obligatoires

Créer des tests positifs et négatifs pour chaque domaine :
- membre autorisé qui lit sa propre entreprise ;
- membre d'un autre workspace refusé ;
- viewer refusé sur création, modification et validation ;
- opérateur refusé sur administration des membres ;
- chauffeur limité à ses fonctions et affectations ;
- comptable autorisé sur factures selon ses permissions, mais refusé sur gestion des utilisateurs ;
- manager d'un établissement refusé sur un autre établissement ;
- administrateur multi-sites autorisé uniquement avec affectation correspondante ;
- module désactivé refusé côté API même si l'utilisateur connaît l'URL ;
- utilisateur retiré d'un workspace refusé après renouvellement/expiration de session selon le modèle de révocation choisi ;
- impossibilité d'augmenter ses propres permissions ;
- double validation appliquée aux processus configurés.

Les tests doivent être exécutés avec au moins deux workspaces et plusieurs utilisateurs de rôles différents. Toute fuite inter-entreprise ou inter-établissement bloque le déploiement.

## 10. Migration depuis les cinq rôles actuels

Ne pas remplacer immédiatement `workspace_members.role`.

Étapes proposées :
1. inventorier les politiques RLS et fonctions qui lisent actuellement `workspace_members.role` ;
2. lister les usages de chaque rôle dans le frontend et les tests ;
3. définir un mapping explicite rôle actuel → permissions ;
4. simuler ce mapping sur des utilisateurs de test ;
5. comparer les droits effectifs avant/après ;
6. introduire progressivement le nouveau modèle sans retirer l'ancien ;
7. basculer les contrôles par domaine après tests ;
8. retirer l'ancien champ uniquement dans une phase ultérieure, après preuve qu'il n'est plus utilisé et validation explicite.

Aucune permission ne doit être élargie automatiquement pendant cette migration.

## 11. Journalisation, révocation et revue

- Tracer les invitations, changements de rôle, changements de périmètre, validations sensibles et révocations.
- Révoquer immédiatement l'accès applicatif après retrait d'un membre, avec stratégie explicite pour les sessions et jetons déjà émis.
- Prévoir une revue périodique des utilisateurs inactifs et des accès privilégiés.
- Ne jamais enregistrer de mots de passe, jetons d'accès ou clés privées dans les journaux.
- Définir des durées de conservation adaptées aux obligations du pays et au besoin d'audit.

## 12. Plan d'implémentation

1. Sauvegarder et vérifier les bases et les fichiers Storage des deux projets.
2. Auditer les politiques RLS et fonctions existantes qui utilisent les cinq rôles.
3. Finaliser la matrice de permissions et les modèles de rôles.
4. Définir une migration additive minimale.
5. Implémenter d'abord sur LogiControl-Test.
6. Tester l'isolation workspace, l'accès établissement et les refus.
7. Vérifier les parcours actuels de connexion, opérations et documents.
8. Documenter résultats et retour arrière.
9. Demander validation explicite avant toute modification du projet principal.

**Décision actuelle :** aucune modification technique n'a été appliquée. Ce document est une proposition à valider.
