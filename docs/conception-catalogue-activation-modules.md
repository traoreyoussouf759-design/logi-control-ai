# Conception détaillée — catalogue et activation des modules

**Statut :** spécification fonctionnelle et technique uniquement. Aucune modification Supabase ni migration SQL n'est appliquée.
**Branche :** `architecture/universal-core-plan`
**Objectif :** permettre à chaque entreprise d'activer les modules adaptés à son activité, avec contrôle des dépendances, des droits et de l'offre commerciale.

## 1. Principes non négociables

1. Le `workspace_id` reste la frontière d'isolation des données d'une entreprise.
2. Le catalogue décrit les modules disponibles dans la plateforme ; il ne contient pas les données opérationnelles des clients.
3. Une activation appartient à un workspace et possède un état explicite.
4. Un module masqué dans le menu n'est pas sécurisé pour autant : chaque lecture et écriture doit être autorisée côté serveur/base.
5. L'offre commerciale, l'activation technique et les permissions utilisateur sont trois contrôles distincts.
6. Les modules existants de logistique et de documents doivent continuer à fonctionner pendant la transition.
7. Les migrations futures seront additives, testées sur LogiControl-Test, sauvegardées et validées avant toute évolution du projet principal.

## 2. Les quatre niveaux de contrôle

Pour autoriser une fonctionnalité, le serveur doit vérifier cumulativement :

- **Disponibilité plateforme :** le module est publié et compatible avec la version courante.
- **Dépendances :** les modules requis sont actifs dans le workspace.
- **Droit commercial :** l'offre ou la licence du workspace autorise le module et son niveau d'utilisation.
- **Autorisation utilisateur :** l'utilisateur possède la permission requise dans ce workspace et, si applicable, dans l'établissement concerné.

Une réponse positive à un niveau ne remplace jamais les autres. L'interface peut refléter ces états, mais ne constitue pas la source d'autorité.

## 3. Catalogue initial proposé

Les identifiants techniques sont stables, en minuscules et indépendants des libellés traduits.

| ID | Module | Type | Dépendances proposées |
|---|---|---|---|
| `core_org` | Organisation et établissements | Socle | Aucune |
| `core_access` | Utilisateurs, rôles et permissions | Socle | `core_org` |
| `core_parties` | Clients, fournisseurs et partenaires | Commun | `core_org` |
| `core_catalog` | Articles, services et unités | Commun | `core_org` |
| `core_documents` | Documents et archivage | Commun | `core_org` |
| `crm` | Prospection et relation client | Commun | `core_parties` |
| `sales` | Devis, commandes et ventes | Commun | `core_parties`, `core_catalog` |
| `invoicing` | Facturation | Commun | `core_parties`, `sales` |
| `purchases` | Achats et approvisionnement | Commun | `core_parties`, `core_catalog` |
| `inventory` | Stocks et entrepôts | Commun | `core_catalog` |
| `finance` | Trésorerie et paiements | Commun | `core_parties` |
| `accounting` | Comptabilité | Commun | `finance`, `invoicing` |
| `hr` | Ressources humaines | Commun | `core_org` |
| `logistics_transport` | Transport, flotte et livraisons | Sectoriel | `core_org`, `core_parties`, `core_documents` |
| `transit_import_export` | Transit et import-export | Sectoriel | `core_parties`, `core_documents`, `logistics_transport` |
| `retail_distribution` | Commerce et distribution | Sectoriel | `sales`, `inventory` |
| `manufacturing` | Production industrielle | Sectoriel | `inventory`, `core_catalog` |
| `health_pharmacy` | Santé et pharmacie | Sectoriel | `inventory`, `core_parties`, `core_documents` |
| `construction_services` | Chantiers et prestations | Sectoriel | `core_parties`, `sales`, `core_documents` |

Cette liste est une proposition de départ, pas une décision de mise en production. Les dépendances seront affinées avec les parcours réels et les exigences réglementaires.

## 4. États du module

### État du catalogue
- `planned` : conception seulement ;
- `beta` : disponible pour des tests contrôlés ;
- `active` : disponible pour activation ;
- `deprecated` : déconseillé, avec plan de remplacement ;
- `retired` : non activable, conservation des données historiques.

### État d'une activation par workspace
- `pending` : demande en attente de validation ;
- `enabled` : activé ;
- `suspended` : suspendu temporairement ;
- `disabled` : désactivé sans suppression des données.

Désactiver un module ne doit jamais supprimer ses données. Les données historiques restent conservées et accessibles selon une politique explicite de consultation/export.

## 5. Modèle de données cible — conceptuel, non SQL

### `module_catalog`
Une ligne par module : identifiant stable, nom, description, catégorie, version, état, configuration par défaut, dates de création et de mise à jour.

### `module_dependencies`
Relations entre module dépendant et module requis, avec version minimale éventuelle. Prévoir la détection des cycles avant publication du catalogue.

### `workspace_modules`
Une ligne par activation et workspace : workspace, module, état, version activée, paramètres validés, activé par, date d'activation, désactivé par et date de désactivation. Contrainte d'unicité sur (workspace, module).

### `workspace_module_events`
Historique append-only des demandes, activations, suspensions et désactivations : acteur, workspace, module, ancien état, nouvel état, motif et horodatage. Ne pas y stocker de secrets.

### Couche commerciale future
Les abonnements, droits de licence, limites d'usage et facturation seront modélisés séparément. Aucun prix ni formule n'est fixé dans cette phase.

## 6. Parcours d'activation

1. Un administrateur autorisé consulte le catalogue.
2. L'application affiche les modules publiés et leurs dépendances.
3. L'administrateur demande l'activation.
4. Le serveur vérifie le rôle, l'offre/licence, la compatibilité et toutes les dépendances.
5. Si une dépendance manque, l'application explique ce qui doit être activé ; elle ne l'active pas silencieusement.
6. L'activation et son événement d'audit sont enregistrés de façon atomique.
7. Les menus et écrans sont actualisés.
8. Chaque endpoint et chaque opération sensible revérifie les droits côté serveur.

Une désactivation suit le même principe : vérifier les dépendances inverses, avertir des fonctions qui deviendront indisponibles, conserver les données et enregistrer l'événement. Aucun effacement automatique.

## 7. Permissions à prévoir

Les permissions sont des identifiants techniques explicites, par exemple :

- `modules.catalog.read`
- `modules.activation.request`
- `modules.activation.manage`
- `logistics.operations.read`
- `logistics.operations.create`
- `logistics.operations.update`
- `logistics.operations.validate`
- `documents.read`
- `documents.upload`
- `invoices.read`
- `invoices.validate`

Les rôles actuels (`owner`, `admin`, `manager`, `operator`, `viewer`) seront mappés vers ces permissions dans une phase dédiée. Il ne faut pas présumer que tous les rôles actuels ont les mêmes pouvoirs dans tous les modules. Les droits doivent pouvoir être limités par établissement lorsque cela est requis.

## 8. Cas d'usage de validation

### Entreprise de transport
- Active organisation, accès, partenaires, documents et transport.
- Peut activer achats, facturation et trésorerie si son activité l'exige.
- N'a pas besoin d'activer pharmacie ou production.

### Pharmacie
- Active organisation, accès, partenaires, catalogue, stocks et pharmacie.
- Peut activer ventes et facturation.
- Les lots, péremptions, retraits/rappels et contrôles réglementaires sont spécifiques au pays et doivent être validés par des professionnels compétents.

### Groupe multi-établissements
- Possède un workspace unique et plusieurs établissements.
- Les utilisateurs centraux peuvent avoir un périmètre multi-sites.
- Les utilisateurs locaux ne voient que les établissements qui leur sont attribués.
- Les données consolidées sont accessibles uniquement avec les permissions correspondantes.

## 9. Sécurité et tests obligatoires

Avant toute mise en service :
- RLS activée sur les tables exposées ;
- politiques basées sur l'appartenance au workspace et les permissions réelles ;
- aucune confiance accordée aux seuls paramètres envoyés par le navigateur ;
- vérification des dépendances et de la licence dans une fonction serveur fiable ;
- transactions atomiques pour activer/désactiver et écrire l'audit ;
- protection contre les activations concurrentes et les doublons ;
- tests avec deux workspaces isolés, plusieurs rôles et plusieurs établissements ;
- tests d'accès refusé pour chaque action non autorisée ;
- test qu'un module désactivé ne peut plus être utilisé par API ;
- test que sa désactivation ne détruit aucune donnée ;
- tests de non-régression des opérations et documents déjà existants.

## 10. Plan d'implémentation prudent

1. Valider cette conception et les identifiants des modules.
2. Faire la sauvegarde vérifiée des deux projets et des fichiers Storage.
3. Examiner les politiques RLS et les parcours actuels sans modifier la production.
4. Définir la migration additive minimale sur une branche dédiée.
5. Appliquer d'abord au projet de test uniquement après sauvegarde.
6. Exécuter les tests d'isolation, permissions et non-régression.
7. Documenter le résultat et obtenir validation avant toute migration du projet principal.

**Décision actuelle :** aucune table, fonction, politique, donnée ou fichier Supabase n'a été modifié par cette conception.
