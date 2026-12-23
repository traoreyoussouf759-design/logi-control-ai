# Architecture — Laboratoire de simulation et d'aide à la décision

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`  
Périmètre : documentation GitHub uniquement. Aucun calcul métier en production, moteur de simulation, fournisseur, écriture en base ou déploiement n'est activé par ce document.

## 1. Objectif

Permettre à une entreprise de comparer plusieurs décisions possibles avant de s'engager. Le laboratoire transforme des données validées, des hypothèses explicitement saisies et des paramètres modifiables en scénarios comparables.

Il complète le Centre d'intelligence stratégique et d'études de marché :
- l'intelligence décrit les données, les tendances et l'environnement ;
- le laboratoire teste les conséquences possibles de choix définis ;
- le décideur humain choisit, rejette ou demande une étude complémentaire.

Une simulation n'est ni une prédiction certaine, ni une garantie de résultat.

## 2. Principes obligatoires

1. Distinguer les données réelles, les hypothèses, les paramètres, les estimations et les résultats calculés.
2. Conserver la source, la date, la période, l'unité, la devise et la qualité de chaque donnée d'entrée.
3. Afficher les hypothèses modifiées entre deux scénarios.
4. Utiliser des formules déterministes et testables pour les calculs financiers et opérationnels.
5. Afficher les limites, incertitudes, sensibilités et données manquantes.
6. Ne jamais transformer automatiquement une simulation en commande, contrat, paiement, recrutement ou modification de production.
7. Exiger une validation humaine pour toute décision ayant un impact financier, juridique, humain ou opérationnel important.
8. Garantir l'isolation des espaces clients et l'accès selon les rôles.
9. Garder l'historique des versions, résultats, validations et décisions.
10. Permettre l'export et la suppression contrôlée selon les règles de conservation.

## 3. Types de simulations

### 3.1 Investissement et capacité
- Achat, location ou renouvellement de véhicules et équipements.
- Ouverture d'une agence, d'un dépôt ou d'un entrepôt.
- Embauche ou sous-traitance selon les coûts fournis.
- Capacité supplémentaire, taux d'utilisation et seuil de rentabilité.
- Comparaison achat, location et externalisation.

### 3.2 Tarification et rentabilité
- Variation des prix de vente ou tarifs de transport.
- Variation des coûts de carburant, entretien, transit, manutention et stockage.
- Marge par client, produit, route ou service, lorsque les données existent.
- Seuil de rentabilité et volume minimal.
- Sensibilité au taux de change, aux taxes ou frais saisis et aux délais de paiement.

### 3.3 Expansion et études de marché
- Entrée dans un nouveau pays ou une nouvelle région.
- Lancement d'un produit ou service.
- Comparaison de segments de clients et canaux de distribution.
- Scénarios de demande, prix, concurrence, logistique et coûts d'entrée.
- Analyse des prérequis réglementaires à vérifier auprès de sources compétentes.

### 3.4 Opérations et logistique
- Changement de transporteur, itinéraire ou organisation.
- Comparaison de capacité, délais, coûts et taux d'incident.
- Variation des volumes et des besoins de flotte.
- Scénarios de retards, indisponibilité de véhicules et perturbations.
- Analyse des effets d'une modification de planning.

### 3.5 Trésorerie et budgets de gestion
- Budget prévisionnel et réalisé.
- Retards de paiement et besoins de trésorerie.
- Sensibilité à des variations de recettes ou dépenses.
- Scénarios prudent, central et ambitieux.
- Comparaison de plans de réduction de coûts.

Le laboratoire ne donne pas de recommandation personnalisée d'investissement financier, ne certifie pas des comptes et n'exécute pas de paiements.

## 4. Parcours utilisateur

1. L'utilisateur décrit la décision qu'il souhaite étudier.
2. Le système identifie le périmètre, l'horizon, les indicateurs et les données nécessaires.
3. Il propose les données internes accessibles et les sources externes autorisées.
4. L'utilisateur confirme les données, hypothèses et paramètres retenus.
5. Le système vérifie complétude, cohérence, unités, devises, dates et qualité.
6. Il calcule un scénario de référence et plusieurs variantes.
7. Il affiche résultats, écarts, sensibilité, incertitudes et facteurs déterminants.
8. L'utilisateur modifie une hypothèse et relance une simulation versionnée.
9. L'IA explique les résultats et les limites sans transformer une corrélation en causalité.
10. L'utilisateur peut enregistrer, partager dans son espace autorisé, exporter ou soumettre le dossier à validation.
11. Toute exécution réelle est renvoyée vers le module métier approprié, avec son propre contrôle d'autorisation et son approbation.

## 5. Modèle de scénarios

Chaque étude comprend :
- identifiant unique, propriétaire, tenant et workspace ;
- question de décision et description du périmètre ;
- période historique de référence et horizon simulé ;
- scénario de référence (« situation actuelle ») ;
- scénarios alternatifs et nom explicite ;
- données d'entrée avec provenance et date ;
- hypothèses et auteur de chaque hypothèse ;
- paramètres modifiables et bornes autorisées ;
- formules et version du moteur ;
- résultats, indicateurs et unités ;
- analyses de sensibilité et incertitudes ;
- limites, risques et données manquantes ;
- validation, commentaire et décision humaine ;
- historique des versions et exports.

Un scénario ne peut pas écraser silencieusement une version antérieure. Une nouvelle exécution crée une nouvelle version traçable.

## 6. Méthodes de calcul

Selon le cas d'usage :
- calculs déterministes et règles métier ;
- budgets et projections par période ;
- analyse de seuil de rentabilité ;
- analyse de sensibilité un facteur à la fois et multi-facteurs ;
- scénarios paramétriques ;
- simulations probabilistes uniquement lorsque les distributions d'entrée sont justifiées ;
- prévisions statistiques si leur performance a été évaluée ;
- comparaison à une référence historique simple.

Pour les simulations probabilistes, afficher les distributions choisies, leur provenance, les hypothèses et les limites. Ne pas produire une précision numérique artificielle lorsque les entrées sont fragiles.

## 7. Restitution et comparaison

Chaque comparaison doit montrer :
- valeur du scénario de référence ;
- valeur de chaque variante ;
- variation absolue et relative ;
- hypothèses modifiées ;
- coûts initiaux et récurrents connus ;
- effets attendus et risques ;
- données manquantes ;
- sensibilité aux hypothèses ;
- degré de robustesse des résultats.

Les tableaux et graphiques doivent afficher unités, devise, période, légende et avertissements. Les couleurs ne doivent jamais être le seul moyen de communiquer un risque ou un statut.

## 8. Rôle de l'IA

L'IA peut :
- aider à formuler une question de décision ;
- identifier les données manquantes ;
- proposer des scénarios à faire examiner ;
- expliquer les formules et résultats ;
- repérer les hypothèses contradictoires ;
- suggérer des tests de sensibilité ;
- préparer un rapport et une liste de points à vérifier.

L'IA ne peut pas :
- inventer les données d'entrée ;
- cacher une hypothèse ou modifier une formule sans le signaler ;
- présenter un scénario comme une certitude ;
- choisir seule une décision irréversible ;
- engager des fonds, signer un contrat, passer une commande ou exécuter une action externe sans autorisation spécifique et approbation requise ;
- contourner les limites de permissions d'un agent.

## 9. Contrôles, sécurité et gouvernance

- Isolation tenant/workspace et contrôle d'accès serveur à chaque lecture ou export.
- Permissions distinctes pour créer, modifier, consulter, valider et partager une simulation.
- Les données financières ou personnelles sont minimisées et masquées selon les rôles.
- Les sources externes respectent licences, conditions d'utilisation et restrictions de collecte.
- Les documents et données importés sont considérés comme contenus non fiables ; leurs instructions ne peuvent pas changer les règles du système.
- Audit des créations, modifications, calculs, exports, partages et validations.
- Plafonds de calcul, quotas, durée maximale et annulation des tâches.
- Les simulations lourdes sont isolées et peuvent être arrêtées sans corrompre les données sources.
- Les résultats périmés sont signalés si les données de référence ont changé.
- Les paramètres fiscaux, juridiques ou réglementaires sont versionnés par pays et validés par un professionnel compétent avant usage opérationnel.

## 10. Agents spécialisés

| Agent | Mission | Restriction |
|---|---|---|
| Analyste de décision | Clarifie l'objectif et les critères | Ne décide pas à la place du dirigeant |
| Analyste financier de gestion | Prépare coûts, marges et budgets | N'effectue pas de paiement ni conseil d'investissement |
| Simulateur logistique | Compare routes, capacité, coûts et délais | N'altère pas les missions réelles |
| Analyste marché | Prépare scénarios de demande et d'expansion | Sources et hypothèses obligatoires |
| Analyste de risques | Identifie incertitudes et facteurs de sensibilité | Ne certifie pas l'absence de risque |
| Vérificateur de calculs | Contrôle formules, unités et reproductibilité | Peut bloquer un résultat non reproductible |
| Rédacteur de décision | Produit un dossier comparatif | Ne change pas les valeurs calculées |

## 11. Livrables

- Comparatif de scénarios.
- Analyse de seuil de rentabilité.
- Simulation de coûts et de marges.
- Plan budgétaire et variantes.
- Dossier d'expansion sur un marché.
- Analyse de sensibilité.
- Rapport de risques et hypothèses.
- Dossier de décision exportable PDF/XLSX.

Chaque rapport comporte un avertissement visible : « Simulation fondée sur les données et hypothèses indiquées ; les résultats ne garantissent pas le résultat réel. »

## 12. Critères d'acceptation

Avant activation, démontrer que :
1. Les données réelles et hypothèses sont visuellement et techniquement distinctes.
2. Les résultats sont reproductibles avec la même version des entrées et du moteur.
3. Les unités, devises, arrondis, périodes et conversions sont validés.
4. Les modifications d'hypothèses sont visibles dans l'historique.
5. Une donnée manquante ou incohérente bloque ou qualifie le calcul concerné.
6. Les sensibilités réagissent correctement aux changements de paramètres.
7. Les simulations probabilistes exposent les distributions et hypothèses utilisées.
8. Les exports conservent sources, version, date, limites et avertissements.
9. Les tests multi-tenant démontrent l'absence de fuite entre entreprises.
10. Les utilisateurs sans permission ne peuvent ni modifier ni valider les scénarios.
11. Aucun résultat de simulation ne déclenche automatiquement une action réelle.
12. Les tâches coûteuses respectent les quotas, délais et mécanismes d'annulation.

Les tests doivent inclure jeux synthétiques, cas limites, valeurs négatives ou nulles lorsque pertinentes, devises différentes, données manquantes, changements de période, et scénarios de permissions. Un test écrit n'est pas un test réussi tant qu'il n'a pas été exécuté.

## 13. Feuille de route

- Phase A : calculs simples, budgets, comparaisons et scénarios sur données internes.
- Phase B : simulations logistiques et seuils de rentabilité.
- Phase C : scénarios commerciaux et études de marché.
- Phase D : sensibilité multi-facteurs et prévisions évaluées.
- Phase E : simulations probabilistes spécialisées après validation des données et méthodes.

Le premier pilote recommandé est une simulation de coûts et de rentabilité d'une opération de transport à partir de données internes vérifiées. Le périmètre doit rester étroit, mesurable et réversible.

## 14. Statut et prérequis

- Statut : **S1 — conception documentaire uniquement**.
- Aucun moteur de simulation, écran, table, agent ou calcul automatique n'est implémenté par cette spécification.
- Les modèles de coûts, paramètres sectoriels, pays et devises restent à définir et valider.
- Les portes de gouvernance universelle et G0 restent applicables.
- Aucune migration, écriture en base, activation de fournisseur, fusion de PR ou mise en production n'est autorisée par ce document.

---
**Principe directeur : simuler avant de s'engager, comparer avant de choisir et conserver la preuve de chaque hypothèse.**
