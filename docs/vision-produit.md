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

### 6. Factures et dépenses
- Import de factures et extraction assistée des données.
- Contrôle des montants, doublons de facture et écarts par rapport aux opérations.
- Validation humaine avant toute décision comptable ou paiement.


### 5. Contrôle documentaire intelligent — tous les documents logistiques
Ce module est transversal : il ne se limite ni aux immatriculations ni aux factures. L'utilisateur doit pouvoir déposer un document PDF, une image ou un tableur, choisir son type ou laisser le système proposer une classification, puis recevoir une analyse structurée et traçable.

Familles de documents à prendre en charge progressivement :
- Transport maritime : connaissement / Bill of Lading (BL), Sea Waybill, booking confirmation, manifeste lorsque disponible.
- Transport routier : lettre de voiture, CMR lorsque applicable, ordre de transport, bon de livraison (BLivraison), preuve de livraison, fiche de chargement et déchargement.
- Douane et transit : déclaration en douane, documents de transit (T1/TIR lorsque applicables), documents d'accompagnement, certificats et autorisations.
- Commerce et approvisionnement : facture commerciale, facture fournisseur, pro forma, bon de commande, packing list / liste de colisage, certificat d'origine.
- Entrepôt et stock : bon d'entrée, bon de sortie, fiche de stock, inventaire, reçu et rapport d'écart.
- Finance et frais logistiques : factures de transport, frais de manutention, magasinage, surestaries/demurrage, quittances, reçus et justificatifs.
- Véhicules et conducteurs : carte grise, assurance, visite technique, permis et documents d'autorisation, avec contrôle des dates d'expiration.
- Documents personnalisés : modèles internes et documents propres à chaque entreprise.

Contrôles communs à tous les documents :
- Détecter le type, extraire les champs utiles (numéro, dates, parties, références, marchandises, quantités, poids, montants, devise, lieux, signatures/cachets visibles) et indiquer les champs absents ou illisibles.
- Repérer les doublons exacts et probables, les numéros répétés, les dates incohérentes, les valeurs anormales et les informations contradictoires.
- Comparer les documents liés d'un même dossier : facture commerciale ↔ packing list ↔ BL ↔ déclaration douanière ↔ bon de livraison ↔ facture de transport, selon les champs réellement présents.
- Vérifier les totaux, quantités, poids, unités, devises et références croisées ; signaler les écarts sans inventer de valeur attendue.
- Contrôler les échéances, les champs obligatoires selon le type de document et les règles métier configurées par pays, client ou entreprise.
- Produire un rapport avec statut « Conforme », « À vérifier », « Incomplet », « Illisible » ou « Doublon suspect », preuves (page/champ/extrait), niveau de confiance et recommandations.
- Conserver le document original, la version analysée, la date, l'auteur, les corrections et l'historique d'audit.

Principes de fiabilité :
- L'OCR et l'IA assistent l'extraction et la comparaison ; ils ne certifient pas l'authenticité juridique d'un document et ne remplacent pas la validation humaine.
- Toute valeur incertaine doit être marquée comme incertaine ; ne jamais compléter une donnée manquante par supposition.
- Toute règle légale ou douanière doit être versionnée par pays et date d'effet, puis validée par une personne compétente avant usage opérationnel.
- Les contrôles automatiques doivent expliquer leur résultat et permettre à l'utilisateur de corriger ou confirmer avec une trace.
- Prévoir une file de revue humaine pour les documents illisibles, ambigus, à faible confiance ou présentant des écarts importants.

### 7. Comptes, équipes et entreprises
- Mode individuel et espaces d'entreprise séparés.
- Invitations, rôles et permissions (propriétaire, administrateur, responsable, opérateur, lecteur).
- Isolation stricte des données entre entreprises avec Supabase RLS et tests dédiés.

### 10. Connexions sécurisées et agents IA délégués
- Permettre au client de connecter des services et outils compatibles à son espace, puis d'autoriser un agent IA précis à les utiliser.
- Gérer des délégations distinctes par entreprise, agent, connecteur, ressource et permission.
- Proposer trois niveaux d'autonomie : lecture seule, préparation avec confirmation, exécution automatique limitée.
- Créer des sessions d'exécution courtes, avec expiration, suspension, renouvellement contrôlé et révocation immédiate.
- Utiliser OAuth/PKCE ou des clés API protégées côté serveur ; ne jamais demander au client de transmettre son mot de passe à l'IA.
- Vérifier les permissions, les limites et le workspace côté serveur avant chaque action.
- Exiger une validation humaine pour les paiements, suppressions définitives, changements de droits, exports massifs et décisions sensibles.
- Conserver un journal d'audit des actions proposées, autorisées, refusées et exécutées.
- Distinguer les capacités réellement disponibles des intégrations prévues ; aucun connecteur n'est actif tant qu'il n'a pas été implémenté, testé et autorisé.

Architecture détaillée : [sessions de connexion et agents IA délégués](architecture-sessions-agents-ia.md).

### 8. Abonnements et paiements
- Abonnements par entreprise avec offres et limites clairement affichées.
- Paiement via un prestataire compatible avec les moyens de paiement du marché ciblé (par exemple mobile money et carte, selon disponibilité).
- Confirmation des paiements côté serveur par notification/webhook vérifié.
- Historique des transactions, reçus et gestion des échecs/renouvellements.
- Ne jamais stocker les numéros de carte ou codes secrets de paiement dans LogiControl AI ; utiliser les pages/API sécurisées du prestataire.

### 9. Tableaux de bord et rapports
- Indicateurs sur livraisons, retards, anomalies, utilisation des véhicules et dépenses.
- Rapports journaliers, mensuels et annuels exportables.
- Filtres par entreprise, période, véhicule, chauffeur, client et destination.

### 11. Contrôle & Audit intelligent — module transversal

Un module commun à tous les domaines : opérations, flotte, documents, factures, finances, stocks, accès, agents IA et conformité. Il détecte les écarts, référence les preuves, attribue une sévérité et un niveau de confiance distincts, organise la revue humaine et conserve l'historique des décisions, corrections et clôtures. Les constats suivent un cycle contrôlé (ouvert, en revue, confirmé, faux positif, résolu, rouvert). Les règles sont versionnées et configurables par entreprise, pays et date d'effet. L'IA peut assister l'analyse, mais ne peut ni inventer de preuve ni certifier seule une fraude ou une conformité juridique.

Architecture détaillée : [module Contrôle & Audit intelligent](module-controle-audit-intelligent.md).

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
