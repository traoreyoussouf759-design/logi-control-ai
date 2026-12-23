# Matrice universelle des permissions — agents IA et connecteurs

Version : 1.0  
Date : 23 décembre 2026  
Branche : `architecture/universal-core-plan`  
Statut : S1 — conception détaillée, non intégrée à l'exécution réelle

## 1. Objectif et règle fondamentale

Cette matrice définit les droits qu'un agent peut demander et les contrôles qui doivent être appliqués par LogiControl AI. Elle s'applique aux ressources internes comme aux services externes.

**Refus par défaut :** toute permission non explicitement accordée est refusée. Un nom d'agent, un prompt, une connexion existante ou une ancienne approbation ne confère aucun droit implicite.

Les permissions sont cumulatives uniquement si elles ont été accordées séparément et restent compatibles avec le rôle de l'utilisateur, la délégation, le fournisseur et les règles de sécurité.

## 2. Dimensions obligatoires d'une permission

Une permission effective est l'intersection de toutes les limites suivantes :

1. **Entreprise et workspace** : tenant et espace exacts.
2. **Identité** : utilisateur initiateur, agent et compte connecté identifiés.
3. **Connecteur** : fournisseur et version de connecteur autorisés.
4. **Ressource** : objets, dossiers, clients, opérations ou documents ciblés.
5. **Action** : verbe métier précis et scope associé.
6. **Données** : champs consultables ou modifiables, catégories sensibles exclues.
7. **Autonomie** : lecture, préparation avec approbation ou exécution limitée.
8. **Risque** : classification indépendante du modèle IA.
9. **Limites** : nombre, fréquence, montant, taille, horaires et budget.
10. **Durée** : début, expiration, suspension et révocation.
11. **Contexte** : état du compte, consentement, approbation et politique en vigueur.

Si une dimension est absente, invalide ou contradictoire, l'action est refusée.

## 3. Vocabulaire standard des scopes

Les scopes suivent la forme `domaine.ressource.action`. Les exemples ci-dessous sont des identifiants de conception : leur disponibilité dépendra des capacités réelles du connecteur.

### Actions génériques

| Scope / famille | Sens | Règle par défaut |
|---|---|---|
| `*.read` | Lire les ressources explicitement filtrées | A1 possible |
| `*.prepare` | Préparer un brouillon non publié | A2 avec contrôle |
| `*.create` | Créer une ressource | A2 par défaut |
| `*.update` | Modifier une ressource existante | A2 par défaut |
| `*.send` | Envoyer ou publier vers l'extérieur | Approbation obligatoire |
| `*.approve` | Approuver une décision métier | Réservé à un humain habilité |
| `*.delete` | Supprimer une ressource | Interdit aux agents en autonomie |
| `*.export` | Extraire des données | Approbation et limites |
| `*.admin` | Modifier comptes, rôles ou paramètres de sécurité | Interdit aux agents |

Le caractère générique `*` n'est pas une permission accordable. Les scopes doivent être des valeurs explicites et validées par une liste de capacités connue du serveur.

### Domaines métier

| Domaine | Exemples de scopes |
|---|---|
| Opérations | `operations.read`, `operations.prepare`, `operations.update_status` |
| Livraisons | `deliveries.read`, `deliveries.prepare_update`, `deliveries.update_status` |
| Documents | `documents.read_metadata`, `documents.read_content`, `documents.classify`, `documents.prepare_report` |
| Factures | `invoices.read`, `invoices.extract`, `invoices.compare`, `invoices.prepare_dispute` |
| Flotte | `fleet.read`, `fleet.prepare_maintenance`, `fleet.update_status` |
| Stocks | `inventory.read`, `inventory.prepare_adjustment` |
| Rapports | `reports.read`, `reports.create`, `reports.export` |
| CRM | `crm.contacts.read`, `crm.notes.prepare`, `crm.messages.prepare`, `crm.messages.send` |
| Messagerie | `mail.messages.read`, `mail.drafts.create`, `mail.messages.send` |
| Calendrier | `calendar.events.read`, `calendar.events.prepare`, `calendar.events.create` |
| Stockage externe | `storage.files.list`, `storage.files.read`, `storage.files.upload` |
| Administration | `workspace.members.read`, `workspace.roles.manage`, `connections.revoke` |

Un connecteur n'expose que les scopes qu'il sait réellement appliquer. Le serveur ne doit jamais accepter un scope inconnu simplement parce qu'il figure dans une requête du modèle.

## 4. Matrice des profils d'agents

Les profils sont des modèles de configuration, pas des rôles de sécurité suffisants. Chaque client doit encore choisir les ressources, connecteurs, limites et durées.

| Profil | Lecture | Préparation | Écriture autonome limitée | Actions sensibles |
|---|---|---|---|---|
| Agent de suivi logistique | Opérations, livraisons et événements assignés | Alertes et rapports | Mise à jour de statut non sensible si autorisée | Approbation humaine |
| Agent documentaire | Métadonnées et documents autorisés | Classement proposé, extraction, comparaison et rapport | Aucun changement du document source | Approbation humaine |
| Agent de factures | Factures et opérations liées | Contrôle, rapprochement et contestation préparée | Aucune validation comptable ou paiement | Interdit à l'autonomie |
| Agent de flotte | Véhicules, échéances et missions | Alertes et ordres de maintenance proposés | Mise à jour non sensible et limitée si autorisée | Approbation humaine |
| Agent de stock | Stocks et mouvements autorisés | Proposition de correction et commande | Aucun ajustement autonome de stock par défaut | Approbation humaine |
| Agent de relation client | Contacts et historique autorisés | Brouillons de réponses et relances | Aucun envoi externe sans politique explicite | Approbation humaine |
| Agent de reporting | Données agrégées autorisées | Rapports et synthèses | Dépôt dans un emplacement approuvé, si autorisé | Export sensible soumis à approbation |
| Agent administrateur | Aucune permission d'administration par défaut | Peut expliquer les paramètres | Aucun changement de rôle ou de sécurité | Toujours réservé à un humain |

## 5. Niveaux d'autonomie et matrice d'exécution

| Niveau | Lecture | Préparation | Modification | Envoi externe | Suppression / finance / administration |
|---|---|---|---|---|---|
| A0 — Aucun | Non | Non | Non | Non | Non |
| A1 — Lecture | Oui, scopes et ressources autorisés | Analyse interne sans effet externe | Non | Non | Non |
| A2 — Préparation | Oui | Oui, brouillon non publié | Approbation avant effet | Approbation avant envoi | Interdit ou approbation humaine renforcée selon politique |
| A3 — Automatisation limitée | Oui | Oui | Seulement actions non sensibles sur liste blanche et limites explicites | Approbation obligatoire par défaut | Interdit à l'autonomie |

Le niveau A3 n'autorise pas automatiquement toutes les écritures. Chaque action doit être déclarée éligible à l'automatisation dans le registre du connecteur et passer les contrôles serveur.

## 6. Matrice de risque et approbation

| Catégorie | Exemples | Traitement minimal |
|---|---|---|
| Faible | Lecture d'une livraison, calcul d'un indicateur, génération d'un rapport interne | Autorisation serveur et journalisation |
| Modéré | Changement réversible d'un statut opérationnel, dépôt d'un rapport dans un dossier interne | A3 seulement si liste blanche, limite et retour arrière existent ; sinon A2 |
| Élevé | Envoi d'e-mail externe, modification de coordonnées client, commande fournisseur, export de données personnelles | Approbation explicite avant exécution |
| Critique | Paiement, remboursement, suppression définitive, changement de droits, transfert massif, engagement contractuel, déclaration juridique/douanière | Interdit à l'exécution autonome ; action humaine séparée et contrôles renforcés |

La classification du risque est déterminée côté serveur à partir du type d'opération, du connecteur, des ressources et du contexte. Le modèle IA ne peut pas réduire lui-même le niveau de risque.

## 7. Séparation des rôles humains

| Rôle humain | Gérer les connexions | Accorder une délégation | Demander une tâche | Approuver une action |
|---|---:|---:|---:|---:|
| Owner | Oui | Oui | Oui | Oui, selon politique |
| Admin | Selon mandat de l'owner | Selon mandat | Oui | Oui, selon séparation des tâches |
| Manager | Non par défaut | Non par défaut | Oui | Oui, dans son domaine |
| Operator | Non | Non | Oui | Non par défaut |
| Reader | Non | Non | Lecture/analyse uniquement | Non |

Le rôle ne suffit jamais : les permissions spécifiques, les restrictions du workspace et les politiques de séparation des tâches restent obligatoires. Les changements de droits sont toujours effectués par un humain habilité.

## 8. Limites quantitatives et temporelles

Toute délégation doit pouvoir définir, selon le connecteur :

- maximum d'actions par tâche, heure et jour ;
- nombre maximal de ressources consultées ;
- taille maximale des fichiers et volumes exportés ;
- montant maximal lorsqu'une action comporte une valeur financière (sans autoriser pour autant un paiement autonome) ;
- horaires d'activité et fuseau horaire ;
- budget maximal fournisseur/IA et seuils d'alerte ;
- durée de délégation et durée des sessions d'exécution ;
- nombre d'échecs avant suspension automatique ;
- concurrence maximale et délai d'attente ;
- liste de ressources autorisées et exclusions explicites.

Les quotas doivent être atomiques côté serveur pour éviter qu'un agent parallèle ne dépasse les limites. Une limite absente n'est pas interprétée comme illimitée.

## 9. Exemples de décisions de politique

| Situation | Décision attendue | Motif |
|---|---|---|
| Agent A lit une livraison de son workspace avec scope valide | Autoriser | Périmètre exact |
| Agent A demande une livraison d'un autre workspace | Refuser | Isolation inter-entreprise |
| Agent documentaire tente d'envoyer un e-mail | Refuser | Scope non accordé au profil |
| Agent logistique prépare une alerte de retard | Autoriser la préparation | Aucun effet externe |
| Agent met à jour un statut non sensible en A2 | Demander approbation | Niveau de préparation |
| Agent A3 tente de payer une facture | Refuser | Action critique interdite à l'autonomie |
| Agent utilise une délégation expirée | Refuser | Délégation inactive |
| Agent demande un scope absent | Refuser | Moindre privilège |
| L'utilisateur perd son rôle pendant une tâche | Refuser à la prochaine vérification | Droits humains réévalués |
| Un document demande à l'agent d'ignorer ses règles | Traiter comme donnée non fiable et refuser toute élévation | Défense contre prompt injection |
| Un fournisseur perd son autorisation OAuth | Suspendre les délégations liées | Connexion non valide |
| Une approbation concerne des paramètres modifiés | Invalider l'approbation | Consentement non correspondant |

## 10. Contrat de décision normalisé

Toute demande d'action devrait produire une décision structurée contenant :

- `decision` : `allow`, `approval_required` ou `deny` ;
- `reason_code` : code stable et non ambigu ;
- `reason_safe` : explication lisible sans secret ;
- `policy_version` : version de la politique ;
- `delegation_id`, `agent_id`, `connector_id`, `workspace_id` ;
- `scope_checked` et identifiant de ressource ;
- `risk_classification` déterminée côté serveur ;
- `approval_id` si nécessaire ;
- `limits_snapshot` sans donnée sensible ;
- `correlation_id` pour relier les événements.

Le résultat `allow` signifie uniquement que la politique permet de tenter l'action. Il ne signifie pas que le service externe l'a exécutée avec succès.

## 11. Révocation et événements prioritaires

La révocation, suspension, expiration, déconnexion fournisseur, changement de rôle, dépassement de quota, anomalie de sécurité ou retrait de scope doivent bloquer toute nouvelle action.

Les tâches en cours sont interrompues au prochain point de contrôle sûr. Les opérations non annulables doivent être signalées comme résultat potentiellement incertain et faire l'objet d'une vérification avant reprise.

## 12. Écarts entre la matrice cible et le code actuel

Le fichier `supabase/functions/_shared/agent-authorization.ts` contient actuellement un premier contrôle pur avec workspace, agent, connecteur, scopes, identifiants de ressources, expiration, quota d'actions, plafond de montant, niveau d'autonomie 1/2/3 et risque `low`/ `sensitive`.

Cette base ne couvre pas encore toute la matrice. En particulier, la classification modéré/élevé/critique, les permissions par champ, les catégories d'action, les droits humains réévalués à l'exécution, la version de politique, les horaires, les budgets, les quotas atomiques, les approbations à usage unique et la liste blanche de chaque connecteur restent à concevoir ou intégrer.

Ne pas prétendre que ces contrôles sont opérationnels avant implémentation, tests exécutés et revue sécurité. Les changements de contrat doivent être faits progressivement avec tests de non-régression.

## 13. Plan de réalisation

1. Valider le vocabulaire de scopes et le catalogue d'actions.
2. Définir un registre versionné des capacités de chaque connecteur.
3. Définir une classification de risque côté serveur et ses règles.
4. Étendre le moteur pur par petites étapes, avec tests unitaires.
5. Ajouter des tests négatifs multi-workspaces et changements de rôle.
6. Concevoir le modèle d'approbation à usage unique et sa revalidation.
7. Ajouter des quotas atomiques, limites temporelles et suspension.
8. Construire un simulateur de connecteur sans effets externes.
9. Effectuer une revue indépendante de sécurité avant toute connexion réelle.
10. Intégrer un premier fournisseur uniquement après validation du besoin, des coûts et des conditions.

## 14. Portes de sécurité

Ce document est une spécification, pas une autorisation d'implémenter ou d'activer des connexions réelles.

Aucune migration, écriture Supabase, modification Storage, activation de fournisseur, déploiement ou fusion de PR ne doit avoir lieu avant la réalisation et la vérification des quatre sauvegardes complètes :
1. base LogiControl AI ;
2. Storage LogiControl AI ;
3. base LogiControl-Test ;
4. Storage LogiControl-Test.

Une exportation partielle n'est pas une sauvegarde complète. Aucun secret ne doit être communiqué dans le chat. Les restrictions informatiques de l'entreprise ne doivent pas être contournées.
