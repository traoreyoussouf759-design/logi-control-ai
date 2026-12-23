# Architecture — Centre de gestion des risques et d’anticipation

Statut : **S1 — conception documentaire uniquement**  
Périmètre : LogiControl AI, multi-entreprises et multi-secteurs.

## 1. Objectif

Détecter, qualifier et suivre les risques susceptibles d'affecter une entreprise avant qu'ils ne deviennent des incidents coûteux. Le centre transforme des signaux internes et externes en alertes compréhensibles, étayées et proportionnées. Il aide les responsables à anticiper ; il ne garantit jamais qu'un risque sera évité.

## 2. Domaines couverts

- **Opérations et transport** : retards, immobilisation, itinéraire perturbé, livraison incohérente, surcharge, indisponibilité de véhicule ou chauffeur.
- **Carburant et coûts** : hausse du prix du carburant, consommation anormale, variation du coût par trajet, marge transport réduite.
- **Finances** : facture inhabituelle, dépassement de budget, tension de trésorerie, impayé, concentration des dépenses.
- **Approvisionnement et stocks** : rupture probable, retard fournisseur, dépendance à un fournisseur ou à une route, péremption.
- **Commercial** : perte de client important, baisse de demande, changement de prix concurrent, risque de concentration du chiffre d'affaires.
- **Conformité et documents** : pièce manquante ou expirée, échéance réglementaire, incohérence documentaire à vérifier.
- **Sécurité et informatique** : accès inhabituel, connexion suspecte, incident de confidentialité, panne d'un service ou connecteur.
- **Ressources humaines et continuité** : dépendance à une personne clé, indisponibilité d'équipe, manque de capacité.

Une anomalie ou un signal ne constitue pas une preuve de fraude, de faute ou d'infraction.

## 3. Sources et qualité des signaux

Sources internes autorisées : opérations, flotte, factures, stocks, contrats, historiques, budgets, incidents et journaux d'audit auxquels l'utilisateur courant a accès.

Sources externes possibles : actualités, autorités publiques, fournisseurs de données, bulletins météo/route, cours et indices publiés, avis officiels et données sous licence. Chaque source doit être autorisée, datée, attribuée et évaluée quant à sa fiabilité et sa fraîcheur.

Chaque signal conserve :
- source et référence consultable ;
- date de publication et date de collecte ;
- période et zone géographique concernées ;
- données observées et méthode de calcul ;
- niveau de confiance et limites ;
- éventuelle confirmation indépendante ;
- statut : nouveau, à vérifier, confirmé, contesté, expiré ou clôturé.

Aucune donnée manquante n'est remplacée par une valeur inventée. Les informations anciennes sont signalées comme anciennes.

## 4. Évaluation du risque

Le score peut combiner, avec une méthode documentée :
- probabilité estimée ;
- gravité de l'impact ;
- exposition financière ou opérationnelle ;
- imminence et durée ;
- niveau de confiance des preuves ;
- capacité de détection et de réponse.

Afficher séparément le niveau de risque et la confiance dans l'évaluation. Une faible confiance ne doit pas être masquée par un score précis. Les seuils sont configurables par entreprise, secteur et pays, avec une valeur par défaut prudente.

Niveaux proposés : information, faible, modéré, élevé, critique. Les règles déterministes priment pour les échéances et calculs simples ; les modèles IA peuvent aider à interpréter les signaux, mais ne remplacent pas les preuves.

## 5. Exemples d'anticipation

### Hausse du carburant
Si une source fiable annonce une hausse applicable dans une zone donnée :
1. enregistrer le prix précédent, le nouveau prix, la date d'effet, la zone et la source ;
2. identifier les opérations et véhicules réellement concernés ;
3. recalculer des scénarios de coûts à partir des consommations et distances disponibles ;
4. estimer l'effet possible sur le coût par trajet et les marges, en distinguant données observées et hypothèses ;
5. proposer une alerte et des options à examiner : révision tarifaire, optimisation d'itinéraire, regroupement de chargements ou discussion contractuelle ;
6. laisser la décision et toute modification de tarif à une personne autorisée.

Si la hausse n'est pas encore confirmée ou si la zone est incertaine, l'alerte reste prévisionnelle et le système le dit explicitement.

### Retard fournisseur
Croiser date promise, historique de livraison, avis vérifiés et niveau de stock. Présenter les scénarios de rupture, les alternatives documentées et les incertitudes. Ne jamais commander automatiquement un fournisseur alternatif sans délégation explicite.

### Risque de trésorerie
Comparer encaissements attendus, dépenses planifiées et échéances connues. Afficher les hypothèses, la période et les données absentes ; ne pas déplacer de fonds ni promettre une prévision certaine.

## 6. Alertes et traitement

Chaque alerte comprend : titre clair, domaine, entreprise/espace, gravité, confiance, impact potentiel, horizon, preuve, source, date, explication, recommandation éventuelle, responsable, échéance et historique.

Cycle : détectée → dédupliquée → qualifiée → affectée → en vérification → confirmée/contestée → action décidée → suivie → clôturée ou expirée.

Les alertes répétées sont regroupées sans supprimer les événements sources. Les notifications sont réglables par rôle, gravité, plage horaire et canal. Les alertes critiques ne doivent pas être noyées dans les notifications ordinaires.

## 7. Rôle des agents IA

- Agent de veille : collecte les signaux autorisés et les date.
- Analyste de risque : rapproche les signaux avec les données accessibles.
- Analyste d'impact : calcule les conséquences possibles et scénarios.
- Vérificateur de preuves : recherche contradictions, fraîcheur et sources secondaires.
- Coordinateur d'alerte : prépare une fiche et l'affecte selon les règles.
- Rédacteur : produit un résumé pour la direction.

Autonomie par défaut A0/A1 : observer, expliquer et recommander. Préparer une action (A2) exige un droit distinct. Toute exécution (A3) exige permission précise, durée limitée, plafond, validation requise et journalisation. Aucun agent ne peut s'auto-accorder une permission.

## 8. Sécurité, confidentialité et gouvernance

- Isolation stricte des tenants, espaces, utilisateurs, ressources et champs.
- Aucun partage d'une alerte ou donnée d'entreprise avec une autre entreprise.
- Contrôles serveur, moindre privilège, audit des consultations, exports et décisions.
- Les contenus externes sont non fiables : protection contre prompt injection, liens malveillants et instructions cachées.
- Secrets et données sensibles exclus des prompts et journaux non nécessaires.
- Conservation et suppression configurées selon les obligations applicables.
- Les décisions RH, juridiques, financières ou de sécurité à fort impact nécessitent une revue humaine compétente.
- Un client peut désactiver une catégorie de veille ou un connecteur ; la désactivation est tracée.
- Les alertes doivent être explicables et contestables.

## 9. Indicateurs

Mesurer : alertes par domaine et gravité, taux de confirmation, faux positifs, délais de qualification, temps de résolution, pertes évitées uniquement si démontrables, fraîcheur des sources, couverture des données et coût des fournisseurs.

Ne pas présenter une économie estimée comme une économie réellement réalisée.

## 10. Critères d'acceptation

- Un signal externe conserve sa source, date, zone et fraîcheur.
- Une hausse de carburant ne déclenche pas de changement de tarif ou paiement.
- Les estimations distinguent clairement données, hypothèses et incertitudes.
- Un utilisateur d'un tenant ne peut pas consulter les alertes d'un autre.
- Une alerte peut être contestée, corrigée et historisée sans effacer sa preuve initiale.
- Les alertes expirées ou issues de sources anciennes sont clairement identifiées.
- Les actions à impact élevé sont soumises aux permissions et approbations.
- Les pannes de source et les erreurs de collecte sont visibles comme telles.

## 11. Déploiement progressif

1. Cadrer les risques logistiques et financiers les plus utiles au MVP.
2. Définir les règles déterministes sur les données internes.
3. Ajouter la veille externe sur un petit nombre de sources officielles/licenciées.
4. Évaluer la qualité des alertes sur des cas historiques anonymisés.
5. Tester isolation, permissions, prompt injection, fraîcheur et coûts.
6. Lancer en lecture seule auprès d'un pilote volontaire.
7. Étendre uniquement après validation métier et sécurité.

## 12. Statut et limites actuels

Ce document décrit une cible d'architecture. Aucun moteur de risque, flux d'actualités, connecteur de prix carburant, collecte automatique, notification, table, écran ou agent n'est activé par cette spécification. Aucun test n'est déclaré exécuté. Les portes G0 et G1–G6 du registre maître restent obligatoires ; aucune migration, écriture en base, activation de fournisseur ou mise en production n'est autorisée par ce document.
