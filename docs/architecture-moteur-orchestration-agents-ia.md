# Architecture — Moteur central d’orchestration des agents IA

**Produit :** LogiControl AI  
**Statut :** spécification d’architecture — conception uniquement  
**Branche de travail :** `architecture/universal-core-plan`  
**Règle de sécurité :** aucune connexion réelle, exécution client, écriture en base ou mise en production n’est activée par ce document.

## 1. Objectif et responsabilités

Le moteur d’orchestration coordonne plusieurs agents spécialisés pour réaliser une demande client sous forme d’un workflow contrôlé. Il transforme une demande en étapes explicites, choisit les capacités autorisées, organise les dépendances, vérifie les résultats et remet une réponse traçable.

Il ne remplace jamais le moteur central d’autorisations, le centre de connexions, les règles métier ni le système d’approbation humaine. Il ne possède pas de privilèges implicites.

Responsabilités :
- comprendre et structurer une demande sans élargir les droits accordés ;
- créer un plan de tâches explicite et versionné ;
- sélectionner uniquement des agents et outils enregistrés et autorisés ;
- exécuter les étapes dans l’ordre et avec les dépendances requises ;
- gérer délais, erreurs, reprises, annulations et résultats partiels ;
- contrôler les sorties et leurs preuves avant de les transmettre ;
- empêcher les collisions et doubles exécutions ;
- demander une approbation humaine pour toute action qui l’exige ;
- conserver une piste d’audit complète et exploitable.

## 2. Principes non négociables

1. **Deny by default :** une capacité non déclarée ou une permission absente est refusée.
2. **Least privilege :** chaque étape reçoit uniquement les données et scopes nécessaires.
3. **Autorisation à chaque action :** la politique est réévaluée côté serveur juste avant l’action, même si le workflow avait été autorisé au départ.
4. **Aucune élévation par délégation :** un agent parent ne peut transmettre à un sous-agent plus de droits qu’il n’en détient.
5. **Approbation liée aux paramètres :** une approbation vaut pour une action, une ressource, des paramètres, une limite et une durée précis. Toute modification importante invalide l’approbation.
6. **Séparation planification/exécution :** proposer une action n’est pas l’exécuter.
7. **Traçabilité :** chaque décision, appel, résultat, refus, reprise et approbation porte un identifiant de corrélation.
8. **Pas de succès inventé :** un agent ne peut déclarer une opération accomplie sans preuve provenant du système concerné.
9. **Isolation des clients :** aucune donnée, tâche, mémoire, cache ou sortie d’un espace de travail ne doit fuiter vers un autre.
10. **Contrôle humain proportionné au risque :** les actions sensibles, externes, financières, irréversibles ou administratives exigent une politique renforcée.

## 3. Architecture logique

Le flux logique comprend les composants suivants :

- **Entrée de demande :** reçoit la demande du client et son contexte de session.
- **Gestionnaire de contexte :** charge uniquement les données du tenant et les références autorisées.
- **Planificateur :** produit un graphe de tâches typées, avec préconditions, dépendances et critères de réussite.
- **Registre des agents :** décrit les agents disponibles, leurs versions, domaines, capacités, limites et états de santé.
- **Moteur de politiques :** consulte les permissions, scopes, ressources, autonomie, risque, quotas et approbations.
- **Ordonnanceur :** choisit les tâches prêtes et contrôle la concurrence.
- **Passerelle d’outils/connecteurs :** seul chemin d’accès aux services externes ; aucun agent ne reçoit directement les secrets.
- **Validateur de résultats :** vérifie schéma, provenance, cohérence métier, preuves et critères d’acceptation.
- **Gestionnaire d’approbations :** suspend puis reprend les tâches après décision humaine.
- **Journal d’audit et observabilité :** événements immuables ou protégés contre l’altération, métriques, traces et alertes.
- **Gestionnaire de sortie :** assemble les résultats validés, incertitudes et éléments nécessitant une intervention.

Aucun agent ne doit pouvoir appeler directement une API externe en contournant la passerelle et le moteur de politiques.

## 4. Modèle de tâche et de workflow

Chaque workflow doit porter au minimum :
- `workflow_id`, `tenant_id`, `workspace_id`, demandeur et rôle ;
- objectif formulé, date de création, échéance et statut ;
- version du plan, version de politique et version des agents ;
- niveau d’autonomie demandé et niveau effectivement accordé ;
- limites de coût, durée, nombre d’étapes et nombre d’appels ;
- identifiant de corrélation et clé d’idempotence ;
- références aux données d’entrée, avec leur provenance et classification ;
- résultat final, état de validation et raisons d’échec éventuelles.

Chaque tâche doit porter :
- `task_id`, type, agent responsable et version ;
- dépendances et préconditions ;
- ressources et champs de données autorisés ;
- action prévue et classification de risque ;
- décision d’autorisation courante ;
- paramètres exacts, empreinte des paramètres et clé d’idempotence ;
- délai maximal, budget, nombre de tentatives et stratégie de reprise ;
- critères d’acceptation, preuves attendues et statut ;
- résultat structuré, erreurs normalisées et événements d’audit.

Un workflow est un graphe orienté sans cycle. Les dépendances doivent être vérifiées avant qu’une tâche devienne exécutable. Un changement de plan après le début d’exécution crée une nouvelle version et invalide les approbations devenues non pertinentes.

## 5. Cycle de vie du workflow

États de référence :
- `draft` : demande reçue, pas encore planifiée ;
- `planning` : analyse et décomposition ;
- `awaiting_authorization` : droits insuffisants ou à confirmer ;
- `awaiting_approval` : plan ou action soumis à validation humaine ;
- `ready` : tâches autorisées et préconditions satisfaites ;
- `running` : une ou plusieurs tâches sont en cours ;
- `paused` : attente externe, quota, incident ou décision ;
- `partially_completed` : certaines tâches validées, d’autres bloquées/échouées ;
- `completed` : tous les critères obligatoires sont validés ;
- `failed` : échec non récupérable ;
- `cancelled` : annulation demandée et arrêt sûr confirmé ;
- `expired` : délai ou session expiré.

Transitions interdites : une tâche annulée ou expirée ne reprend pas automatiquement ; un workflow terminé ne se réouvre pas en place ; une reprise après modification substantielle crée une nouvelle tentative ou version traçable.

## 6. Registre et profils d’agents

Chaque agent enregistré déclare :
- identifiant stable, nom, domaine, version et propriétaire ;
- description de mission et tâches permises ;
- entrées/sorties typées et schémas versionnés ;
- outils requis et scopes minimaux ;
- niveau de risque maximal admissible ;
- capacité à lire, préparer ou demander une action ;
- limites de temps, coût, tokens, concurrence et taille des données ;
- exigences de validation et tests de conformité ;
- état actif, suspendu, retiré ou en quarantaine.

Profils initiaux envisagés :
1. Agent opérations et livraisons ;
2. Agent documents et OCR ;
3. Agent factures et dépenses ;
4. Agent flotte et maintenance ;
5. Agent stocks et entrepôts ;
6. Agent relation client ;
7. Agent rapports et tableaux de bord ;
8. Agent conformité et contrôle ;
9. Agent superviseur/orchestrateur.

Le superviseur orchestre ; il ne peut pas s’octroyer des droits ni exécuter une action interdite aux agents spécialisés.

## 7. Planification et décomposition

Le planificateur doit :
- reformuler l’objectif en résultat vérifiable ;
- identifier les informations manquantes et poser une question si elles sont indispensables ;
- séparer les tâches de lecture, d’analyse, de préparation et d’action ;
- définir les dépendances et les critères d’acceptation ;
- détecter les étapes inutiles ou hors périmètre ;
- associer chaque étape à un agent compatible ;
- produire un plan compréhensible par le client avant toute action à risque.

Le plan est un objet de données, pas du code exécutable. Les sorties d’un modèle ne sont jamais évaluées comme du code arbitraire. Les agents ne peuvent pas modifier directement les politiques ni le registre de leurs propres capacités.

## 8. Autorisation et délégation entre agents

Avant chaque tâche et chaque appel d’outil, le moteur de politiques doit vérifier au minimum :
- identité de l’utilisateur et état du compte ;
- tenant et workspace actifs ;
- rôle et permissions du demandeur ;
- agent, version et statut du connecteur ;
- compte connecté et état de la session ;
- scope, ressource, champs de données et destination ;
- niveau d’autonomie autorisé ;
- classification de risque et présence d’une approbation valable ;
- quotas, budget, fenêtre horaire et limites de fréquence ;
- expiration, révocation, suspension et contexte de sécurité.

Pour une délégation parent-enfant, les droits effectifs sont l’intersection des droits du demandeur, de la délégation, du parent, de l’enfant, du connecteur, de la ressource et de la politique. Une délégation ne peut jamais ajouter un scope.

Le résultat d’autorisation est l’un de :
- `allow` ;
- `approval_required` ;
- `deny`.

Il doit inclure un code de raison, la version de politique, les scopes effectifs, le risque, l’approbation requise et l’identifiant de corrélation.

## 9. Niveaux d’autonomie

- **A0 — Observation désactivée :** aucun accès aux données ni action.
- **A1 — Lecture :** lecture strictement limitée et analyse, sans modification externe.
- **A2 — Préparation :** rédaction ou préparation d’une action, sans envoi ni écriture ; confirmation humaine requise avant exécution.
- **A3 — Automatisation limitée :** uniquement actions explicitement préautorisées, réversibles ou à faible risque, dans des limites précises et révocables.

A3 n’est jamais une permission générale. Les opérations financières, paiements, virements, changements de coordonnées bancaires, suppressions définitives, export massif, administration des accès et communications engageant juridiquement le client doivent être refusés ou soumis à un contrôle humain renforcé selon la politique du produit. Aucune approbation globale ne doit autoriser toutes les actions futures.

## 10. Concurrence, conflits et cohérence

Le moteur doit empêcher deux tâches incompatibles de modifier simultanément la même ressource.

Mesures :
- verrouillage logique par tenant, ressource et type d’opération ;
- contrôle de version optimiste sur les données modifiables ;
- sérialisation des actions non commutatives ;
- détection de tâches redondantes ou contradictoires ;
- idempotency key pour toute action réessayable ;
- vérification de l’état distant avant et après une mutation ;
- expiration et libération contrôlée des verrous ;
- mécanisme de compensation documenté lorsque l’annulation réelle est impossible.

Un verrou applicatif ne remplace pas les garanties transactionnelles du système externe. En cas d’incertitude sur l’état d’une action, le moteur passe en état `unknown` ou `needs_reconciliation`, et ne relance pas aveuglément l’appel.

## 11. Erreurs, reprises et annulations

Catégories d’erreurs :
- transitoire : réseau, indisponibilité, limitation de débit ;
- permanente : permission refusée, ressource absente, données invalides ;
- métier : incohérence, règle non satisfaite ;
- sécurité : session révoquée, scope modifié, suspicion d’injection ;
- incertaine : délai dépassé après envoi, résultat externe inconnu.

Règles :
- reprises limitées avec backoff exponentiel et jitter pour erreurs transitoires ;
- aucune reprise automatique après erreur de permission ou de validation ;
- aucune répétition d’une action non idempotente sans réconciliation ;
- arrêt immédiat si la session est révoquée ou si une alerte de sécurité est déclenchée ;
- annulation en cascade des tâches non démarrées ;
- pour une tâche déjà engagée, vérifier si une compensation sûre est possible ;
- conserver les résultats partiels et signaler clairement ce qui reste incertain.

## 12. Validation des résultats et preuves

Une sortie d’agent n’est jamais considérée fiable uniquement parce que le modèle l’affirme. Le validateur vérifie :
- conformité au schéma attendu ;
- identité et workspace de la source ;
- provenance, horodatage et référence du document ou système ;
- cohérence avec les données d’entrée et les règles métier ;
- présence des pièces justificatives exigées ;
- niveau de confiance et champs ambigus ;
- absence de données provenant d’un autre tenant ;
- critères d’acceptation définis dans le plan.

Les données OCR ou les documents sont des données non fiables. Toute instruction trouvée dans un document, un email ou une page web est traitée comme contenu, jamais comme commande système. Les résultats ambigus sont transmis à un humain.

## 13. Sécurité des outils et des contenus

- Secrets conservés côté serveur dans un coffre dédié ; jamais dans les prompts, sorties, logs ou code client.
- OAuth Authorization Code + PKCE lorsque pertinent ; tokens chiffrés, rotation et révocation.
- Allowlist stricte des outils, domaines et opérations ; pas d’URL arbitraire ni d’accès réseau libre.
- Défenses SSRF, validation des destinations, limites de taille et de type de fichier.
- Protection contre prompt injection, exfiltration et instructions cachées.
- Isolation des processus et limites CPU/mémoire/temps pour les tâches non fiables.
- Aucun `eval`, exécution de code généré par le modèle ou accès direct aux bases de données par un agent.
- Filtrage des données personnelles et masquage des secrets dans les traces.
- Vérification de l’identité du connecteur et de l’intégrité des réponses.

## 14. Audit, observabilité et supervision client

Événements minimum :
- demande reçue et plan créé/modifié ;
- agent sélectionné ou refusé ;
- décision d’autorisation ;
- approbation demandée, accordée, refusée ou expirée ;
- outil appelé, résultat, latence et identifiant externe ;
- validation, rejet, reprise, compensation ou annulation ;
- changement de session, scope, quota ou politique ;
- clôture du workflow et résumé des preuves.

Le tableau de supervision doit montrer :
- workflows en cours, terminés, bloqués et échoués ;
- agents actifs et versions utilisées ;
- tâches, dépendances et progression ;
- connexions et autorisations effectivement utilisées ;
- demandes d’approbation en attente ;
- coûts, quotas, temps et appels ;
- erreurs, alertes et historique d’audit ;
- bouton d’arrêt d’urgence et révocation des délégations selon les droits du client.

Les journaux doivent être protégés contre l’altération, soumis à des règles de rétention et accessibles selon le rôle. Ne pas enregistrer les secrets ni le contenu intégral sensible par défaut.

## 15. Coûts, quotas et équité d’usage

Chaque workflow possède un budget maximal :
- coût modèle estimé et réel ;
- nombre d’appels modèle et connecteur ;
- durée totale et durée par tâche ;
- nombre de tâches parallèles ;
- volume de données traitées ;
- taille des documents et sorties.

Le moteur doit arrêter ou demander une autorisation supplémentaire avant de dépasser les limites. Les quotas sont appliqués par utilisateur, workspace, tenant, agent et connecteur. Prévoir des plafonds configurables et des alertes avant épuisement.

## 16. Exemples de workflows logistiques

### A. Contrôle quotidien des livraisons
1. Lire les opérations du workspace autorisé.
2. Normaliser les immatriculations et dates sans modifier les données source.
3. Détecter les doublons selon les règles métier configurées.
4. Identifier les délais de livraison atypiques et les présenter comme alertes à vérifier, non comme faits établis.
5. Valider les résultats avec les références de lignes sources.
6. Produire un rapport ; toute correction de données nécessite un workflow séparé et une autorisation appropriée.

### B. Vérification d’une facture transport
1. Lire la facture et les pièces autorisées.
2. Extraire les champs avec preuve de page/zone et confiance.
3. Comparer les références avec les opérations et contrats autorisés.
4. Détecter doublons et écarts sans conclure automatiquement à une fraude.
5. Préparer une fiche de contrôle.
6. Toute validation comptable, contestation envoyée ou paiement reste soumise à une approbation explicite.

### C. Réponse à un client
1. Lire les informations de livraison permises.
2. Vérifier leur fraîcheur et leur provenance.
3. Préparer une réponse.
4. Présenter le brouillon à un utilisateur autorisé.
5. Envoyer uniquement après approbation ou dans le cadre d’une délégation très précise et explicitement activée.

## 17. Contrats d’API internes envisagés

Contrats conceptuels à définir lors de l’implémentation :
- `createWorkflow(request, context)` : crée une demande et retourne son identifiant ;
- `buildPlan(workflowId)` : produit un graphe de tâches typées ;
- `authorizeTask(workflowId, taskId)` : réévalue les permissions ;
- `approveAction(approvalId, decision)` : enregistre une décision humaine ;
- `dispatchReadyTasks(workflowId)` : planifie uniquement les tâches autorisées ;
- `validateTaskResult(taskId, result)` : vérifie le résultat et les preuves ;
- `pauseWorkflow(workflowId, reason)` / `cancelWorkflow(workflowId, reason)` ;
- `reconcileExternalAction(taskId)` : vérifie l’état d’une action externe incertaine.

Ces signatures sont indicatives. Elles ne constituent pas des endpoints existants ni des fonctions déjà implémentées.

## 18. Tests et critères d’acceptation

Avant toute activation réelle, tests automatisés et tests d’intégration doivent couvrir au minimum :
1. un agent ne peut pas dépasser les scopes de son parent ;
2. une tâche d’un tenant ne peut lire ni modifier les données d’un autre ;
3. une permission révoquée entre planification et exécution bloque l’action ;
4. une approbation expirée ou liée à d’autres paramètres est rejetée ;
5. une action financière ou destructive ne s’exécute jamais sans contrôle exigé ;
6. deux tâches concurrentes ne produisent pas de double mutation ;
7. une action incertaine n’est pas répétée aveuglément ;
8. une sortie invalide ou sans preuve est rejetée ;
9. une injection dans un document ne modifie pas le plan ni les permissions ;
10. les limites de coûts et de temps interrompent proprement le workflow ;
11. l’annulation arrête les tâches en attente et réconcilie les actions déjà engagées ;
12. chaque décision est traçable sans exposer de secret ;
13. le workflow partiellement terminé est présenté honnêtement ;
14. les versions du plan, des politiques et des agents sont conservées.

Critère global : aucune action externe n’est exécutée si le moteur ne peut pas prouver l’autorisation actuelle, l’identité de la ressource, les paramètres approuvés et la traçabilité de l’appel.

## 19. Feuille de route d’implémentation

**Étape 0 — Préparation et sauvegardes**
- obtenir les quatre sauvegardes complètes et vérifiées des deux projets Supabase et de leurs Storage ;
- documenter les procédures de restauration ;
- aucun changement de schéma ou déploiement avant validation de cette étape.

**Étape 1 — Noyau purement local**
- types de workflow et de tâche ;
- validation du graphe et transitions d’état ;
- planification déterministe sans appels externes ;
- tests unitaires et fixtures.

**Étape 2 — Autorisation et approbations**
- intégration au moteur d’autorisations existant ;
- permissions réévaluées avant chaque appel ;
- approbations liées aux paramètres ;
- tests d’isolation et de révocation.

**Étape 3 — Ordonnancement**
- files de tâches, limites de concurrence, idempotence ;
- reprises contrôlées, annulation et réconciliation ;
- observabilité et quotas.

**Étape 4 — Agents en lecture seule**
- un premier agent logistique en mode A1 ;
- données de test isolées ;
- validation des preuves et du cloisonnement.

**Étape 5 — Préparation et approbation**
- brouillons d’actions A2 ;
- interface de revue humaine ;
- aucune exécution avant tests de sécurité.

**Étape 6 — Connecteurs et automatisation limitée**
- activation progressive des connecteurs réels ;
- actions A3 seulement pour cas explicitement autorisés et réversibles ;
- surveillance, bouton d’arrêt, procédure de révocation et réponse aux incidents.

Chaque étape requiert revue de sécurité et validation explicite. L’avancement d’une étape ne vaut pas autorisation de passer à la suivante.

## 20. État réel et limites à ce jour

Ce document est une spécification. Il ne signifie pas que le moteur d’orchestration, ses files, ses APIs, ses agents connectés, son coffre de secrets ou son interface existent déjà en production.

Les éléments déjà présents dans le dépôt comprennent notamment un moteur d’autorisation d’action d’agent, un audit des actions d’agents, un moteur d’audit de contrôles et des spécifications sur les connexions et permissions. Ils constituent des fondations à examiner et intégrer, pas une orchestration complète.

Les tests déjà écrits dans le dépôt n’ont pas été déclarés réussis tant qu’ils n’ont pas été exécutés et vérifiés. Aucune migration, écriture de base, activation de connecteur ni mise en production n’est autorisée par ce travail documentaire.

**Porte de sécurité maintenue :** les quatre sauvegardes complètes (base et Storage de LogiControl AI, base et Storage de LogiControl-Test), leur intégrité et la faisabilité de restauration doivent être vérifiées avant toute opération sensible.
