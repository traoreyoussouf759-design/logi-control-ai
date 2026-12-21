# Conception — entreprises, groupes et établissements

**Statut :** spécification de conception uniquement. Aucune migration SQL ou modification Supabase n'est appliquée.
**Branche :** `architecture/universal-core-plan`
**Dépendance :** socle universel et catalogue de modules.

## 1. Objectif

Permettre à LogiControl AI de servir :
- une entreprise avec un seul site ;
- une entreprise avec plusieurs agences, dépôts ou points de vente ;
- un groupe composé de plusieurs sociétés juridiquement distinctes ;
- des organisations opérant dans plusieurs pays.

La conception doit préserver l'isolation existante fondée sur `workspaces` et ne pas casser les opérations, factures, véhicules, conducteurs, documents ou membres déjà présents.

## 2. Vocabulaire et périmètres

### Workspace — espace de travail / tenant
Le workspace reste la frontière de sécurité et de données de l'entreprise cliente dans la première version du SaaS. Les données métier existantes continuent d'être rattachées au `workspace_id`.

### Société juridique
Une entité légale avec sa propre identité juridique, ses identifiants officiels, son pays d'immatriculation et, selon le pays, ses règles fiscales et comptables. Un groupe peut en posséder plusieurs.

### Établissement
Un site opérationnel rattaché à une société juridique : siège, agence, dépôt, entrepôt, boutique, atelier ou succursale. Il peut avoir une adresse, un fuseau horaire, un responsable et des horaires propres.

### Groupe
Une structure de regroupement de plusieurs sociétés juridiques ou workspaces, utile pour la consolidation et la supervision. Le groupe ne doit pas automatiquement donner accès à toutes les données de ses sociétés.

**Distinction importante :** workspace, société juridique, établissement et groupe sont des notions différentes. Elles ne doivent pas être fusionnées dans une seule table ou confondues dans l'interface.

## 3. Scénarios fonctionnels

### Scénario A — petite entreprise
Une entreprise possède un workspace, une société juridique et un établissement principal. Le parcours doit rester simple : l'utilisateur ne doit pas être obligé de choisir un établissement à chaque action si l'entreprise n'en possède qu'un.

### Scénario B — entreprise multi-agences
Une société possède plusieurs établissements. Les opérations, stocks, équipes et documents peuvent être associés à un établissement. Les responsables locaux ne voient que leur périmètre ; les administrateurs autorisés peuvent consulter plusieurs sites.

### Scénario C — groupe multi-sociétés
Un groupe possède plusieurs sociétés juridiques. Chaque société conserve ses documents légaux, ses factures, ses paramètres fiscaux et ses comptes. La consolidation n'est permise qu'avec une permission explicite et des règles de conversion documentées.

### Scénario D — activité internationale
Chaque établissement peut avoir un pays, une devise d'affichage, un fuseau horaire et des formats locaux. La devise de référence de la société et les devises de transaction doivent rester distinctes.

## 4. Modèle conceptuel cible

Ce modèle est une proposition à valider avant toute migration.

### `workspace_profiles`
Profil de l'organisation rattachée à un workspace :
- `workspace_id` comme clé de rattachement ;
- nom commercial et description ;
- secteur principal et secteurs secondaires ;
- pays principal, langue et fuseau horaire par défaut ;
- devise de référence ;
- coordonnées générales ;
- état du profil et dates de création/mise à jour.

### `legal_entities`
Sociétés juridiques du workspace :
- identifiant ;
- `workspace_id` ;
- nom légal et nom commercial ;
- pays d'immatriculation ;
- type et numéro d'identification légale ;
- adresse du siège ;
- devise fonctionnelle ;
- statut actif/inactif ;
- dates de création et mise à jour.

Les identifiants légaux sont sensibles : leur visibilité doit être restreinte par permission. Les formats et validations dépendent du pays.

### `establishments`
Sites opérationnels :
- identifiant ;
- `workspace_id` ;
- société juridique propriétaire ;
- code interne unique au sein du workspace ;
- nom et type (siège, agence, dépôt, entrepôt, boutique, atelier, autre) ;
- adresse structurée et coordonnées géographiques facultatives ;
- pays, fuseau horaire et contacts ;
- responsable éventuel ;
- statut actif/inactif ;
- dates de création et mise à jour.

Un établissement ne doit pas pouvoir être associé à une société d'un autre workspace. Cette règle doit être imposée par les contraintes de base, et pas seulement par l'interface.

### `workspace_groups` et `group_workspaces` — phase ultérieure
À ajouter seulement si les besoins réels de consolidation entre plusieurs workspaces sont confirmés. Une relation de groupe ne doit jamais contourner la RLS ni créer un accès transversal implicite.

## 5. Règles d'association des données métier

- Les tables métier existantes conservent leur `workspace_id`.
- Une donnée rattachée à un site reçoit un `establishment_id` nullable au départ, afin de préserver les enregistrements historiques.
- Lorsqu'un établissement est renseigné, il doit appartenir au même workspace que la ligne métier.
- Une société juridique peut être ajoutée lorsqu'une facture, un contrat ou une obligation légale l'exige.
- Ne pas rendre immédiatement obligatoire l'établissement sur toutes les anciennes lignes : prévoir une phase de reprise et de validation des données.
- Les données véritablement globales au workspace peuvent rester sans établissement, selon une règle métier documentée.
- Ne jamais déduire automatiquement une société juridique depuis un simple nom ou une adresse.

## 6. Membres, rôles et portée d'accès

Les rôles actuels `owner`, `admin`, `manager`, `operator`, `viewer` sont conservés pendant la transition.

Le futur modèle devra distinguer :
- membre du workspace ;
- permissions fonctionnelles ;
- périmètre d'établissement (un site, plusieurs sites ou tous les sites) ;
- autorisations d'administration de l'organisation ;
- accès de consolidation entre sociétés, uniquement si explicitement accordé.

Exemples de permissions candidates :
- `organization.profile.read`
- `organization.profile.update`
- `legal_entities.read`
- `legal_entities.manage`
- `establishments.read`
- `establishments.create`
- `establishments.update`
- `establishments.archive`
- `establishments.assign_members`
- `reports.cross_establishment.read`
- `groups.consolidation.read`

Un utilisateur local ne doit pas obtenir un accès global simplement parce qu'il est membre du workspace. Le contrôle du périmètre doit être appliqué côté serveur/base pour chaque opération.

## 7. Cycle de vie et archivage

Les établissements et sociétés ne sont pas supprimés physiquement lorsqu'ils cessent leurs activités. Ils passent à un état inactif ou archivé, sous réserve des obligations de conservation du pays.

Avant désactivation, le système doit :
1. vérifier les opérations ouvertes, stocks, documents et utilisateurs affectés ;
2. signaler les éléments à traiter ;
3. demander une confirmation à un rôle autorisé ;
4. conserver l'historique et les références ;
5. enregistrer l'action dans le journal d'audit.

Aucune suppression en cascade des données financières, logistiques ou documentaires ne doit être introduite par défaut.

## 8. Internationalisation

Pour chaque société et établissement, prévoir les paramètres nécessaires :
- pays et formats d'adresse ;
- devise ISO 4217 ;
- fuseau horaire IANA ;
- langue et formats de date/nombre ;
- identifiants légaux et fiscaux propres au pays ;
- règles de taxes et de facturation versionnées par juridiction.

Les dates/horodatages doivent être stockés de manière cohérente et affichés selon le fuseau approprié. Les montants doivent utiliser un type numérique exact et une devise explicite. Une conversion de devise doit enregistrer le taux, sa date et sa source.

SYSCOHADA peut être proposé pour les entités concernées, mais ne doit pas être imposé aux entreprises opérant dans d'autres juridictions.

## 9. Sécurité et contraintes techniques à valider

Avant implémentation :
- clés étrangères composites ou mécanisme équivalent garantissant la cohérence workspace/société/établissement ;
- RLS activée sur toutes les tables exposées ;
- politiques testées avec au moins deux workspaces ;
- tests d'accès par rôle et par périmètre de site ;
- aucune confiance accordée à un `workspace_id` ou `establishment_id` envoyé par le navigateur sans validation ;
- journal d'audit pour création, changement d'état, affectation et modification d'identifiants sensibles ;
- index sur les clés étrangères et colonnes de filtrage après examen des requêtes réelles ;
- protection des données personnelles et légales selon les obligations applicables.

Ne pas ajouter de `SECURITY DEFINER` par commodité. Toute fonction privilégiée devra avoir une justification, des contrôles d'identité/autorisation explicites, un `search_path` sûr et des privilèges minimaux.

## 10. Plan de migration additive

1. Sauvegarder et vérifier les deux bases et les objets Storage.
2. Confirmer l'état réel des données existantes et les parcours de l'application.
3. Créer les nouvelles structures dans le projet de test uniquement.
4. Ajouter les politiques RLS et contraintes de cohérence.
5. Créer un établissement principal par workspace uniquement après validation de la règle et du mapping.
6. Ajouter les champs d'établissement de manière nullable sur les tables métier sélectionnées.
7. Tester les parcours historiques sans établissement et les nouveaux parcours avec établissement.
8. Tester les accès croisés interdits entre workspaces et entre établissements.
9. Documenter une stratégie de retour arrière.
10. Obtenir une validation explicite avant toute application au projet principal.

Aucune table existante ne doit être supprimée, renommée, vidée ou déplacée dans cette phase.

## 11. Critères d'acceptation

La fonctionnalité sera acceptable lorsque :
- une petite entreprise peut utiliser le produit sans complexité supplémentaire ;
- une société peut gérer plusieurs établissements ;
- chaque établissement est rattaché à la bonne société et au bon workspace ;
- les utilisateurs locaux sont limités à leurs sites ;
- les administrateurs autorisés peuvent consulter plusieurs sites ;
- les données de sociétés distinctes ne sont jamais mélangées ;
- les rapports multi-sites sont contrôlés par permission ;
- les données historiques continuent de fonctionner ;
- l'archivage conserve les références et l'audit ;
- les tests de sécurité et de non-régression passent.

## 12. Décisions restant à valider

Avant de créer les tables :
- Un workspace doit-il représenter une seule société juridique au lancement, ou autoriser plusieurs sociétés dès la première version ?
- Les établissements doivent-ils être obligatoires pour les nouvelles opérations, ou facultatifs jusqu'à ce que le client active la gestion multi-sites ?
- Quels types de rapports consolidés sont nécessaires et pour quels rôles ?
- Quelles données doivent être partagées entre établissements (clients, articles, fournisseurs) et lesquelles doivent rester locales (stocks, équipes, tarifs) ?

**Décision actuelle :** document de conception seulement. Aucun changement n'a été appliqué aux bases Supabase.
