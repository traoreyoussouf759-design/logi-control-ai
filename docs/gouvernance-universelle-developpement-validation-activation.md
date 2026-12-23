# Gouvernance universelle — développement, validation et activation de LogiControl AI

Version : 1.0  
Statut : règle de gouvernance adoptée au niveau documentaire  
Branche : `architecture/universal-core-plan`

## 1. Objet et champ d'application

Cette politique s'applique à tous les modules, services, connecteurs, agents IA, interfaces, flux de données, intégrations, fonctions d'administration et évolutions de LogiControl AI, actuels ou futurs. Aucun module n'est exempté parce qu'il est considéré comme simple. La profondeur des contrôles est proportionnée au risque, mais les cinq étapes restent obligatoires.

## 2. Cycle obligatoire

### Étape 1 — Cadrage et conception
Documenter le besoin, le périmètre, les utilisateurs, les données, les dépendances, les permissions, les risques, les coûts prévisibles, les critères d'acceptation et la stratégie de retour arrière.

### Étape 2 — Développement isolé
Développer dans une branche et un environnement adaptés. Toute modification doit être versionnée et relue. Ne pas contourner les protections de production ni effectuer de changement direct non contrôlé.

### Étape 3 — Tests
Prévoir, selon le risque, des tests unitaires, d'intégration, de régression, de sécurité, d'isolation entre tenants, de permissions, de charge, d'erreurs, de reprise et de restauration. Un test écrit mais non exécuté n'est pas un test réussi. Les résultats doivent indiquer la commande ou méthode, l'environnement, la date et les échecs connus.

### Étape 4 — Validation avant activation
Examiner les résultats techniques, la sécurité, les permissions, la confidentialité, les obligations métier et réglementaires, les coûts, la documentation, la sauvegarde/restauration, le plan d'incident et le retour arrière. Obtenir les approbations requises avant toute action sensible.

### Étape 5 — Activation progressive
Activer au moyen d'un feature flag ou d'un mécanisme équivalent. Commencer avec un périmètre limité et des plafonds adaptés. Surveiller erreurs, sécurité, coûts et retours clients. Étendre seulement après satisfaction des critères convenus. Suspendre ou revenir en arrière si les seuils d'arrêt sont atteints.

## 3. Conditions non négociables

1. **Traçabilité** : chaque changement important possède un identifiant/version, un auteur, une justification, une revue et un historique.
2. **Réversibilité** : chaque changement important possède une procédure de retour arrière réaliste. Pour une opération irréversible, définir une compensation ou une restauration contrôlée.
3. **Désactivation indépendante** : chaque module doit pouvoir être suspendu de manière contrôlée sans arrêter inutilement les autres modules. Tester les dépendances et les effets de bord.
4. **Séparation des environnements** : développement, test et production sont séparés; les secrets et données sensibles ne sont pas copiés sans protection et justification.
5. **Moindre privilège** : permissions serveur, isolation stricte des tenants, secrets côté serveur, révocation et audit.
6. **Preuves** : aucune fonctionnalité ne reçoit un statut « testé », « validé » ou « opérationnel » sans preuve vérifiable.
7. **Protection des données** : minimisation, conservation et suppression définies selon les données et les pays concernés.
8. **Supervision** : métriques, journaux utiles et minimisés, alertes, responsable et procédure d'incident.
9. **Coûts** : limites d'utilisation, quotas, coûts unitaires et risques de facturation doivent être examinés avant l'activation.
10. **Autorisation explicite** : aucun déploiement, changement de base, activation de fournisseur, opération financière réelle ou action irréversible sans autorisation requise.

## 4. Porte de sauvegarde G0

Avant toute migration, écriture en base, opération sensible sur les données ou déploiement susceptible de les affecter, les sauvegardes complètes suivantes doivent être réalisées et vérifiées :

- base de données du projet LogiControl AI;
- objets Storage du projet LogiControl AI;
- base de données du projet LogiControl-Test;
- objets Storage du projet LogiControl-Test.

La vérification comprend l'intégrité des archives, l'inventaire de leur contenu, les empreintes/checksums et une procédure de restauration faisable, idéalement testée dans un environnement isolé. Une exportation partielle CSV/JSON n'est pas une sauvegarde complète. Une sauvegarde de base ne remplace pas la sauvegarde des objets Storage.

Tant que G0 n'est pas validée, le travail peut continuer sur la documentation, les spécifications, les revues et les modifications de code sans effet sur les bases ni la production. Les migrations, écritures, déploiements et activations restent bloqués.

## 5. Portes de passage

| Porte | Contrôles et preuves | Résultat autorisé |
|---|---|---|
| G1 — Conception | Spécification, périmètre, risques, dépendances, permissions, critères d'acceptation | Début du développement |
| G2 — Développement | Code versionné, revue, documentation et environnement isolé | Début des tests |
| G3 — Tests | Résultats réellement exécutés, cas limites, sécurité et régressions consignés | Revue de validation |
| G4 — Validation | Approbations métier/technique/sécurité, coûts, restauration, retour arrière et exploitation | Activation limitée |
| G5 — Activation | Périmètre limité, feature flag, surveillance, seuils d'arrêt et responsable | Extension progressive ou suspension |

Une porte peut être refusée ou renvoyée à l'étape précédente. Les réserves doivent être consignées et ne peuvent être masquées par un statut global « validé ».

## 6. Exigences renforcées selon le risque

- **Agents IA et connecteurs** : permissions limitées par client, service, ressource, action, durée et quota; sessions révocables; secrets jamais exposés aux modèles; approbation humaine pour les actions à impact élevé.
- **Paiements et finance** : sandbox d'abord, webhooks authentifiés et idempotents, rapprochement, prévention du double débit, séparation des tâches et procédure de remboursement/litige.
- **Documents et OCR** : provenance des champs, confiance, conservation, contrôle humain et interdiction de présenter une extraction incertaine comme certifiée.
- **Données sensibles ou réglementées** : analyse juridique, confidentialité et sécurité spécifique avant développement opérationnel ou activation.
- **Infrastructure et données** : sauvegardes indépendantes, restauration, contrôle des migrations, surveillance et plan de reprise.

## 7. Registre de preuve obligatoire

Pour chaque module ou changement significatif, consigner :
- identifiant du module/changement et version;
- étape et porte actuellement atteinte;
- liens vers spécification, code, revue et tests;
- environnement, date et responsable;
- résultats, anomalies ouvertes et risques résiduels;
- statut des sauvegardes/restauration lorsque pertinent;
- autorisations obtenues;
- périmètre d'activation, indicateurs et procédure d'arrêt.

## 8. Gestion obligatoire des bugs, incidents et anomalies

Tous les modules doivent appliquer le processus décrit dans [l'architecture de gestion des bugs, incidents et anomalies](architecture-gestion-bugs-incidents-anomalies.md).

Aucun bug ne doit être ignoré ou corrigé sans trace. Chaque défaut doit être qualifié (bug logiciel, incident opérationnel, anomalie métier/donnée, incident de sécurité ou amélioration), enregistré, évalué selon son impact, attribué à un responsable, suivi jusqu'à vérification et clôturé avec des preuves. Les incidents critiques ou élevés peuvent bloquer la porte de validation ou déclencher la suspension contrôlée de la fonction concernée.

La gestion comprend la détection, le triage, la sévérité, la priorité, le confinement, la correction isolée, les tests de reproduction et de non-régression, la validation, le déploiement progressif, la clôture et la prévention des récidives. Les tickets et journaux respectent l'isolation multi-tenant et ne contiennent jamais de secrets ou de données sensibles inutiles.

Les tests écrits mais non exécutés ne prouvent pas la correction. Un ticket ne peut pas être déclaré résolu sur la seule base d'un commit. Les incidents de sécurité suivent un circuit restreint, avec préservation des preuves, confinement et évaluation des obligations de notification.

## 9. Statut actuel

Cette politique est inscrite dans la documentation GitHub uniquement. Elle ne crée aucun écran, mécanisme de feature flag, pipeline, contrôle technique automatique, table ou procédure opérationnelle déjà déployée. Elle ne signifie pas que les modules ont passé les portes G1 à G5.

À la date de cette version, la porte G0 de sauvegarde des deux bases et des deux Storage reste un prérequis bloquant pour les changements de base et les déploiements sensibles. Les travaux documentaires et les changements de code sans effet sur les bases peuvent continuer dans les limites convenues.

**Principe directeur : aucun module n'est activé parce qu'il est terminé en apparence; il est activé seulement lorsque les preuves, les contrôles et les autorisations le permettent.**
