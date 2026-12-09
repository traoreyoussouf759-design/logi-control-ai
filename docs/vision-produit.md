# Vision produit — LogiControl AI

## Objectif
Faire de LogiControl AI une plateforme SaaS B2B de pilotage logistique, pensée d'abord pour les entreprises de transport, transit, distribution et livraison en Côte d'Ivoire et en Afrique de l'Ouest, avec une architecture qui pourra ensuite s'étendre à d'autres marchés.

## Modules fonctionnels visés

### 1. Opérations et contrôle intelligent
- Registre des opérations, import Excel/CSV et export des rapports.
- Détection des doublons : même immatriculation et même date de chargement.
- Signalement « À vérifier » des délais de livraison anormalement courts ou incohérents, selon des règles configurables.
- Historique des modifications et justification des corrections.

### 2. Carte et suivi des trajets
- Carte des origines, destinations, itinéraires et points de livraison.
- Vue des missions et de leur progression.
- Position GPS en direct uniquement si un chauffeur ou un équipement autorisé transmet sa position avec information et consentement appropriés.
- Historique des trajets et heures de passage, selon les données réellement disponibles.

### 3. Trafic routier et aide à l'itinéraire
- Affichage des embouteillages, ralentissements, incidents et routes perturbées à partir d'un fournisseur cartographique/traffic compatible avec les pays ciblés.
- Estimation du temps de trajet et comparaison d'itinéraires lorsque le fournisseur fournit ces données.
- Alertes lorsqu'un itinéraire ou une livraison risque d'être retardé.
- Ne jamais présenter une estimation ou une donnée ancienne comme une position ou une condition de circulation en temps réel.

### 4. Flotte et chauffeurs
- Fiches camions, immatriculations, chauffeurs et documents à échéance.
- Affectation d'un véhicule et d'un chauffeur à une mission.
- Disponibilité, entretien et historique des missions.

### 5. Factures et dépenses
- Import de factures et extraction assistée des données.
- Contrôle des montants, doublons de facture et écarts par rapport aux opérations.
- Validation humaine avant toute décision comptable ou paiement.

### 6. Comptes, équipes et entreprises
- Mode individuel et espaces d'entreprise séparés.
- Invitations, rôles et permissions (propriétaire, administrateur, responsable, opérateur, lecteur).
- Isolation stricte des données entre entreprises avec Supabase RLS et tests dédiés.

### 7. Abonnements et paiements
- Abonnements par entreprise avec offres et limites clairement affichées.
- Paiement via un prestataire compatible avec les moyens de paiement du marché ciblé (par exemple mobile money et carte, selon disponibilité).
- Confirmation des paiements côté serveur par notification/webhook vérifié.
- Historique des transactions, reçus et gestion des échecs/renouvellements.
- Ne jamais stocker les numéros de carte ou codes secrets de paiement dans LogiControl AI ; utiliser les pages/API sécurisées du prestataire.

### 8. Tableaux de bord et rapports
- Indicateurs sur livraisons, retards, anomalies, utilisation des véhicules et dépenses.
- Rapports journaliers, mensuels et annuels exportables.
- Filtres par entreprise, période, véhicule, chauffeur, client et destination.

## Principes techniques et de sécurité
- Supabase : authentification, base PostgreSQL, stockage privé et contrôle d'accès.
- Fournisseur cartographique à sélectionner après vérification de la couverture et du coût en Côte d'Ivoire et dans les pays desservis.
- Fournisseur de trafic à sélectionner selon sa couverture réelle ; les données de trafic ne sont pas garanties partout.
- Prestataire de paiement à sélectionner selon l'entité commerciale, le pays d'encaissement, les frais et les moyens de paiement disponibles.
- Clés secrètes et secrets webhook uniquement côté serveur, jamais dans le code du navigateur ou dans GitHub.
- GPS, données de chauffeurs et documents : collecte minimale, information des personnes, permissions et durée de conservation définies.
- Tests obligatoires de sécurité, d'isolation multi-entreprise, d'import et de calcul avant la mise en production.

## Plan de réalisation

### Phase 1 — Fondation fiable
1. Créer le projet Supabase et configurer l'authentification.
2. Appliquer puis vérifier le schéma de base de données.
3. Connecter les opérations à Supabase et remplacer progressivement le stockage local.
4. Mettre en place les espaces d'entreprise, rôles et tests d'isolation.

### Phase 2 — Carte et flotte
1. Ajouter les fiches véhicules et chauffeurs.
2. Afficher les trajets et points sur une carte.
3. Ajouter le suivi GPS uniquement après choix du matériel ou de l'application chauffeur et définition du consentement.
4. Tester les itinéraires et la couverture trafic sur les routes réellement utilisées.

### Phase 3 — Factures, rapports et alertes
1. Renforcer le contrôle des factures et des pièces jointes.
2. Construire les tableaux de bord et rapports.
3. Ajouter les alertes de retard et d'anomalie.

### Phase 4 — Paiements et commercialisation
1. Choisir le prestataire de paiement adapté au pays et à l'entreprise.
2. Implémenter les abonnements, webhooks sécurisés et reçus.
3. Définir les offres, limites, assistance et conditions commerciales.
4. Réaliser les tests de sécurité et de paiement avant ouverture aux clients.

## État actuel — à ne pas confondre avec la vision
Le dépôt contient actuellement un démonstrateur web HTML/CSS/JavaScript, un import Excel/CSV, un choix local individuel/équipe et un premier schéma Supabase multi-entreprise. La connexion Supabase, la carte, le trafic en temps réel, le GPS, les paiements et les abonnements ne sont pas encore implémentés ni testés. Ce document définit la cible et l'ordre de réalisation ; il ne signifie pas que ces services sont déjà actifs.
