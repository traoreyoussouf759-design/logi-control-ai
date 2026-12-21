# Inventaire technique initial — base de données

**Date du contrôle :** 21 décembre 2026  
**Portée :** lecture seule des schémas `public` des projets Supabase principal et test.  
**Branche de documentation :** `architecture/universal-core-plan`  
**Aucune table, donnée, politique ou fonction n'a été modifiée pendant cet inventaire.**

## 1. Résultat général

Les deux projets possèdent le même inventaire de 11 tables publiques. La protection RLS est activée sur les 11 tables dans les deux environnements.

| Table | Rôle métier |
|---|---|
| `workspaces` | Espace de travail / entreprise |
| `workspace_members` | Membres et rôle par entreprise |
| `operations` | Opérations logistiques |
| `invoices` | Factures |
| `vehicles` | Véhicules |
| `drivers` | Chauffeurs |
| `audit_events` | Journal d'événements |
| `logistics_documents` | Métadonnées et références des documents |
| `document_checks` | Exécutions de contrôles documentaires |
| `document_findings` | Anomalies et constats de contrôle |
| `document_relations` | Relations entre documents |

Les deux schémas sont structurellement identiques d'après l'inventaire détaillé effectué. Les compteurs renvoyés par l'outil indiquent zéro ligne pour les tables de ces deux projets au moment du contrôle. Les trois opérations de démonstration précédemment saisies dans l'application doivent donc être considérées comme des données de test locales ou un état antérieur, et leur présence réelle en base doit être revérifiée par une requête ciblée avant toute conclusion sur leur emplacement.

## 2. Relations observées

- Un workspace est la racine commune des opérations, factures, véhicules, chauffeurs, événements d'audit et documents.
- `workspace_members` relie les utilisateurs Auth aux workspaces, avec une clé primaire composée (`workspace_id`, `user_id`).
- Les contrôles documentaires sont rattachés aux documents et au workspace.
- Les constats (`document_findings`) se rattachent aux contrôles et aux documents.
- Les relations documentaires relient deux documents.
- Plusieurs colonnes d'auteur / réviseur pointent vers `auth.users`.

Cette organisation fournit déjà une base multi-entreprise. Elle ne possède pas encore de table d'établissements/agences ni de catalogue d'activation de modules.

## 3. Modèle d'accès actuel

Les rôles inscrits dans la contrainte de `workspace_members.role` sont :
- `owner`
- `admin`
- `manager`
- `operator`
- `viewer`

Les politiques RLS existent sur les tables métier et ciblent le rôle SQL `authenticated`. Les noms des politiques montrent des permissions distinctes pour lecture, création, modification et suppression selon les tables. Il faudra examiner et formaliser les expressions `USING` et `WITH CHECK` dans une matrice de permissions avant toute extension. La présence de RLS seule ne suffit pas à démontrer que chaque permission métier est correcte.

## 4. Fonctions observées

Fonctions dans les schémas `private` et `public` :
- `private.create_workspace(text)` — SECURITY DEFINER, `search_path` vide ;
- `private.is_workspace_member(uuid)` — SECURITY DEFINER, `search_path` vide ;
- `private.workspace_role(uuid)` — SECURITY DEFINER, `search_path` vide ;
- `private.prevent_workspace_reassignment()` — SECURITY INVOKER, `search_path` vide ;
- `public.create_workspace(text)` — SECURITY DEFINER, `search_path` vide ;
- `public.save_document_comparison(uuid, uuid[], jsonb)` — SECURITY INVOKER, `search_path` vide ;
- `public.rls_auto_enable()` — SECURITY DEFINER, `search_path=pg_catalog`.

La fonction publique de création de workspace doit faire l'objet d'une revue ciblée : vérifier son corps, la validation de l'identité, les droits EXECUTE et l'appel contrôlé au helper privé. Ne pas retirer ses droits sans comprendre le parcours de création de workspace qui l'utilise.

## 5. Écarts par rapport à la cible ERP

| Domaine | État actuel | Évolution à concevoir |
|---|---|---|
| Entreprises | Workspaces existants | Profil légal, pays, devise, langue, fuseau |
| Établissements | Absent | Agences, succursales, dépôts |
| Membres | Rôles fixes à 5 valeurs | Permissions fines et rôles personnalisables |
| Modules | Pas de catalogue identifié | Catalogue, dépendances, activation par entreprise |
| CRM | Pas de tables dédiées identifiées | Clients, prospects, contacts |
| Fournisseurs | Champ texte dans certaines données | Référentiel fournisseur partagé |
| Articles/services | Absent | Catalogue commun et unités |
| Ventes/achats | Pas de tables dédiées identifiées | Devis, commandes, achats, factures structurées |
| Stocks | Pas de tables dédiées identifiées | Entrepôts, mouvements, inventaires |
| Finance | Factures existantes, comptabilité non identifiée | Paiements, trésorerie, journaux, écritures |
| RH | Pas de tables dédiées identifiées | Employés, contrats, équipes |
| Logistique | Opérations, véhicules, chauffeurs | Trajets, distances, historique et contrôles de plausibilité |
| Documents | Base documentaire existante | OCR et extraction réelle à ajouter, avec validation humaine |

## 6. Alertes techniques à traiter séparément

Les diagnostics Supabase précédents ont relevé des optimisations RLS et d'indexation, ainsi qu'une protection contre les mots de passe compromis désactivée sur le projet de test. Ces éléments doivent être suivis dans une liste de remédiation distincte.

Ne pas supprimer les index simplement parce qu'ils sont signalés comme inutilisés : le volume d'essai est faible. Évaluer chaque index avec les requêtes réelles et les contraintes de clés étrangères.

## 7. Prochaine étape recommandée

Avant de créer les tables `company_profiles`, `locations`, `module_catalog` ou `workspace_modules`, préparer une matrice de permissions et une proposition de modèle relationnel avec :
1. workspace existant comme racine de tenant ;
2. établissements rattachés au workspace ;
3. utilisateurs/membres existants conservés ;
4. permissions détaillées ajoutées sans invalider les cinq rôles actuels ;
5. activation des modules distincte des droits et de l'abonnement.

La phase suivante doit rester une conception et une validation sur le projet de test. Toute migration sera additive, versionnée, testée et accompagnée d'un plan de retour arrière.
