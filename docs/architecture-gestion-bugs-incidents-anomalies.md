# Architecture — gestion des bugs, incidents et anomalies de LogiControl AI

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`

## 1. Objectif et champ d'application

Mettre en place un processus commun pour détecter, déclarer, qualifier, prioriser, corriger, vérifier et prévenir les bugs, incidents et anomalies dans tous les modules présents et futurs de LogiControl AI : comptes, workspaces, opérations, flotte, documents/OCR, factures, stocks, paiements, abonnements, connecteurs, agents IA, administration, API et infrastructure.

La gestion des défauts fait partie du cycle obligatoire de conception, développement, tests, validation et activation. Aucun module n'est exempté. Le niveau de contrôle dépend du risque, mais chaque défaut doit avoir un propriétaire, un statut et une trace.

## 2. Distinguer les catégories

- **Bug logiciel** : comportement du code différent du comportement attendu, reproductible ou confirmé par des preuves.
- **Incident opérationnel** : interruption, dégradation, indisponibilité, retard ou échec d'un service.
- **Anomalie métier/donnée** : donnée incohérente, doublon, valeur impossible, document manquant ou résultat suspect. Une anomalie n'est pas automatiquement une fraude.
- **Incident de sécurité/confidentialité** : accès non autorisé, fuite, exposition de secret, altération ou perte de données, abus de permission, compromission ou suspicion crédible.
- **Demande d'amélioration** : comportement existant conforme, mais évolution souhaitée. Ne pas la classer artificiellement comme bug.

Un même événement peut avoir plusieurs enregistrements liés (par exemple bug technique + incident client + anomalie de données). Garder un incident parent et des tickets enfants lorsque cela facilite le suivi.

## 3. Cycle de vie obligatoire

1. **Détection** : tests automatisés, surveillance, journaux, alertes, support client, contrôle métier, audit ou signalement utilisateur.
2. **Enregistrement** : créer un identifiant unique, horodatage UTC, module/version, environnement, résumé, impact observé et preuves minimisées.
3. **Qualification** : reproduire si possible, déterminer portée, fréquence, clients/workspaces affectés, données et services concernés, sécurité, coûts et risque de propagation.
4. **Priorisation** : attribuer une sévérité et une priorité distinctes. La sévérité décrit l'impact; la priorité organise l'ordre de traitement.
5. **Confinement** : si nécessaire, désactiver le module ou la fonction concernée, couper un connecteur, limiter les opérations, activer un mode dégradé ou revenir à une version sûre. Préserver les preuves.
6. **Correction** : branche isolée, revue de code, tests de reproduction, test de non-régression et plan de retour arrière.
7. **Validation** : vérifier dans l'environnement prévu, contrôler les effets secondaires, les permissions et les données; faire valider le métier pour les règles métier.
8. **Déploiement progressif** : appliquer les portes de gouvernance et la porte G0 de sauvegarde lorsqu'une opération sensible l'exige. Surveiller après correction.
9. **Clôture** : documenter la cause, la correction, les versions affectées/corrigées, les preuves de tests réellement exécutés, les clients informés si nécessaire et les actions préventives.
10. **Prévention** : ajouter test, alerte, validation d'entrée, garde-fou, documentation ou amélioration de processus pour réduire la répétition.

Un ticket ne peut pas être fermé sur la seule base d'un changement de code. La correction doit être vérifiée et la preuve attachée. Si le problème revient, rouvrir le ticket ou créer un incident lié.

## 4. Niveaux de sévérité

| Niveau | Définition indicative | Exemples | Réponse attendue |
|---|---|---|---|
| S0 — Critique | Sécurité, confidentialité, perte/corruption de données, paiement erroné massif, compromission ou service central inutilisable avec impact majeur | fuite inter-tenant, accès non autorisé, double débit confirmé à grande échelle | Confinement immédiat, escalade au responsable, suspension de la fonction touchée si nécessaire |
| S1 — Élevée | Fonction essentielle indisponible ou résultat gravement incorrect pour plusieurs utilisateurs/clients, sans solution de contournement sûre | import principal bloqué, facturation incorrecte, agent exécutant une action hors périmètre | Traitement urgent, contournement sûr, suivi rapproché |
| S2 — Moyenne | Fonction importante dégradée, impact limité ou contournement sûr disponible | export défectueux, calcul secondaire erroné | Correction planifiée et suivie |
| S3 — Faible | Défaut visuel ou gêne limitée sans impact sur les données, la sécurité ou les transactions | libellé, alignement, filtre non essentiel | Traitement dans le cycle normal |
| S4 — Information | Question, observation ou amélioration non bloquante à qualifier | suggestion, comportement à clarifier | Analyse et classement approprié |

La sévérité doit être réévaluée si l'impact change. Une vulnérabilité suspectée est traitée avec prudence et accès restreint, sans attendre une reproduction publique.

## 5. Priorité et objectifs de prise en charge

La priorité est calculée à partir de la sévérité, du nombre de clients touchés, de l'exposition des données, de la possibilité de contourner le problème, de la récurrence, de l'impact financier et des dépendances.

Des objectifs internes de prise en charge peuvent être définis par contrat et capacité opérationnelle. Ils ne constituent pas une promesse de SLA tant qu'ils ne sont pas validés, financés, contractualisés et supervisés. Ne jamais promettre un délai de résolution garanti sur la seule base de cette spécification.

## 6. Informations minimales d'un ticket

- Identifiant stable et type (bug, incident, anomalie, sécurité, amélioration).
- Titre factuel, description, résultat attendu et résultat observé.
- Date/heure UTC, module, version, commit et environnement.
- Sévérité, priorité, statut, responsable et déclarant (si autorisé).
- Workspace/client concerné sous identifiant interne non directement exposé.
- Étapes de reproduction, fréquence et portée estimée.
- Identifiants de corrélation, codes d'erreur et traces expurgées.
- Captures ou pièces jointes après vérification de l'absence de secrets et données excessives.
- Cause racine (lorsqu'elle est connue), correctif, test de reproduction et test de non-régression.
- Historique des décisions, validations, communications et liens vers les changements.
- Date de clôture, version corrigée et mesure préventive.

Ne jamais enregistrer mots de passe, clés API, jetons OAuth, secrets, codes OTP, données de carte, PIN Mobile Money, contenu complet de documents sensibles ou données personnelles non nécessaires dans un ticket ou un journal.

## 7. Protection des clients et isolation multi-tenant

- Les tickets internes peuvent référencer un workspace, mais l'accès aux détails doit être autorisé côté serveur.
- Un client ne voit que ses propres tickets, incidents et communications, jamais ceux d'un autre tenant.
- Les agents IA peuvent aider au triage uniquement avec des permissions explicites et des données minimisées; ils ne peuvent pas clôturer seuls un incident de sécurité, effacer une preuve ou modifier les données de production.
- Les exports et pièces jointes sont privés, contrôlés, journalisés et soumis à une durée de conservation.
- Les journaux techniques doivent masquer secrets, tokens et données personnelles; utiliser des identifiants de corrélation plutôt que copier les contenus.
- Les notifications client doivent être exactes, sans révéler des informations sur d'autres clients ni spéculer sur la cause.

## 8. Règles particulières pour les incidents de sécurité

1. Restreindre immédiatement l'accès au dossier et limiter la diffusion des détails.
2. Préserver journaux, horodatages, empreintes et éléments utiles sans altérer les preuves.
3. Révoquer ou renouveler les secrets compromis par une procédure contrôlée; ne jamais copier le secret dans le ticket.
4. Évaluer les comptes, tenants, ressources, périodes et données potentiellement concernés.
5. Contenir l'incident et suspendre la fonction ou le connecteur si nécessaire.
6. Faire intervenir le responsable sécurité et les personnes autorisées; suivre les obligations légales et contractuelles de notification applicables au pays concerné.
7. Documenter les décisions, les notifications requises, la remédiation et la prévention.
8. Réaliser une revue post-incident sans blâme, centrée sur les causes systémiques.

Ne pas publier de détails exploitables sur une vulnérabilité avant correction coordonnée. Les signalements sensibles utilisent un canal restreint, distinct du support ordinaire.

## 9. Surveillance et prévention

Prévoir progressivement, selon les modules :
- suivi des erreurs applicatives et exceptions;
- disponibilité, latence et taux d'échec des fonctions critiques;
- échecs d'import/export, OCR, tâches asynchrones et connecteurs;
- échecs et délais de webhooks, rapprochement des paiements et idempotence;
- refus d'autorisation anormaux et accès inhabituels;
- incohérences de données, doublons et résultats de contrôles métier;
- files de tâches en attente, tentatives, reprises et dead-letter queue;
- coûts anormaux, quotas et consommation IA;
- alertes avec seuils, propriétaire, procédure d'escalade et test périodique.

Les alertes doivent être actionnables et limiter les faux positifs. La supervision ne doit pas collecter plus de données que nécessaire.

## 10. Tableau de bord qualité et indicateurs

Mesurer, par module et période :
- bugs ouverts par sévérité et ancienneté;
- incidents actifs, temps de détection et temps de confinement;
- délai de prise en charge et délai de résolution, avec médiane et percentiles;
- taux de réouverture et récurrence;
- défauts détectés en production par rapport aux tests;
- taux d'échec des tests et régressions;
- clients/workspaces touchés, sans exposer leur identité dans les vues globales;
- incidents de sécurité et état des actions correctives;
- disponibilité et taux d'erreur des fonctions critiques.

Les indicateurs ne doivent pas inciter à fermer rapidement les tickets au détriment de la qualité. Présenter les données manquantes et les limites de mesure.

## 11. Critères de clôture

Un bug peut être clôturé seulement si :
- la cause est connue ou l'incertitude restante est explicitement documentée;
- le correctif est relu et versionné;
- le scénario de reproduction échoue avant et réussit après lorsque cela est testable;
- les tests de non-régression pertinents ont été réellement exécutés;
- les contrôles de sécurité, d'isolation et de permissions applicables sont vérifiés;
- les données affectées ont été évaluées et réparées par une procédure autorisée si nécessaire;
- la documentation, la surveillance et la communication sont mises à jour;
- le responsable valide la clôture.

Si la correction n'est pas possible immédiatement, conserver le ticket ouvert ou le classer « contournement en place » avec risque accepté, responsable et date de réévaluation. Ne pas le marquer « résolu ».

## 12. Intégration à la gouvernance universelle

- Un bug découvert pendant G1-G5 bloque la porte concernée si son impact est incompatible avec le passage.
- Aucun S0/S1 non maîtrisé ne peut être ignoré pour activer la fonction affectée.
- Les bugs S2/S3 doivent être évalués et acceptés explicitement selon leur impact; les réserves restent visibles.
- Une correction suit le même cycle de conception, développement, tests, validation et activation.
- Toute modification de base ou déploiement sensible reste soumise à G0 et à l'autorisation explicite.
- Un correctif urgent peut justifier une procédure d'urgence documentée, jamais une suppression des contrôles de sécurité, des preuves ou de la sauvegarde applicable.

## 13. Tests d'acceptation de cette architecture

- Un utilisateur d'un tenant ne peut pas lire ou modifier un ticket d'un autre tenant.
- Un ticket S0 déclenche l'escalade et les contrôles de confinement définis.
- Les secrets et données sensibles sont masqués dans les journaux et tickets.
- Un ticket ne peut pas être clôturé sans preuve de vérification ou justification de statut alternatif.
- Une régression rouvre ou relie le ticket initial.
- Une anomalie métier n'est pas automatiquement qualifiée de fraude.
- Un agent IA ne peut pas clôturer seul un incident de sécurité ni exécuter un correctif en production.
- Les décisions et transitions de statut sont auditables.
- Les alertes peuvent être reliées à un incident sans exposer les données d'un autre tenant.

## 14. Statut et limites

Cette architecture est une **spécification documentaire S1**. Elle ne signifie pas qu'un centre de bugs, un tableau de bord, une alerte, un SLA, une intégration GitHub Issues ou un système de notification est déjà implémenté. Aucun code, table, migration, automatisation ou déploiement n'est créé par ce document.

Les outils de suivi existants du dépôt peuvent être utilisés pendant le développement, mais le choix d'un outil client-facing, les rôles, la rétention, les notifications et les éventuels SLA doivent être décidés avant leur activation. Les tests d'acceptation ci-dessus restent à implémenter et exécuter.
