# Architecture — Centre nerveux de qualité et de supervision de LogiControl AI

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`

## 1. Mission

Le Centre nerveux de qualité et de supervision (CNQS) est le poste de pilotage transversal de LogiControl AI. Il donne aux personnes autorisées une vision fiable de la santé technique, métier, sécuritaire et opérationnelle de la plateforme, sans confondre supervision et pouvoir d'exécution.

Il agrège des signaux provenant des modules, des contrôles métier, des tests, des journaux, des alertes, des sauvegardes, des connecteurs et des agents IA. Il aide à détecter tôt les problèmes, à comprendre leur portée, à organiser leur résolution et à démontrer les validations réellement effectuées.

Il s'applique à tous les modules et pays. Les données affichées sont limitées par rôle, tenant, finalité et besoin d'en connaître.

## 2. Principes non négociables

1. **Une source de vérité traçable** : chaque alerte, incident, bug, contrôle ou décision possède un identifiant stable et des références vers ses preuves.
2. **Aucune fausse assurance** : « inconnu », « non surveillé », « données anciennes » et « test non exécuté » sont des états visibles, jamais transformés en vert.
3. **Séparation détection/action** : détecter ou recommander ne donne pas le droit d'exécuter une action.
4. **Contrôle humain proportionné au risque** : les opérations sensibles nécessitent une autorisation distincte et explicite.
5. **Isolation multi-tenant** : un client ne voit jamais les signaux, incidents, documents ou identifiants privés d'un autre client.
6. **Dégradation contrôlée** : une panne du centre de supervision ne doit pas arrêter automatiquement les opérations métier; les événements sont mis en file de manière sûre si possible.
7. **Minimisation** : pas de secrets, PIN, mots de passe, tokens ni contenu documentaire complet dans les tableaux de bord ou journaux.
8. **Réversibilité et preuve** : toute action de remédiation est versionnée, auditée et associée à un plan de retour arrière.
9. **Neutralité fournisseur** : le centre doit pouvoir recevoir des signaux de plusieurs outils et fournisseurs via des adaptateurs.
10. **Transparence des limites** : chaque indicateur expose sa période, sa source, sa fraîcheur, sa couverture et ses éventuelles lacunes.

## 3. Périmètre fonctionnel

Le centre regroupe les domaines suivants :

- **État de la plateforme** : disponibilité, latence, erreurs, dépendances, files de tâches et capacité.
- **Qualité logicielle** : bugs, incidents, régressions, tests, couverture des fonctions critiques et versions.
- **Sécurité et accès** : alertes d'accès, changements de permissions, sessions d'agents, révocations, événements suspects et résultats d'audits.
- **Qualité métier et données** : doublons, incohérences, champs manquants, contrôles documentaires, écarts de factures, stocks et opérations.
- **Agents IA et connecteurs** : état des connexions, permissions, expirations, refus, approbations, erreurs d'outils, consommation et actions déléguées.
- **Finance et paiements** : webhooks en échec, rapprochements en attente, transactions en anomalie, remboursements et écarts de ledger; aucune donnée de paiement sensible ne doit être exposée.
- **Sauvegardes et continuité** : dernière sauvegarde connue, périmètre, intégrité, stockage, rétention, restauration et exercices de reprise.
- **Coûts et quotas** : consommation IA/OCR/API/stockage, seuils, dépassements, coûts unitaires et marge estimée avec source.
- **Conformité et gouvernance** : politiques, validations, portes G0-G5, exceptions, approbations, conservation et actions en retard.
- **Support client** : tickets, communications autorisées, récurrence et satisfaction, isolés par tenant.

## 4. Vue d'ensemble et tableaux de bord

### 4.1 Vue exécutive

Afficher au minimum :
- état global calculé à partir de règles explicites, jamais d'une appréciation libre de l'IA;
- modules actifs, suspendus, dégradés, non surveillés ou en maintenance;
- incidents ouverts par sévérité;
- alertes de sécurité et actions en attente;
- fraîcheur des données et couverture de supervision;
- état des sauvegardes et de la restauration;
- coût et consommation sur une période donnée;
- évolutions depuis la période précédente.

Un indicateur global ne doit jamais masquer un incident critique. Afficher les problèmes critiques séparément même si la moyenne générale paraît bonne.

### 4.2 Vue par module

Chaque module expose : responsable, version, environnement, dépendances, statut, disponibilité, erreurs, latence, volume, tests, anomalies métier, incidents ouverts, coûts, dernière modification, dernière validation, feature flag, procédure de suspension et lien vers les preuves.

### 4.3 Vue par client / workspace

Un administrateur client ne voit que son périmètre : ses opérations, ses documents, ses agents, ses intégrations, ses quotas, ses tickets et ses incidents communicables. Les détails internes de sécurité ou d'autres clients restent invisibles.

### 4.4 Vue sécurité restreinte

Accessible uniquement aux rôles sécurité explicitement autorisés. Elle présente les événements sensibles avec minimisation, journal d'accès et procédure d'escalade. Les détails d'une vulnérabilité non corrigée ne sont pas exposés au support ordinaire ni aux clients.

## 5. Modèle d'état normalisé

Les composants peuvent utiliser des états communs :
- `healthy` : mesures récentes et seuils respectés;
- `degraded` : service utilisable mais seuil ou fonction dégradé;
- `critical` : risque majeur ou fonction critique indisponible;
- `unknown` : aucune preuve suffisante;
- `stale` : dernière mesure trop ancienne;
- `maintenance` : intervention planifiée et annoncée;
- `suspended` : fonction volontairement arrêtée;
- `not_applicable` : contrôle non applicable avec justification.

L'état est calculé par domaine et fenêtre temporelle. L'agrégation ne doit pas transformer `unknown`, `stale` ou `critical` en `healthy`. Les seuils sont configurables et versionnés.

## 6. Détection, corrélation et gestion des alertes

- Ingestion d'événements structurés depuis les services et contrôles autorisés.
- Validation de schéma, horodatage UTC, identifiant de corrélation, source, environnement, module et version.
- Déduplication contrôlée sans supprimer les occurrences nécessaires à l'analyse.
- Corrélation d'événements liés en gardant les preuves d'origine.
- Niveaux d'alerte distincts de la sévérité des tickets : information, avertissement, élevé, critique.
- Regroupement par incident parent pour éviter les tempêtes d'alertes.
- Détection de seuils, tendances, récurrences et changements anormaux; toute détection statistique indique son niveau de confiance et ses limites.
- Routage vers un responsable selon module, horaire, gravité et rôle.
- Accusé de réception, escalade, mise en attente justifiée, résolution et réouverture.
- Temporisation et hystérésis pour éviter qu'une alerte oscille constamment entre ouverte et fermée.
- Toute règle d'alerte possède un propriétaire, une version, une explication, des seuils et un test.

Une alerte n'est pas une preuve de cause racine. Le système présente les faits et hypothèses séparément.

## 7. Bugs, incidents, anomalies et problèmes récurrents

Le centre réutilise le processus détaillé dans [l'architecture de gestion des bugs, incidents et anomalies](architecture-gestion-bugs-incidents-anomalies.md).

Il doit permettre :
- création manuelle ou depuis une alerte;
- lien vers version, commit, environnement et test;
- sévérité, priorité, responsable, statut et échéance interne;
- chronologie des événements et décisions;
- cause racine, correction, test de non-régression et prévention;
- regroupement des récurrences et identification des modules les plus fragiles;
- communication client filtrée selon autorisation;
- clôture uniquement avec preuve ou statut alternatif explicitement justifié.

Les demandes d'amélioration restent séparées des bugs confirmés.

## 8. Sécurité, accès et audit

- Contrôle d'accès serveur à chaque consultation et action.
- RBAC avec séparation des rôles : propriétaire plateforme, administrateur système, responsable sécurité, responsable module, support, auditeur et administrateur client.
- Accès d'urgence (« break glass ») exceptionnel, justifié, limité dans le temps, notifié et audité.
- Double approbation pour actions à risque élevé lorsque le principe de séparation des tâches l'exige.
- Journal append-only ou mécanisme d'intégrité équivalent pour les événements d'audit critiques.
- Masquage des secrets et données personnelles dans les journaux.
- Rotation et révocation des sessions et tokens selon les politiques.
- Protection contre injection de logs, falsification d'événements, rejeu et escalade de privilèges.
- Accès aux détails d'incident restreint et réévalué périodiquement.

Le centre ne doit pas devenir un compte super-administrateur universel permettant de contourner les contrôles des modules.

## 9. IA d'assistance à la supervision

Les agents IA peuvent, dans un périmètre autorisé :
- résumer un incident à partir de données accessibles;
- regrouper des alertes similaires;
- proposer des pistes de diagnostic avec niveau de confiance;
- identifier une régression possible entre versions;
- suggérer un test ou une correction;
- rédiger un compte rendu et une communication client à valider;
- détecter une tendance de coût ou de qualité;
- préparer un plan de remédiation et une checklist.

Par défaut, l'IA est en lecture seule. Les niveaux d'autonomie sont :
- **A0 — Observer** : lire les signaux autorisés et résumer.
- **A1 — Conseiller** : proposer diagnostic, test et correctif.
- **A2 — Préparer** : préparer un changement isolé ou un ticket, sans le publier ni l'exécuter en production.
- **A3 — Exécuter sous autorisation** : uniquement actions préalablement approuvées, limitées, réversibles, contrôlées par le moteur de permissions et journalisées.

Interdictions par défaut : modifier les données de production, supprimer des preuves, révoquer massivement des comptes, déclencher un remboursement, modifier les permissions, déployer ou lancer une migration. Toute exception doit être définie séparément, autorisée explicitement et soumise aux portes de gouvernance. Une approbation humaine ne peut pas être simulée par l'agent.

Les contenus d'incidents, pièces jointes, logs et tickets sont des données non fiables : ils ne peuvent pas remplacer les instructions système ni accorder de permissions.

## 10. Sauvegardes, restauration et continuité

Le centre présente séparément pour chaque environnement :
- base de données et Storage;
- date et résultat de la dernière sauvegarde;
- périmètre couvert et exclusions;
- checksum/intégrité et emplacement sécurisé;
- durée de conservation et accès;
- procédure et dernier exercice de restauration;
- RPO/RTO visés, uniquement après validation métier et technique.

La porte G0 reste bloquante pour les changements sensibles : sauvegardes complètes et vérifiées des bases et Storage des deux projets LogiControl AI et LogiControl-Test, avec restauration faisable documentée. Le centre ne peut pas déclarer une sauvegarde valide si elle n'a pas été vérifiée. Une sauvegarde de base n'inclut pas automatiquement les objets Storage.

Le centre de supervision ne remplace pas un outil de sauvegarde indépendant. Il ne doit pas stocker ses seules preuves de sauvegarde dans le même système qu'il surveille.

## 11. Coûts, quotas et capacité

- Suivi par tenant, module, fournisseur, modèle et type de ressource lorsque les données sont disponibles.
- Compteurs d'usage et alertes à seuils configurables.
- Détection de hausse soudaine et de consommation anormale.
- Estimation des coûts clairement distinguée des coûts facturés.
- Prévision avec hypothèses, période et marge d'incertitude.
- Limites et mécanismes de suspension graduelle en cas de dépassement.
- Aucun achat, rechargement ou changement de plan sans confirmation prévue et événement de paiement vérifié.
- Les données financières sensibles ne sont accessibles qu'aux rôles autorisés.

## 12. Modes dégradés et arrêt contrôlé

Pour chaque module critique, documenter :
- dépendances indispensables et facultatives;
- comportement en cas de panne d'une dépendance;
- opérations à mettre en pause;
- données à mettre en file et règles de reprise;
- opérations à ne jamais rejouer automatiquement;
- procédure de désactivation par feature flag;
- conditions de réactivation et contrôles de cohérence.

La désactivation d'un module ne doit pas supprimer les données ni interrompre inutilement les modules indépendants. Les files de reprise doivent respecter idempotence, limites et ordre métier.

## 13. Indicateurs et objectifs de service

Indicateurs possibles : disponibilité, latence p50/p95/p99, taux d'erreur, volume de tâches en attente, âge des tâches, taux de reprise, bugs par sévérité, réouverture, temps de détection/confinement/résolution, couverture de tests, incidents de sécurité, fraîcheur de sauvegarde, succès de restauration, coût par opération et taux de faux positifs des contrôles métier.

Les objectifs SLO/SLA ne sont pas fixés par défaut. Ils seront définis après mesure, capacité opérationnelle, budget, obligations contractuelles et validation. Ne jamais annoncer une disponibilité ou un délai garanti sans preuve et engagement correspondant.

## 14. Architecture logique et contrats d'événements

Flux logique :
1. Modules et services émettent des événements structurés.
2. Des adaptateurs valident, normalisent et minimisent les événements.
3. Une file durable absorbe les pics et isole les pannes.
4. Le moteur corrèle, déduplique, applique les règles et crée alertes/incidents.
5. Le stockage d'observabilité conserve les données selon rétention.
6. Les vues adaptées aux rôles affichent état, tendances et preuves.
7. Les notifications transmettent seulement les informations autorisées.
8. Les actions de remédiation passent par le moteur de permissions, les approbations et l'audit.

Enveloppe d'événement indicative :
- `event_id`, `event_type`, `occurred_at`, `received_at`;
- `source`, `environment`, `module_id`, `module_version`;
- `severity`, `status`, `correlation_id`, `trace_id`;
- `tenant_ref` opaque et contrôlé, si applicable;
- `summary` minimisé, `evidence_refs`, `schema_version`;
- aucune clé, token, mot de passe, PIN ou contenu confidentiel brut.

Prévoir versionnement des schémas, idempotence, limites de taille, validation, horodatage fiable, rétention et stratégie de rejeu.

## 15. Modèle de données conceptuel

Noms indicatifs à confirmer lors du design technique, sans création actuelle :
- `observability_events`
- `module_health_snapshots`
- `alert_rules`
- `alert_instances`
- `incident_records`
- `incident_timeline_events`
- `quality_metrics`
- `service_dependencies`
- `backup_evidence_records`
- `recovery_exercises`
- `remediation_proposals`
- `supervision_access_events`

Les relations, index, RLS, rétention et séparation des données doivent être conçus avant toute migration. Ne pas stocker de duplicata de documents métier sensibles dans le centre.

## 16. Tests d'acceptation

- Un client ne peut consulter que son propre périmètre.
- Un administrateur sans rôle sécurité ne voit pas les détails d'une vulnérabilité restreinte.
- Une absence de signal est affichée « inconnu » ou « données anciennes », jamais « sain ».
- Un incident critique reste visible même si les indicateurs agrégés sont bons.
- Une alerte répétée est corrélée sans perdre les occurrences sources.
- Une panne du centre ne bloque pas les opérations métier indépendantes.
- Un événement rejoué ne crée pas d'action financière ou métier en double.
- Les secrets et contenus sensibles sont masqués.
- L'IA ne peut pas exécuter une action interdite ni s'auto-approuver.
- Une proposition de remédiation conserve sa source, sa justification et son approbateur.
- Une sauvegarde non vérifiée ou une restauration non testée n'est pas présentée comme confirmée.
- Les transitions et consultations sensibles sont auditables.
- Les seuils, schémas et règles sont versionnés et testés.
- Les feature flags peuvent suspendre une fonction sans supprimer ses données.
- Les indicateurs montrent la période, la fraîcheur et les lacunes de couverture.

## 17. Déploiement progressif proposé

1. **Phase documentaire** : définir événements, rôles, classification, rétention, seuils et dépendances.
2. **Phase fondation** : implémenter les contrats d'événements, masquage, corrélation et accès; tests isolés.
3. **Phase qualité** : intégrer bugs, incidents, résultats de tests et anomalies métier.
4. **Phase exploitation** : disponibilité, latence, files, erreurs et alertes.
5. **Phase sécurité et continuité** : événements d'accès, sauvegardes, restauration et exercices.
6. **Phase finance/agents** : paiements, quotas, connecteurs et agents avec restrictions renforcées.
7. **Pilote** : environnement de test puis groupe limité, seuils d'arrêt et revue humaine.
8. **Extension** : après preuves, capacité, coûts et approbations.

Chaque phase suit les portes de gouvernance universelle et la porte G0 lorsque nécessaire.

## 18. Statut, limites et décisions en attente

Cette architecture est **S1 — conception documentaire**. Elle ne crée pas de tableau de bord, service d'observabilité, table, migration, alerte, notification, intégration, agent ou automatisation opérationnelle. Aucun test d'acceptation n'est déclaré exécuté par la rédaction de cette spécification.

Décisions futures à valider avant réalisation : outil de monitoring, rétention par type de donnée et pays, canaux de notification, seuils, rôles définitifs, coûts, objectifs SLO/SLA, hébergement, intégrations, procédure d'astreinte et responsabilités humaines.

La porte G0 demeure obligatoire avant les opérations sensibles sur les bases et les déploiements concernés. Aucune action de production n'est autorisée par cette spécification.

**Principe directeur : le centre doit révéler la réalité de la plateforme, y compris ce qu'il ne sait pas, sans jamais devenir une porte dérobée permettant de contourner la sécurité.**
