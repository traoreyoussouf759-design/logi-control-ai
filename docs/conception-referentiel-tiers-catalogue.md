# Conception du référentiel central : tiers, articles, services et unités

**Statut :** conception fonctionnelle — proposition à valider avant toute migration  
**Branche :** `architecture/universal-core-plan`  
**Portée :** ERP multi-entreprises et multi-établissements de LogiControl AI  
**Impact base de données :** aucun. Ce document ne crée ni ne modifie de table.

## 1. Objectif

Fournir un référentiel partagé par les modules afin d'éviter les doublons et les divergences de données.

Un client utilisé dans le CRM, les ventes, la logistique et la comptabilité doit rester le même tiers. Un fournisseur utilisé dans les achats, les stocks et les factures doit également rester le même tiers.

De même, un article ou un service doit avoir une identité de référence unique, même s'il est utilisé dans plusieurs modules ou établissements.

Le référentiel doit être :
- multi-workspaces, sans fuite de données entre organisations ;
- compatible avec plusieurs établissements et plusieurs entités juridiques ;
- extensible par secteur d'activité ;
- traçable, avec historique des changements importants ;
- utilisable par les modules activés sans rendre obligatoires les modules non utilisés.

## 2. Principes structurants

1. **Identité avant rôle :** un tiers est enregistré une fois ; ses rôles (client, fournisseur, transporteur, partenaire, prospect, etc.) sont des attributs ou relations activables.
2. **Séparation des concepts :** tiers, personnes de contact, adresses, articles/services, unités et tarifs sont des objets distincts.
3. **Propriété claire :** les données appartiennent au workspace. Une entité juridique ou un établissement peut être associé à une fiche lorsque le contexte métier le demande.
4. **Pas de suppression destructive par défaut :** archivage et désactivation préservent l'historique des opérations.
5. **Historique des transactions :** les factures et opérations conservent un instantané des informations pertinentes au moment de leur validation ; modifier une fiche ne réécrit pas silencieusement le passé.
6. **Pas de fusion automatique risquée :** les doublons potentiels sont signalés et soumis à validation.
7. **Données sectorielles séparées :** les extensions transport, santé, commerce ou industrie ne doivent pas surcharger le noyau commun.

## 3. Référentiel des tiers

### 3.1 Définition

Un **tiers** représente une personne physique ou une organisation avec laquelle l'entreprise entretient ou pourrait entretenir une relation commerciale, administrative ou opérationnelle.

Types de tiers proposés :
- organisation / entreprise ;
- personne physique ;
- administration ou organisme public ;
- autre organisme, si nécessaire.

Un tiers peut cumuler plusieurs rôles :
- prospect ;
- client ;
- fournisseur ;
- transporteur ;
- sous-traitant ;
- partenaire ;
- commissionnaire ou transitaire ;
- salarié ou contact externe, lorsque le contexte l'exige.

Le rôle ne doit pas déterminer l'identité. Par exemple, une société qui fournit un service et achète aussi des prestations reste une seule fiche tiers avec deux rôles.

### 3.2 Informations communes

Champs fonctionnels proposés :
- identifiant technique immuable ;
- workspace propriétaire ;
- type de tiers ;
- nom légal ou nom complet ;
- nom commercial / nom d'usage ;
- code interne unique dans le workspace ;
- statut : actif, inactif, archivé ;
- pays principal ;
- langue de communication ;
- téléphone et e-mail généraux, facultatifs ;
- identifiants légaux ou fiscaux selon le pays ;
- notes internes avec contrôle d'accès ;
- dates de création et de mise à jour ;
- auteur de création et dernière modification.

Les numéros fiscaux, registres de commerce et autres identifiants doivent porter un type et un pays émetteur. Ils ne doivent pas être supposés universels ni validés selon une règle unique mondiale.

### 3.3 Personnes de contact

Une fiche tiers peut posséder plusieurs contacts : commercial, facturation, exploitation, direction, urgence, etc.

Chaque contact peut comporter :
- nom et fonction ;
- téléphone et e-mail ;
- langue ;
- rôle de contact ;
- préférence de communication ;
- statut actif/inactif.

Une personne de contact n'est pas automatiquement un utilisateur de LogiControl AI. Un compte utilisateur et une fiche contact sont deux notions distinctes, même s'ils peuvent être reliés avec contrôle d'accès.

### 3.4 Adresses

Une fiche tiers peut avoir plusieurs adresses typées :
- siège social ;
- facturation ;
- livraison ;
- entrepôt ;
- agence ;
- correspondance.

Chaque adresse contient, selon disponibilité, pays, région, ville, quartier, code postal, ligne d'adresse et coordonnées géographiques. La latitude et la longitude ne sont enregistrées que lorsqu'elles proviennent d'une source fiable ou d'une saisie identifiée.

Les adresses doivent pouvoir être marquées comme principales pour un usage donné, sans supposer qu'une seule adresse convient à tous les usages.

### 3.5 Données commerciales et financières

Les informations propres à un rôle doivent rester dans des extensions ou relations dédiées, par exemple :
- conditions de paiement ;
- plafond de crédit ;
- délai de paiement ;
- devise habituelle ;
- catégorie tarifaire ;
- coordonnées bancaires ;
- conditions fournisseur ;
- documents de conformité.

Les coordonnées bancaires et informations sensibles nécessitent des permissions renforcées, une journalisation des accès/modifications et une protection adaptée. Elles ne doivent pas être visibles à tous les opérateurs.

## 4. Référentiel des articles et services

### 4.1 Identité du catalogue

Le catalogue contient les biens, marchandises, consommables, pièces, prestations et services utilisés par les modules.

Types proposés :
- article stockable ;
- article non stockable ;
- service ;
- frais ou charge ;
- emballage ou unité logistique ;
- article composé / kit, dans une évolution ultérieure.

Une fiche de catalogue comporte :
- identifiant technique immuable ;
- workspace propriétaire ;
- référence interne / SKU ;
- désignation ;
- description ;
- type ;
- catégorie ;
- statut actif/inactif/archivé ;
- code-barres, facultatif ;
- marque ou fabricant, facultatif ;
- image ou documents associés, facultatifs ;
- unité de base ;
- paramètres de suivi nécessaires au type d'article.

La référence interne doit être unique dans le périmètre choisi (par défaut workspace), et non globalement entre tous les clients de la plateforme.

### 4.2 Paramètres de suivi

Les paramètres sont activés selon le type :
- suivi de stock ou non ;
- suivi par lot ;
- numéro de série ;
- date de péremption ;
- poids et volume ;
- dimensions ;
- pays d'origine ;
- nomenclature douanière / code tarifaire, si applicable ;
- conditions de conservation ou de manutention.

Ces champs ne sont pas tous obligatoires. Les règles dépendent du secteur et du type d'article. Les modules sectoriels pourront ajouter leurs propres attributs sans modifier le modèle commun pour tous.

### 4.3 Services

Un service peut comporter :
- durée ou unité de facturation ;
- description de la prestation ;
- catégorie ;
- tarif indicatif ;
- règles de taxation ;
- conditions d'exécution.

Exemples : transport, manutention, transit, conseil, maintenance, livraison, abonnement ou prestation professionnelle.

Un service n'est pas traité comme un stock physique, sauf si un processus métier particulier le prévoit.

## 5. Unités et conversions

Le système doit distinguer :
- **unité de base** de l'article ;
- **unité de transaction** utilisée sur un devis, une commande ou une facture ;
- **unité logistique** utilisée pour le stockage ou le transport.

Exemples : pièce, carton, palette, kilogramme, tonne, litre, mètre, heure, jour, prestation.

Une table de référence des unités normalisées doit fournir code, libellé, symbole et famille (masse, longueur, volume, quantité, temps, etc.).

Les conversions ne sont autorisées qu'entre unités compatibles et avec un facteur explicite. Par exemple, kilogramme vers tonne est une conversion de masse ; carton vers pièce exige un conditionnement défini pour l'article. Le système ne doit jamais deviner le nombre de pièces dans un carton.

Pour un article donné, les conditionnements peuvent définir :
- unité d'achat ;
- unité de vente ;
- unité de stockage ;
- facteur de conversion ;
- date d'effet, si les conditionnements changent dans le temps.

Les quantités et facteurs doivent utiliser une précision numérique adaptée, sans arrondis silencieux qui créeraient des écarts de stock ou de facturation.

## 6. Prix, devises et taxes

Les prix ne doivent pas être confondus avec la fiche article. Ils dépendent du contexte :
- liste de prix ;
- client ou catégorie client ;
- fournisseur ;
- établissement ;
- devise ;
- unité ;
- période de validité ;
- quantité minimale ou tranche tarifaire.

Les taxes doivent être configurables par pays et contexte fiscal. Le système ne doit pas coder un taux fiscal unique dans le catalogue.

Pour les pays concernés, les règles comptables et fiscales, notamment SYSCOHADA lorsque cela s'applique, seront traitées dans les modules de fiscalité/comptabilité et leurs paramètres pays, après validation métier et réglementaire.

Les documents commerciaux validés conservent le prix, la devise, le taux et le libellé de taxe appliqués à la date de validation.

## 7. Relations avec les autres modules

| Module | Utilisation du référentiel |
|---|---|
| CRM | prospects, clients, contacts, historique relationnel |
| Ventes | clients, articles/services, prix, adresses de livraison |
| Achats | fournisseurs, articles/services, conditions d'achat |
| Facturation | tiers facturé, adresses, lignes d'articles/services, instantanés |
| Comptabilité | tiers auxiliaires et références des pièces |
| Stocks | articles stockables, unités, lots, séries, emplacements |
| Logistique | clients, transporteurs, partenaires, marchandises, unités et conditionnements |
| Transit / import-export | expéditeurs, destinataires, fournisseurs, marchandises, origine et nomenclature |
| RH | certains contacts ou personnes, sans remplacer le dossier salarié |
| Santé / pharmacie | catalogue spécialisé, lots, péremption et traçabilité selon réglementation |

Les modules consomment les références centrales. Ils peuvent ajouter des données métier propres, mais ne doivent pas créer une seconde identité du même tiers ou article.

## 8. Proposition de modèle logique

Noms conceptuels, non définitifs et non exécutables :
- `parties` : identité centrale des tiers ;
- `party_roles` : rôles multiples d'un tiers ;
- `party_contacts` : contacts associés ;
- `party_addresses` : adresses typées ;
- `party_identifiers` : identifiants légaux/fiscaux typés par pays ;
- `catalog_items` : articles et services ;
- `catalog_categories` : catégories hiérarchiques ;
- `units` : unités normalisées ;
- `item_unit_conversions` : conditionnements et conversions ;
- `price_lists` et `price_list_items` : tarifs contextualisés ;
- extensions sectorielles reliées aux identifiants centraux.

Ce modèle est une proposition de conception. Il ne préjuge pas du nom final des tables ni de leur découpage physique. L'inventaire existant doit être comparé à cette proposition avant de décider des migrations.

## 9. Règles d'intégrité et de sécurité

- Toutes les données propres à un client SaaS sont rattachées à un workspace.
- Les politiques RLS doivent vérifier l'appartenance au workspace côté serveur.
- Les rôles et permissions déterminent qui peut consulter, créer, modifier, archiver, fusionner ou exporter les fiches.
- Les données sensibles (fiscalité, coordonnées bancaires, notes confidentielles) peuvent exiger des permissions spécifiques.
- Les opérations de fusion, changement d'identifiant légal et archivage sont journalisées.
- Les références utilisées par des factures ou opérations validées ne doivent pas être supprimées.
- Les utilisateurs ne doivent jamais pouvoir changer le workspace propriétaire d'une fiche pour contourner l'isolation.
- Les exports et recherches globales doivent respecter les mêmes limites d'accès que l'interface.

## 10. Détection des doublons et fusion contrôlée

Le système peut signaler des doublons probables en comparant plusieurs éléments :
- identifiants légaux de même type et même pays ;
- nom normalisé ;
- téléphone ou e-mail ;
- adresse ;
- référence interne ;
- code-barres ou référence fabricant pour les articles.

Une correspondance de nom seule ne suffit pas à fusionner automatiquement deux fiches.

Processus proposé :
1. signaler les correspondances possibles ;
2. afficher les champs qui diffèrent ;
3. vérifier les opérations, factures et relations rattachées ;
4. demander une autorisation adaptée ;
5. choisir la fiche principale ;
6. transférer les relations compatibles et conserver une trace de l'ancienne référence ;
7. enregistrer l'auteur, la date et le motif ;
8. permettre un audit et, si possible, une procédure de correction.

La fusion ne doit pas effacer l'historique comptable ou documentaire.

## 11. Migration progressive depuis l'existant

Avant toute migration :
1. terminer et vérifier les sauvegardes de la base et des fichiers Storage des projets concernés ;
2. inventorier précisément les colonnes, contraintes, clés étrangères, politiques RLS, fonctions et données existantes ;
3. identifier les champs actuels qui représentent déjà des clients, fournisseurs ou articles ;
4. préparer une migration additive sur le projet de test ;
5. préserver les identifiants et les relations historiques ;
6. effectuer un rapprochement contrôlé et rapporter les lignes non rapprochées ;
7. tester les parcours existants de LogiControl AI ;
8. obtenir une validation avant toute application en production.

Aucune table ou colonne existante ne doit être supprimée dans le cadre de la première étape. Les anciens champs ne seront retirés qu'après une période de compatibilité, une vérification des usages et une validation explicite.

## 12. Scénarios de test indispensables

- Un tiers peut être à la fois client et fournisseur sans duplication.
- Deux workspaces ne peuvent pas consulter les tiers l'un de l'autre.
- Un utilisateur en lecture seule ne peut pas modifier ou fusionner une fiche.
- Un opérateur ne voit pas les coordonnées bancaires sans permission.
- Un tiers peut avoir plusieurs contacts et plusieurs adresses typées.
- Un identifiant fiscal identique dans le même pays déclenche une alerte appropriée.
- Un nom similaire mais un identifiant légal différent ne provoque pas une fusion automatique.
- Un article stockable et un service n'ont pas les mêmes règles de stock.
- Une conversion kg/tonne est exacte selon le facteur défini.
- Une conversion carton/pièce est refusée si le conditionnement de l'article n'est pas défini.
- Une modification du prix catalogue ne modifie pas une facture déjà validée.
- L'archivage d'un tiers ou article utilisé dans l'historique ne casse pas les anciennes opérations.
- Les modules activés et désactivés respectent les autorisations et ne perdent pas les données.
- Les recherches, exports et API respectent les règles RLS.

## 13. Décisions proposées à confirmer avant développement

1. Un tiers appartient à un workspace ; il peut être utilisé par plusieurs établissements de ce workspace.
2. Les rôles client/fournisseur/transporteur sont cumulables.
3. Les références internes sont uniques par workspace, avec possibilité de codes propres à un établissement dans une évolution.
4. Les unités normalisées sont partagées par la plateforme, tandis que les conditionnements et conversions propres à un article appartiennent au workspace.
5. Les fusions sont manuelles, autorisées par permission et auditables.
6. Les informations transactionnelles validées conservent leurs instantanés historiques.

**Conclusion :** ce référentiel constitue le socle de données partagé entre les modules. La prochaine étape, après revue de ce modèle, sera de concevoir les flux métier et les relations entre tiers, catalogue, devis, commandes, factures, paiements et mouvements de stock — toujours sans migration avant sauvegarde et tests.
