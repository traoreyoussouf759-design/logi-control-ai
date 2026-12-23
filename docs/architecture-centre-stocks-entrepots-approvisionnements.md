# Architecture — Centre de gestion des stocks, entrepôts et approvisionnements

- **Produit :** LogiControl AI
- **Statut :** S1 — conception documentaire uniquement
- **Périmètre :** logistique, transport, commerce, distribution, pharmacie, santé, industrie et autres secteurs configurables.
- **Principe :** chaque mouvement de stock est traçable, justifié, daté, localisé et contrôlé.

## 1. Objectif

Gérer les articles, lots, emplacements, réceptions, sorties, transferts, inventaires, réservations, approvisionnements et valorisation des stocks. Le centre doit relier les besoins opérationnels aux achats, fournisseurs, commandes, factures, ventes, production et finance.

Les règles varient selon la nature des produits, le pays, le secteur et les obligations applicables. Une unité, une méthode de valorisation ou une règle de péremption ne doit jamais être supposée universelle.

## 2. Référentiel des articles

- Fiche article : code interne, désignation, description, catégorie, marque/référence si pertinente et statut.
- Unités de mesure configurables : pièce, carton, palette, kilogramme, litre, mètre, volume ou unité métier.
- Conversions explicites et contrôlées entre unités ; pas de conversion implicite sans règle validée.
- Codes-barres, QR codes, références fabricant et identifiants réglementaires si disponibles.
- Caractéristiques : poids, dimensions, volume, conditions de stockage, température, fragilité, dangerosité et contraintes de manutention.
- Nature du stock : marchandise, matière première, produit fini, consommable, pièce de rechange, médicament, équipement, emballage ou carburant.
- Distinction entre article actif, bloqué, obsolète, rappelé ou en cours de vérification.
- Données fournisseurs, coût d'achat, devise, origine et documents de référence avec source et date.

## 3. Entrepôts et emplacements

- Gestion multi-entreprise, multi-site, multi-entrepôt et multi-zone.
- Emplacements hiérarchiques : site, bâtiment, zone, allée, rack, étagère, bac ou emplacement virtuel.
- Types d'emplacements : réception, contrôle qualité, stockage, quarantaine, préparation, expédition, retours, déchets et transit.
- Capacité maximale en quantité, poids ou volume, selon les données disponibles.
- Conditions de stockage et restrictions d'accès.
- Cartographie de l'entrepôt en phase ultérieure, avec emplacements et parcours de préparation.
- Stocks détenus par l'entreprise, en consignation, appartenant à un client ou stockés chez un tiers clairement distingués.

## 4. Lots, séries et traçabilité

- Numéro de lot, numéro de série, date de fabrication, date de péremption et origine si applicables.
- Traçabilité amont/aval : fournisseur, réception, contrôle, emplacement, transfert, sortie, client ou destination.
- Historique des changements de statut : disponible, réservé, bloqué, quarantaine, endommagé, expiré, rappelé ou détruit.
- Gestion des rappels et retraits : identifier les lots concernés, les quantités, les emplacements et les destinations.
- Méthodes FIFO, FEFO ou autres règles configurables selon les produits et la réglementation.
- Interdiction de mélanger des lots ou numéros de série sans conserver leur identité.
- Pour les produits sans lot ou série, ne pas inventer de traçabilité inexistante.

## 5. Mouvements de stock

Chaque mouvement doit être enregistré comme un événement traçable et non comme une modification silencieuse du solde.

Types de mouvements :
- Réception fournisseur ou retour client.
- Sortie pour vente, consommation, production, mission ou transfert externe.
- Transfert interne entre emplacements ou entre entrepôts.
- Réservation, libération et préparation de commande.
- Ajustement d'inventaire avec motif et approbation selon le risque.
- Mise en quarantaine, blocage, déclassement, perte, casse ou destruction.
- Retour fournisseur, retour client et traitement des non-conformités.

Données minimales : article, quantité, unité, lot/série si applicable, origine, destination, date/heure, auteur, motif, document source, statut et validation. Les mouvements sont idempotents pour éviter les doubles traitements. Les corrections s'effectuent par contre-mouvement ou événement correctif traçable, jamais par effacement de l'historique.

## 6. Réceptions et contrôle qualité

- Préavis de réception, commande d'achat, fournisseur, transport, documents et rendez-vous.
- Comptage des quantités reçues et comparaison à la commande et au bon de livraison.
- Contrôle visuel, conformité, état, lot, série, température ou autres critères selon produit.
- Écarts : quantité manquante, excédent, dommage, erreur d'article, lot non conforme ou document absent.
- Réception partielle et reliquat clairement gérés.
- Mise en quarantaine jusqu'à libération lorsque le contrôle l'exige.
- Preuves : photos, documents, observations, identité du contrôleur et horodatage.
- Rapprochement commande/réception/facture avec le Centre achats et factures.
- Aucun produit non libéré ne devient disponible à la vente ou à la consommation lorsque le processus impose un contrôle.

## 7. Préparation, sorties et expéditions

- Demandes de sortie provenant des ventes, opérations, ateliers, missions ou services internes.
- Allocation selon disponibilité, lot, date de péremption, emplacement et règles de priorité.
- Préparation, picking, emballage, contrôle et remise au transport.
- Confirmation de sortie par preuve et quantité réellement expédiée.
- Gestion des reliquats, substitutions autorisées, annulations et écarts.
- Liaison aux commandes clients, factures, livraison, transport et preuve de livraison.
- Aucun stock réservé ne doit être simultanément attribué à une autre commande.

## 8. Inventaires et rapprochements

- Inventaire complet, tournant, ciblé ou déclenché par anomalie.
- Comptage par emplacement, article, lot et série.
- Comptage à l'aveugle possible pour limiter les biais.
- Comparaison stock théorique / stock physique et explication des écarts.
- Double comptage ou validation indépendante au-delà de seuils configurés.
- Ajustements soumis à rôle, motif, preuve et approbation.
- Journal des écarts, corrections, pertes, casses et responsabilités d'accès.
- Gel ou contrôle des mouvements pendant les inventaires selon procédure.
- Indicateurs de précision d'inventaire et ancienneté du dernier comptage.

## 9. Seuils, réapprovisionnement et achats

- Stock minimum, maximum, sécurité, point de commande et délai fournisseur.
- Calcul de suggestion de réapprovisionnement fondé sur consommation observée, commandes ouvertes, délai, saisonnalité et stock disponible.
- Distinction entre stock physique, disponible, réservé, bloqué, en transit et attendu.
- Prévisions avec hypothèses, période, historique et niveau de confiance.
- Demandes d'achat préparées automatiquement, jamais engagées sans approbation.
- Consultation de fournisseurs, offres et commandes via le Centre fournisseurs/achats.
- Prise en compte des budgets, devises, délais, quantités minimales et coûts de transport.
- Alertes sur risque de rupture, surstock, péremption et dépendance à un fournisseur.
- Aucun réapprovisionnement automatique avec engagement financier sans autorisation explicite et limites configurées.

## 10. Valorisation et coûts

- Méthodes de valorisation configurables et validées par le responsable comptable : coût moyen pondéré, FIFO ou méthode applicable.
- Distinction coût d'achat, frais d'approche, transport, assurance, douane, manutention et autres coûts attribuables.
- Historique des coûts et devises, taux de change, date et provenance.
- Rapprochement avec factures et finance ; séparation entre stock physique et valeur comptable.
- Gestion des dépréciations et pertes selon règles comptables validées.
- Pas de valorisation comptable automatique sans méthode approuvée, données suffisantes et contrôles.

## 11. Fonctions sectorielles

### 11.1 Transport et flotte
- Carburant, lubrifiants, pneus, pièces détachées, consommables et équipements.
- Entrées/sorties par véhicule, chauffeur, mission et compteur lorsque les données existent.
- Détection de consommations atypiques, doublons de bons et écarts entre achats et sorties.
- Seuils de sécurité pour pièces critiques et suivi des lots de pneus ou composants si pertinent.

### 11.2 Commerce et distribution
- Stocks par boutique, dépôt, canal et vendeur.
- Réservations liées aux commandes clients et ventes.
- Retours, échanges, produits endommagés, promotions et transferts inter-magasins.
- Synchronisation contrôlée avec caisse ou plateforme e-commerce.

### 11.3 Pharmacie et santé
- Lots, péremptions, FEFO, température, chaîne du froid, quarantaines et rappels.
- Traçabilité des fournisseurs et documents réglementaires.
- Gestion des produits soumis à restrictions uniquement selon habilitations et règles locales.
- Contrôles de disponibilité sans promesse de délivrance ; respect du rôle du pharmacien et des professionnels de santé.
- Pas de substitution thérapeutique ou de conseil médical généré par le module de stock.
- Données patients exclues du stock général ; toute liaison clinique nécessite un périmètre distinct et une base légale appropriée.

### 11.4 Industrie et production
- Matières premières, composants, encours, produits finis et rebuts.
- Nomenclatures, besoins matières, ordres de fabrication et consommation réelle.
- Lots de production, qualité, traçabilité et sous-produits.
- Gestion des unités, pertes et rendements avec règles explicites.

## 12. Assistants et agents IA

Agents envisagés :
- **Agent inventaire :** analyse des écarts, doublons potentiels et anomalies de mouvements.
- **Agent réapprovisionnement :** prévision de besoins et propositions de commandes.
- **Agent réception :** lecture documentaire, comparaison commande/bon/facture et signalement d'écarts.
- **Agent qualité :** aide au classement des non-conformités et suivi des actions.
- **Agent péremption :** alertes sur lots proches de l'échéance ou bloqués.
- **Agent entrepôt :** suggestions d'emplacements et parcours de préparation.
- **Agent reporting :** rapports de stock, rotation, ruptures, surstocks et pertes.

Garde-fous :
- L'IA présente les sources, dates, hypothèses et niveaux de confiance.
- L'IA ne crée pas une quantité physique sans mouvement confirmé.
- L'IA ne valide pas seule une réception litigieuse, un ajustement, une destruction ou un rappel.
- L'IA ne commande pas, ne vend pas, ne paie pas et ne débloque pas seule un lot.
- Les agents respectent la matrice universelle de permissions, les limites de dépense, les validations et l'audit.
- Les données documentaires reçues sont considérées comme non fiables jusqu'à vérification ; défense contre les instructions malveillantes contenues dans les documents.

## 13. Alertes et tableaux de bord

- Stock disponible, réservé, bloqué, en transit et attendu.
- Ruptures imminentes, stock faible, surstock et rotation lente.
- Lots expirés, proches de l'échéance, rappelés ou en quarantaine.
- Réceptions en retard, commandes ouvertes et écarts non résolus.
- Inventaires en cours et écarts nécessitant validation.
- Valeur estimée du stock avec méthode et date de calcul visibles.
- Mouvements par période, article, entrepôt, client, fournisseur et responsable.
- Indicateurs de fiabilité et fraîcheur des données ; un stock ancien ou non compté est signalé comme tel.

## 14. Intégrations

- Fournisseurs, achats, RFQ et commandes.
- Ventes, CRM, commandes clients et facturation.
- Transport, flotte, missions et suivi de livraison.
- Finance, trésorerie, comptabilité et paiements.
- Documents, OCR, codes-barres et appareils de scan.
- Production, qualité, maintenance et équipements.
- Centre de supervision, audit, sécurité, notifications et agents IA.

Les intégrations sont conçues comme adaptateurs isolés. Aucun connecteur, terminal, scanner, balance, capteur ou fournisseur n'est sélectionné ni actif à ce stade.

## 15. Sécurité, audit et séparation des tâches

- Cloisonnement multi-tenant et multi-site avec RLS et contrôles serveur.
- Rôles : magasinier, réceptionnaire, préparateur, responsable de stock, acheteur, contrôleur qualité, comptable, auditeur et administrateur.
- Permissions distinctes pour consulter, réserver, réceptionner, déplacer, ajuster, bloquer, libérer, détruire et exporter.
- Séparation entre création d'une demande, approbation et exécution des ajustements à risque.
- Journal append-only des mouvements, validations, accès sensibles et changements de paramètres.
- Protection contre rejeu, double mouvement, concurrence et modification rétroactive.
- Exports limités, secrets masqués et politique de conservation définie.
- Les données de stock ne doivent pas révéler des informations commerciales à un autre tenant.

## 16. Modèle conceptuel — sans migration

Entités candidates à valider :
- items, item_categories, item_units, unit_conversions
- warehouses, warehouse_zones, storage_locations
- inventory_balances, inventory_lots, serial_numbers
- stock_movements, stock_movement_lines, stock_reservations
- purchase_receipts, receipt_inspections, stock_transfers
- inventory_counts, inventory_count_lines, stock_adjustments
- replenishment_rules, replenishment_suggestions
- stock_documents, stock_alerts, stock_audit_events

Ces noms sont conceptuels et ne représentent pas des tables existantes. Le solde de stock doit être cohérent avec les mouvements confirmés ; les écritures et transactions devront être conçues pour préserver l'atomicité et l'idempotence. Aucun schéma n'est autorisé avant revue et sauvegardes G0.

## 17. Tests d'acceptation à prévoir

- Un tenant ne peut consulter ni modifier les stocks d'un autre tenant.
- Un mouvement confirmé ne peut être appliqué deux fois.
- Une réception partielle conserve le reliquat et ses preuves.
- Un lot en quarantaine ou rappelé ne peut être alloué comme disponible.
- Une réservation empêche la double allocation concurrente.
- Un transfert conserve l'origine, la destination et les quantités.
- Un ajustement sensible exige le circuit d'approbation défini.
- Un inventaire conserve le comptage initial et l'historique des corrections.
- Une conversion d'unité inconnue est refusée et signalée.
- Une règle FEFO s'applique uniquement aux articles concernés et aux données de péremption valides.
- Les agents ne peuvent effectuer une action hors permissions ou après révocation.
- Les tableaux de bord distinguent stock physique, disponible, réservé, bloqué et en transit.

Aucun de ces tests n'est déclaré exécuté lors de la création de ce document.

## 18. Déploiement progressif proposé

- **Phase A — cadrage :** secteur pilote, catégories d'articles, unités, entrepôts, rôles et règles locales.
- **Phase B — référentiel :** articles, emplacements, lots et documents.
- **Phase C — mouvements :** réceptions, sorties, transferts, réservations et journal.
- **Phase D — inventaires et contrôles :** écarts, approbations, qualité et alertes.
- **Phase E — réapprovisionnement :** seuils, suggestions et liaison achats.
- **Phase F — fonctions sectorielles :** pharmacie, industrie, flotte ou distribution après validation métier et réglementaire.
- Activation par tenant et par module, avec feature flags, formation, support, retour arrière et possibilité de désactivation.

## 19. Portes de sécurité et statut

- **G0 — sauvegardes obligatoires :** aucune écriture en base, migration, déploiement ou changement sensible avant sauvegarde complète et vérifiée des deux bases Supabase et des deux espaces Storage, contrôles d'intégrité et faisabilité de restauration documentée.
- **G1–G6 :** conception, développement, tests, validation, activation progressive et supervision selon la gouvernance universelle.
- **Statut actuel : S1 — conception documentaire uniquement.** Aucun stock réel, article, emplacement, mouvement, table, migration, connecteur, agent, automatisation ou interface n'est actif.
- Aucun test applicatif ou de sécurité n'est déclaré exécuté.
- Les règles de valorisation, qualité, pharmacie, sécurité et conservation doivent être validées par des responsables compétents dans chaque pays et secteur avant activation.
