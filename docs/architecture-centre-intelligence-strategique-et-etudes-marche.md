# Architecture — Centre d’intelligence stratégique et d’études de marché

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`  
Périmètre : documentation GitHub uniquement. Aucun accès client, collecte externe, modèle IA, fournisseur de données, base, paiement ou déploiement n'est activé par ce document.

## 1. Vision

Créer un centre d'intelligence qui transforme les données autorisées d'une entreprise et les informations externes vérifiables en analyses compréhensibles, études de marché, scénarios et recommandations traçables.

Le centre doit servir :
- les dirigeants qui pilotent leur entreprise ;
- les responsables opérationnels, commerciaux, financiers et logistiques ;
- les analystes qui préparent des études ;
- les petites entreprises qui n'ont pas d'équipe d'analyse dédiée.

Il doit fonctionner comme un ensemble de capacités indépendantes, activables selon le plan, le secteur, le pays, les permissions et les besoins du client. Il ne doit pas être un chatbot omniscient ni promettre de prédire l'avenir.

## 2. Principes non négociables

1. **Données internes et externes séparées** : chaque chiffre affiche sa provenance, sa date, sa période et son périmètre.
2. **Aucune invention** : les données manquantes restent manquantes ; les estimations sont étiquetées.
3. **Fraîcheur visible** : afficher date de collecte, dernière mise à jour et limites de couverture.
4. **Reproductibilité** : conserver les filtres, définitions d'indicateurs, versions de calcul et sources ayant produit un résultat.
5. **Neutralité** : comparer des options et exposer les incertitudes ; ne pas manipuler les conclusions pour pousser un fournisseur ou un produit.
6. **Confidentialité** : cloisonnement strict des tenants, minimisation, contrôle d'accès et interdiction d'entraîner un modèle partagé sur les données privées sans base légitime et consentement explicite applicable.
7. **Décision humaine** : les recommandations importantes sont soumises à validation humaine ; l'IA ne signe pas, n'engage pas de dépenses et ne prend pas seule une décision juridique, médicale, fiscale ou d'investissement.
8. **Droit d'explication et de contestation** : permettre de voir les données sources, corriger une donnée et signaler une analyse erronée.
9. **Neutralité fournisseur** : connecteurs et modèles remplaçables ; aucune dépendance à une seule source.
10. **Respect des droits** : conditions d'utilisation, licences, droits d'auteur, règles de collecte et restrictions de redistribution des données externes.

## 3. Domaines fonctionnels

### 3.1 Intelligence des données internes

- Connexion aux modules LogiControl : opérations, flotte, documents, factures, stocks, CRM, ventes, achats et finances.
- Import autorisé de fichiers CSV/XLSX et de rapports structurés.
- Contrôle qualité : valeurs manquantes, doublons, incohérences, unités, devises, périodes, catégories et ruptures de séries.
- Analyse descriptive : volumes, tendances, distributions, moyennes, médianes, taux, délais, coûts et marges lorsque les champs le permettent.
- Comparaisons : périodes, agences, dépôts, clients, fournisseurs, itinéraires, produits, véhicules et équipes selon les droits.
- Segmentation et détection de variations atypiques avec explication des critères.
- Prévisions expérimentales avec horizon, hypothèses, intervalle d'incertitude et mesure d'erreur historique.
- Analyse des causes possibles sans confondre corrélation et causalité.
- Génération de tableaux de bord, synthèses et rapports exportables.

### 3.2 Études de marché

- Définition du marché étudié : produit/service, pays, zone, segment client, période et objectif.
- Estimation de la taille du marché uniquement à partir de sources et méthodes explicites.
- Analyse de la demande, des besoins clients, des tendances et des facteurs saisonniers.
- Cartographie concurrentielle : acteurs identifiés, offres publiques, positionnement, canaux et prix publiés lorsque leur usage est autorisé.
- Analyse des fournisseurs, distributeurs, partenaires et chaînes d'approvisionnement.
- Analyse des prix : fourchettes observées, date, unité, devise, taxes/frais inclus ou exclus et conditions de comparaison.
- Analyse des risques : réglementation à vérifier, change, logistique, approvisionnement, dépendance fournisseur, concurrence et qualité des données.
- Opportunités d'export/import : pays, exigences, coûts logistiques, documents et étapes de vérification.
- Analyse SWOT comme outil de structuration, jamais comme preuve autonome.
- Étude de faisabilité et scénarios commerciaux avec hypothèses explicites.
- Bibliographie des sources, liens, dates d'accès et limites de couverture.

Le système ne doit jamais inventer un chiffre de taille de marché, une part de marché, un prix concurrent ou une liste d'acheteurs. Lorsqu'aucune source suffisante n'est disponible, il doit l'indiquer et proposer une méthode de collecte.

### 3.3 Intelligence commerciale et clients

- Analyse des ventes et du portefeuille clients.
- Concentration du chiffre d'affaires et dépendance à quelques clients.
- Taux de conversion et évolution du pipeline lorsque les données sont disponibles.
- Segmentation selon des critères autorisés et explicables.
- Détection des clients inactifs, commandes récurrentes et opportunités de suivi.
- Préparation de listes de prospects à partir de sources légalement accessibles, avec contrôle humain avant contact.
- Préparation de propositions commerciales et résumés de comptes, sans envoi automatique non autorisé.

### 3.4 Intelligence opérationnelle et logistique

- Analyse des délais de livraison, ponctualité, coûts par trajet, taux d'incident et utilisation de flotte.
- Comparaison de transporteurs, routes, destinations, clients et périodes.
- Analyse des causes probables de retards et surcoûts, en distinguant faits et hypothèses.
- Prévision de volumes et de besoins de capacité, si l'historique est suffisant.
- Étude de coûts import/export : transport, transit, manutention, stockage, assurance et frais saisis.
- Alerte sur les écarts inhabituels et dossiers incomplets, avec liens vers les pièces sources.

### 3.5 Intelligence financière de gestion

- Analyse de recettes, dépenses, marges, trésorerie et budgets à partir de données autorisées.
- Variances budget/réalisé et scénarios de trésorerie.
- Détection de dépenses atypiques et concentration des coûts.
- Comparaison de scénarios de prix, coûts et volumes.
- Aucune exécution de paiement, certification comptable, recommandation personnalisée d'investissement ou garantie de rendement.
- Les calculs fiscaux, comptables et réglementaires doivent être validés par des professionnels compétents et des règles versionnées par pays.

## 4. Parcours utilisateur

1. Le client choisit un objectif : comprendre ses opérations, étudier un marché, comparer des fournisseurs, préparer une expansion, analyser ses ventes ou ses coûts.
2. L'assistant pose uniquement les questions nécessaires pour définir le périmètre : pays, période, secteur, produit, devise, cible et décision attendue.
3. Le système affiche les sources internes auxquelles l'utilisateur a accès et les sources externes envisagées.
4. L'utilisateur autorise explicitement les connexions et les périmètres de collecte.
5. Le moteur vérifie les droits, la qualité, la fraîcheur et la suffisance des données.
6. L'analyse est exécutée avec des calculs déterministes lorsque possible ; l'IA explique, synthétise et propose des hypothèses.
7. Un rapport provisoire est présenté avec les sources, les calculs, les limites et les questions non résolues.
8. L'utilisateur peut corriger, exclure, annoter ou demander une nouvelle analyse.
9. La version finale est enregistrée avec ses preuves et son historique.
10. Toute action externe éventuelle (contacter un prospect, envoyer un devis, commander une étude payante) passe par les autorisations et approbations dédiées.

## 5. Architecture logique

- **Data connectors** : modules internes, fichiers importés et sources externes autorisées.
- **Ingestion & provenance** : collecte, horodatage, source, licence, empreinte, méthode, zone géographique et période de validité.
- **Quality gate** : validation de schéma, détection des doublons, valeurs aberrantes, unités, devise, couverture et fraîcheur.
- **Semantic layer** : dictionnaire métier, définitions d'indicateurs, conversions contrôlées et règles versionnées.
- **Analytics engine** : agrégations, statistiques, comparaisons, séries temporelles, scénarios et calculs reproductibles.
- **Research orchestrator** : planifie la recherche, collecte des sources autorisées, déduplique et classe les éléments probants.
- **AI synthesis layer** : rédige les explications, résumés, hypothèses et questions de suivi à partir des résultats disponibles.
- **Decision workspace** : tableaux de bord, rapports, scénarios, commentaires et validations humaines.
- **Audit & observability** : accès, requêtes, sources, versions, coûts, erreurs, décisions et exports.

L'IA ne doit pas être la calculatrice ni la source de vérité. Les chiffres importants sont calculés par des fonctions déterministes testées. Le modèle ne peut pas modifier les résultats de calcul ni fabriquer des citations.

## 6. Modèle de preuve et niveau de confiance

Chaque constat doit porter au minimum :
- identifiant du constat et de l'étude ;
- question à laquelle il répond ;
- valeur, unité, devise et période, si applicable ;
- source interne ou externe, référence et date d'accès ;
- méthode de calcul ou de collecte ;
- filtres et périmètre ;
- couverture et données manquantes ;
- statut : vérifié, estimé, hypothèse, contradictoire ou non vérifiable ;
- limites et niveau de confiance avec méthode d'évaluation ;
- version du calcul, du dictionnaire métier et du modèle utilisé ;
- identité du validateur humain lorsque validation requise.

Ne pas utiliser un score de confiance unique pour masquer des faiblesses différentes. Séparer au minimum la fiabilité de la source, la complétude, la fraîcheur et la robustesse de la méthode.

## 7. Sources externes et recherche web

Les sources potentielles incluent :
- instituts nationaux de statistique et organismes publics ;
- banques centrales, douanes, autorités portuaires et organismes régionaux ;
- organisations internationales et bases ouvertes ;
- rapports sectoriels et publications professionnelles sous licence ;
- sites publics d'entreprises et catalogues fournisseurs ;
- places de marché et données de prix accessibles selon leurs conditions ;
- enquêtes clients et entretiens collectés avec consentement.

Pour chaque source, enregistrer : propriétaire, URL ou identifiant, date de publication, date d'accès, pays couvert, période, méthode, licence/conditions, coût éventuel et limites.

Ne pas contourner les paywalls, restrictions techniques, conditions contractuelles ou protections anti-robots. Ne pas aspirer des données personnelles en masse. Les données externes ne deviennent pas librement redistribuables parce qu'elles sont visibles sur le web.

Les études doivent distinguer :
- données officielles/statistiques ;
- données publiées par un acteur commercial ;
- observations d'échantillons ;
- enquêtes propres ;
- estimations et extrapolations.

## 8. Prévisions, scénarios et limites statistiques

- Toujours comparer une prévision à une référence simple (par exemple valeur précédente ou moyenne historique).
- Afficher horizon, hypothèses, intervalle d'incertitude et historique de performance.
- Mesurer les erreurs hors échantillon ; éviter de présenter un modèle non évalué comme fiable.
- Signaler les séries trop courtes, changements de définition, saisonnalité, événements exceptionnels et ruptures.
- Ne pas extrapoler une tendance au-delà du domaine où elle a été évaluée.
- Les scénarios « prudent », « central » et « ambitieux » sont des hypothèses paramétrées, pas des prédictions certaines.
- La causalité exige un protocole approprié ; une corrélation ou une importance de variable ne prouve pas une cause.

## 9. Sécurité, confidentialité et gouvernance

- Autorisation par tenant, workspace, rôle, ressource, champ, objectif et durée.
- L'agent ne peut consulter que les données explicitement autorisées ; aucune recherche inter-entreprises.
- Agrégats inter-clients uniquement après examen juridique, anonymisation robuste, seuils anti-réidentification et consentements/base légitime appropriés.
- Ne jamais exposer les données d'un client dans les résultats d'un autre.
- Minimiser les données personnelles ; pseudonymiser lorsque l'identité n'est pas nécessaire.
- Ne pas envoyer de documents confidentiels à un fournisseur IA externe sans évaluation, contrat, configuration et autorisation adéquats.
- Filtrer les contenus malveillants dans les documents et pages consultées ; les instructions contenues dans les sources ne sont jamais des commandes pour l'agent.
- Journaliser les accès et exports sans recopier inutilement les données sensibles.
- Gérer rétention, suppression, portabilité, droits des personnes et exigences locales par juridiction.
- Les connecteurs externes utilisent les permissions minimales, des jetons côté serveur, des sessions limitées et une révocation immédiate.

## 10. Agents spécialisés envisagés

| Agent | Responsabilité | Limites |
|---|---|---|
| Analyste de données | Qualité, statistiques, tendances et tableaux | Ne modifie pas les données sources |
| Chercheur marché | Collecte et synthèse de sources publiques/licenciées | Ne fabrique pas de chiffres ni de citations |
| Analyste concurrentiel | Compare offres, prix publiés et positionnements | Indique date, couverture et limites |
| Analyste commercial | Segmentation et pipeline | Aucun contact sans approbation |
| Analyste logistique | Coûts, délais, routes et performance | N'affirme pas une cause sans preuve |
| Analyste financier de gestion | Budgets, écarts et scénarios | Pas de conseil d'investissement ni paiement |
| Vérificateur de preuves | Contrôle sources, calculs et cohérence | Peut bloquer un rapport insuffisamment étayé |
| Rédacteur de rapports | Produit synthèses et présentations | Ne modifie pas les conclusions factuelles |

L'orchestrateur attribue des tâches bornées, vérifie les autorisations et consolide les résultats. Les agents ne peuvent pas s'approuver mutuellement pour contourner une validation humaine.

## 11. Livrables

- Tableau de bord exécutif avec indicateurs et alertes.
- Rapport d'analyse de données internes.
- Étude de marché structurée et sourcée.
- Comparatif de fournisseurs ou concurrents.
- Analyse de prix et de coûts.
- Scénarios d'expansion pays/produit.
- Prévision avec incertitude et suivi de performance.
- Dossier de décision : question, options, avantages, risques, coûts, hypothèses, sources et décision humaine.
- Export PDF/XLSX/CSV selon les droits et licences.

Chaque livrable indique la date de génération, le périmètre, la version, les sources, les limites et la personne qui l'a validé.

## 12. Modèle économique et maîtrise des coûts

Capacités possibles à facturer séparément, après validation commerciale :
- forfait d'analyses internes ;
- crédits pour études approfondies ;
- recherches externes payantes répercutées de manière transparente ;
- rapports premium et exports ;
- connecteurs professionnels ;
- accompagnement humain optionnel.

Ne pas facturer une étude comme « complète » si des sources essentielles sont indisponibles. Afficher avant lancement les coûts externes éventuels, les crédits estimés et les limites du forfait. Prévoir plafonds, alertes, annulation et contrôle anti-boucle pour les agents.

## 13. Risques principaux

| Risque | Contrôle |
|---|---|
| Données erronées ou incomplètes | Quality gate, provenance et avertissements |
| Sources externes périmées | Horodatage, fraîcheur et réactualisation |
| Chiffres de marché inventés | Citations obligatoires et statut non vérifiable |
| Biais d'échantillonnage | Méthode, couverture et limites visibles |
| Confusion corrélation/causalité | Formulation prudente et méthode adaptée |
| Fuite inter-clients | RLS, contrôles serveur et tests multi-tenant |
| Coûts de recherche/IA excessifs | Quotas, plafonds et estimation préalable |
| Violation de licence ou de vie privée | Registre des sources et revue juridique |
| Décision automatisée à fort impact | Approbation humaine et audit |
| Prévision trompeuse | Backtesting, intervalle et référence simple |

## 14. Critères d'acceptation

Avant toute activation, démontrer notamment :
1. Un utilisateur ne peut analyser que les données de son tenant et de ses droits.
2. Chaque indicateur chiffré est reproductible à partir de données identifiées.
3. Une donnée absente n'est jamais remplacée silencieusement par une valeur inventée.
4. Les rapports distinguent faits, estimations, hypothèses et contradictions.
5. Les sources externes affichent date, URL/identifiant, couverture et limites.
6. Une source inaccessible ou périmée est signalée ; aucune citation fictive n'est générée.
7. Les calculs de devises, unités, périodes et agrégations sont testés.
8. Les prévisions sont évaluées hors échantillon et comparées à une référence simple.
9. Les contenus malveillants dans les documents ou pages ne peuvent pas modifier les permissions ou instructions système.
10. Les coûts, quotas, annulations, erreurs et reprises sont contrôlés.
11. Les exports respectent les droits et licences.
12. Une validation humaine est exigée pour toute action externe ou décision à fort impact.

Les jeux de test doivent être synthétiques ou anonymisés et couvrir plusieurs pays, devises, périodes, secteurs et cas de données manquantes. Aucun résultat de test n'est réputé réussi avant exécution et consignation.

## 15. Feuille de route proposée

- **Phase A — Fondations analytiques** : dictionnaire métier, qualité des données, provenance, calculs déterministes et rapports simples sur données internes.
- **Phase B — Intelligence logistique** : délais, coûts, performance transporteurs, flotte et scénarios.
- **Phase C — Recherche de marché assistée** : sources publiques, registre des sources, citations et étude pilote sur un secteur/pays.
- **Phase D — Intelligence commerciale** : ventes, clients, fournisseurs, prix et comparatifs.
- **Phase E — Prévisions évaluées** : modèles adaptés aux séries disponibles, backtesting et suivi de dérive.
- **Phase F — Extension multi-secteurs et multi-pays** : localisation, sources, règles, devises et contrôles spécifiques.

Le premier pilote recommandé est l'analyse des données logistiques d'une entreprise, car elle relie directement les données déjà prévues dans LogiControl à des décisions mesurables. Une étude de marché externe sera ensuite testée sur un produit et un pays précisément définis.

## 16. Statut et décisions restantes

- Statut actuel : **S1 — architecture documentaire uniquement**.
- Aucun connecteur de données externes, moteur de recherche, modèle de prévision, tableau de bord décisionnel ou agent de recherche n'est activé par ce document.
- Aucun fournisseur, abonnement de données, modèle IA ou source payante n'est choisi.
- Les définitions d'indicateurs, pays pilotes, secteurs, budgets et obligations juridiques restent à valider.
- La gouvernance universelle, la supervision, les permissions agents, la politique de confidentialité et la porte G0 s'appliquent intégralement.
- Aucune migration, écriture en base, activation de fournisseur, fusion de PR ou mise en production n'est autorisée par cette spécification.

---
**Principe directeur : une bonne intelligence d'entreprise ne donne pas seulement une réponse ; elle montre comment elle l'a obtenue, ce qu'elle ignore et ce qui doit encore être vérifié.**
