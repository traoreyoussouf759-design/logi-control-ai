# Conception des tableaux de bord et rapports intelligents

**Statut :** conception fonctionnelle — aucune migration SQL ni modification Supabase  
**Branche cible :** `architecture/universal-core-plan`

## 1. Objectifs

Fournir à chaque organisation une vision fiable de son activité, avec des tableaux de bord adaptés au rôle de l'utilisateur et aux modules activés. Les indicateurs doivent être traçables jusqu'aux opérations sources. Un chiffre non calculable ou incomplet doit être signalé comme tel, jamais inventé.

## 2. Principes transversaux

- **Périmètre sécurisé :** toutes les données sont filtrées côté serveur selon le workspace, les établissements autorisés et les permissions.
- **Source explicite :** chaque indicateur documente sa définition, sa période, ses filtres et les tables/opérations sources.
- **Fraîcheur visible :** afficher la date et l'heure de dernière actualisation ainsi que les éventuels retards de synchronisation.
- **Données manquantes :** afficher « non disponible » ou « données insuffisantes » plutôt que zéro lorsque zéro n'est pas démontré.
- **Historique :** conserver les instantanés de rapports périodiques lorsque cela est nécessaire à l'audit.
- **Adaptation :** afficher uniquement les indicateurs des modules activés et autorisés.
- **Export contrôlé :** PDF, XLSX et CSV selon les droits, avec journalisation des exports sensibles.

## 3. Tableaux de bord par profil

### Direction générale
- Chiffre d'affaires facturé et encaissé, distinctement.
- Dépenses et engagements connus.
- Créances clients et dettes fournisseurs.
- Marge lorsque les coûts nécessaires sont disponibles.
- Activité par établissement, secteur et période.
- Alertes importantes et tendances comparées à une période équivalente.

### Ventes et CRM
- Prospects, opportunités et taux de conversion.
- Devis émis, acceptés, refusés et expirés.
- Commandes en cours et retards.
- Ventes par client, produit, service, commercial et période.
- Factures impayées liées aux ventes.

### Finance et trésorerie
- Encaissements et décaissements par date et moyen de paiement.
- Solde de caisse calculé à partir des mouvements validés.
- Factures échues, échéances à venir et ancienneté des créances/dettes.
- Rapprochements en attente et écarts.
- Prévisions séparées des mouvements effectivement réalisés.

### Achats et fournisseurs
- Demandes et commandes d'achat.
- Réceptions partielles ou complètes.
- Factures fournisseurs à contrôler ou à payer.
- Délais fournisseurs et évolution des prix.
- Engagements ouverts, sans les confondre avec les paiements.

### Stocks et entrepôts
- Quantités disponibles, réservées et en transit, séparées.
- Entrées, sorties, transferts et ajustements.
- Alertes de seuil, ruptures et surstocks.
- Valorisation uniquement si méthode et coûts sont documentés.
- Écarts d'inventaire et historique des corrections.

### Logistique, transport et transit
- Opérations par statut, client, trajet, véhicule et période.
- Chargements, livraisons et retards.
- Taux de livraison à temps avec définition de l'échéance.
- Utilisation des véhicules et disponibilité si les données existent.
- Alertes de doublons et contrôles de cohérence.
- Distances et durées issues d'un fournisseur cartographique réel, avec date/source; ne jamais estimer silencieusement.

### Ressources humaines
- Effectifs actifs selon une définition validée.
- Contrats et échéances administratives.
- Absences et congés selon les droits.
- Indicateurs de paie uniquement si le module et les données sont activés.
- Données individuelles limitées aux personnes habilitées.

### Comptabilité
- Journaux, balance, grand livre et états SYSCOHADA ou référentiel applicable.
- Écritures brouillon, validées et clôturées clairement séparées.
- Périodes ouvertes et clôturées.
- Alertes d'équilibre et de pièces manquantes.
- Aucun état réglementaire présenté comme définitif sans validation comptable.

## 4. Catalogue d'indicateurs

Chaque indicateur doit avoir une fiche de définition contenant :
1. Identifiant stable et nom compréhensible.
2. Description métier et formule exacte.
3. Unité, devise et règle de conversion.
4. Périmètre workspace/établissement.
5. Date métier utilisée (création, validation, livraison, paiement, etc.).
6. Statuts inclus et exclus.
7. Sources et règles de déduplication.
8. Permissions requises.
9. Traitement des données absentes et corrections.
10. Tests de validation.

Exemples de distinctions obligatoires :
- Montant facturé ≠ montant encaissé.
- Commande ≠ livraison.
- Livraison enregistrée ≠ livraison confirmée.
- Stock physique ≠ stock disponible après réservation.
- Dépense payée ≠ engagement fournisseur.
- Prévision ≠ résultat réel.

## 5. Filtres et interactions

Filtres communs : période, établissement, devise, statut, client/fournisseur et responsable, selon le module. Les filtres doivent être appliqués de manière cohérente à tous les widgets concernés. Les totaux doivent préciser s'ils sont consolidés ou affichés par devise; ne pas additionner directement des devises différentes sans conversion documentée.

Les graphiques doivent permettre, lorsque c'est autorisé, de descendre du résumé vers les enregistrements sources. Le clic ne doit jamais contourner les contrôles d'accès.

## 6. Rapports programmés et alertes

Prévoir des rapports quotidiens, hebdomadaires, mensuels et annuels configurables. Les destinataires, horaires, fuseaux horaires et canaux sont définis par l'organisation. Les alertes sont déclenchées par des règles explicites (retard, seuil de stock, facture échue, incohérence), avec seuil, responsable et historique.

Une notification IA peut résumer les anomalies, mais doit renvoyer aux lignes sources et distinguer faits, hypothèses et recommandations. L'IA ne valide pas une écriture, un paiement ou une correction à la place d'un utilisateur habilité.

## 7. IA et qualité des données

L'assistant peut :
- résumer une période et expliquer les variations calculables;
- repérer des valeurs atypiques, doublons possibles et champs manquants;
- proposer une liste de vérifications;
- rédiger un rapport à partir des données autorisées.

Il ne doit pas :
- inventer une valeur absente ou une cause non démontrée;
- fusionner automatiquement des fiches ou supprimer des opérations;
- présenter une corrélation comme une causalité;
- exposer des données d'un autre workspace;
- effectuer une action financière sans autorisation et confirmation adaptées.

Toute synthèse doit indiquer la période analysée, les filtres, les limites de données et les références aux enregistrements sources.

## 8. Architecture technique proposée

- Commencer par des vues de lecture ou requêtes agrégées sécurisées, après analyse du schéma existant.
- Évaluer les vues matérialisées ou tables d'instantanés seulement lorsque le volume le justifie.
- Éviter de dupliquer inutilement les données opérationnelles.
- Appliquer RLS et autorisations serveur; ne pas se fier uniquement au masquage de l'interface.
- Indexer selon les requêtes mesurées et vérifier les plans d'exécution.
- Isoler les tâches planifiées et tracer leur statut, leur durée et leurs erreurs.
- Ne jamais exposer de clé service_role dans le navigateur.

Aucune table, vue, fonction, politique RLS ou tâche planifiée n'est créée dans cette phase documentaire.

## 9. Tests d'acceptation

- Un utilisateur d'un workspace ne voit jamais les données d'un autre.
- Un utilisateur limité à un établissement ne voit pas les autres établissements.
- Un rôle sans permission ne peut ni ouvrir ni exporter un rapport protégé.
- Les totaux correspondent aux enregistrements sources et aux statuts inclus.
- Les devises ne sont pas additionnées sans conversion explicite.
- Les paiements partiels sont correctement pris en compte.
- Les documents annulés, brouillons et doublons suivent les règles documentées.
- Les dates et fuseaux horaires sont cohérents.
- Une donnée absente n'est pas transformée artificiellement en zéro.
- Les rapports exportés respectent les mêmes permissions que l'écran.
- Les erreurs de calcul et d'actualisation sont visibles et journalisées.

## 10. Ordre de réalisation recommandé

1. Valider les définitions métier et les permissions.
2. Auditer les tables et relations réellement disponibles.
3. Construire un premier tableau de bord logistique sur les données de test.
4. Ajouter les vues de synthèse nécessaires, de manière additive.
5. Tester isolation, calculs, exports et performances.
6. Étendre aux ventes, achats, stocks, finances et RH.
7. Activer en production uniquement après sauvegarde vérifiée et validation.

## 11. Décisions encore à valider

- Indicateurs exacts du tableau de bord de direction.
- Règles de consolidation multi-établissements et multi-devises.
- Fréquence de rafraîchissement par module.
- Durée de conservation des instantanés et exports.
- Rôles autorisés à consulter les données financières, RH et comptables.

---
**Règle de protection :** ce document décrit une cible fonctionnelle. Il ne constitue pas une autorisation de modifier la base de données. Les sauvegardes de la base et des objets Storage doivent être réalisées et vérifiées avant toute migration ou intervention risquée.
