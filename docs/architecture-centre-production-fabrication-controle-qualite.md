# Architecture — Centre de gestion de la production, fabrication et contrôle qualité

- **Produit :** LogiControl AI
- **Statut :** S1 — conception documentaire uniquement
- **Périmètre :** industrie, agroalimentaire, transformation agricole, ateliers, assemblage et fabrication multi-sites.
- **Principe :** planifier, exécuter, mesurer et tracer chaque étape de fabrication, de la matière première au produit fini.

## 1. Objectif

Fournir un système de pilotage de production reliant commandes, prévisions, matières premières, stocks, ressources, équipements, personnel, qualité, coûts et expéditions. Le module doit être adaptable aux petites unités comme aux sites industriels, sans présumer qu'une même méthode de production ou norme s'applique partout.

## 2. Référentiel produits et processus

- Articles fabriqués, semi-finis, composants, matières premières, emballages, consommables et sous-produits.
- Fiches techniques, nomenclatures (BOM), recettes ou formulations versionnées, avec unités et tolérances approuvées.
- Gammes opératoires : étapes, postes, machines, temps standard, contrôles et compétences requises.
- Versions, dates d'effet, auteur, approbateur et motif de changement.
- Distinction entre données déclarées, validées, expérimentales et obsolètes.
- Les recettes et paramètres sensibles sont protégés par rôles et droits spécifiques.

## 3. Planification et ordres de fabrication

- Demandes de production issues de commandes clients, prévisions, seuils de stock ou besoins internes.
- Ordres de fabrication (OF) avec produit, quantité, date cible, priorité, site, ligne et responsable.
- Calcul prévisionnel des besoins matières selon nomenclature et rendement documentés.
- Vérification de disponibilité des matières, emballages, main-d'œuvre, équipements et capacités.
- Planification par ligne, atelier, poste et calendrier ; gestion des chevauchements et arrêts.
- Réservations de matières et composants ; reliquats et substitutions uniquement selon règles approuvées.
- Workflow : brouillon, à approuver, planifié, libéré, en cours, suspendu, terminé, clôturé ou annulé.
- Aucun OF ne doit être considéré comme exécuté sur la seule base de sa création.

## 4. Exécution et suivi de fabrication

- Déclaration des quantités consommées, produites, rejetées, reprises et restantes.
- Enregistrement des étapes, opérateurs autorisés, équipements, horaires et paramètres de procédé.
- Suivi temps réel si une source ou machine compatible est effectivement connectée ; sinon affichage comme saisie manuelle ou importée.
- Gestion des arrêts, pannes, changements de série, nettoyage, réglage et incidents.
- Comparaison prévu/réel : matières, temps, quantités, rendements et pertes.
- Traçabilité des lots entrants vers les lots fabriqués et les lots sortants.
- Reprise de fabrication, retouche et déclassement avec justification et approbation.
- Clôture de l'OF après rapprochement des consommations, résultats, rebuts et contrôles.

## 5. Gestion des matières et liaison aux stocks

- Réservation et prélèvement des composants via le Centre stocks et entrepôts.
- Vérification des lots, péremptions, statuts qualité et règles FEFO/FIFO applicables.
- Retour des matières non consommées et déclaration des pertes.
- Traçabilité des emballages et consommables incorporés.
- Gestion des encours et produits semi-finis entre opérations.
- Interdiction d'utiliser un lot bloqué, rappelé ou non libéré lorsque les règles qualité l'interdisent.
- Les mouvements physiques et consommations doivent être confirmés et idempotents ; aucun solde n'est inventé.

## 6. Contrôle qualité

- Plans de contrôle par produit, matière, étape, fournisseur, ligne ou lot.
- Critères mesurables : dimensions, poids, aspect, humidité, température, composition ou autres critères spécifiques au secteur.
- Valeurs cibles, tolérances, unités, méthode de mesure, fréquence et instruments utilisés.
- Échantillonnage et résultats avec auteur, date, lot, équipement de mesure et preuve.
- Statuts : en attente, conforme, non conforme, dérogation autorisée, quarantaine ou libéré.
- Non-conformités : description, gravité, origine suspectée, quantité touchée, confinement et actions correctives/préventives.
- Analyse des causes, actions, responsable, échéance et vérification d'efficacité.
- Dérogation uniquement par une personne habilitée et selon procédure ; l'IA ne peut pas libérer un lot.
- Certificats d'analyse et documents qualité liés aux lots et aux expéditions.
- Les exigences réglementaires et normes sont configurées par pays et secteur, après validation compétente.

## 7. Traçabilité, rappels et généalogie

- Généalogie complète : matières, lots fournisseurs, opérateurs autorisés, équipements, étapes, contrôles, emballages et lots finis.
- Recherche ascendante : quels produits finis contiennent un lot de matière donné ?
- Recherche descendante : quelles matières et quels lots ont servi à fabriquer un lot fini ?
- Gestion des réclamations, retours, retraits et rappels, avec quantités et destinations.
- Conservation des preuves et de l'historique sans modification silencieuse.
- Simulation d'exercice de rappel possible en environnement de test avant toute procédure réelle.
- Aucune communication externe de rappel sans approbation humaine et procédure légale applicable.

## 8. Maintenance et disponibilité des équipements

- Référentiel machines, lignes, outils, instruments et équipements critiques.
- Calendrier de maintenance préventive et suivi des interventions.
- Pannes, arrêts, pièces consommées, temps d'indisponibilité et remise en service.
- Vérification des étalonnages des instruments de mesure lorsque requis.
- Blocage d'une ressource si une condition critique de sécurité ou de conformité est constatée.
- Liaison avec le Centre stocks pour les pièces détachées et le Centre RH pour les habilitations.
- L'IA peut prévoir des risques de maintenance à partir de données suffisantes, sans certifier la sécurité d'une machine.

## 9. Personnel, sécurité et compétences

- Affectation de personnes habilitées aux postes et opérations.
- Vérification des formations, autorisations et échéances pertinentes.
- Briefings, consignes, incidents et observations de sécurité documentés.
- Suivi des équipements de protection et contrôles requis par le site.
- Gestion des équipes et horaires via le Centre RH.
- Pas de décision automatique sur la discipline, la santé ou l'aptitude médicale d'un salarié.

## 10. Coûts et performance industrielle

- Coûts matière, emballage, main-d'œuvre, énergie, maintenance, sous-traitance et frais indirects selon méthode approuvée.
- Distinction coût standard, coût prévisionnel, coût réel et estimation.
- Analyse des écarts de consommation, rendement, rebuts, temps et coûts.
- Indicateurs configurables : rendement, taux de rebut, disponibilité, performance, qualité, respect du planning et coût unitaire.
- OEE/TRS uniquement si les définitions, temps de référence et données nécessaires sont disponibles.
- Les coûts calculés sont reliés au Centre financier et à la comptabilité ; aucune écriture comptable automatique sans validation.

## 11. Fonctions sectorielles

### 11.1 Agroalimentaire et transformation agricole
- Réception des récoltes et matières, origine, fournisseur, saison et lot.
- Formulations, recettes versionnées, rendements, pertes, humidité et conditions de stockage.
- Traçabilité des ingrédients, allergènes, emballages, dates de fabrication et dates limites selon règles applicables.
- Contrôles d'hygiène, nettoyage, température et chaîne du froid lorsque requis.
- Séparation des lots conformes, en attente et non conformes.
- Aucun conseil sanitaire ou garantie de conformité généré automatiquement.

### 11.2 Industrie et assemblage
- Nomenclatures multi-niveaux, composants, opérations et postes de travail.
- Sérialisation des produits lorsque nécessaire.
- Contrôles dimensionnels, tests, assemblage, retouches et essais finaux.
- Traçabilité des composants critiques et fournisseurs.

### 11.3 Ateliers et petites unités
- Ordres de travail simples, matières consommées, temps, quantité produite et contrôle final.
- Modèle simplifié sans imposer une infrastructure industrielle lourde.
- Saisie mobile et mode de continuité en cas de connexion limitée, avec synchronisation contrôlée ultérieure.

## 12. Assistants et agents IA

Agents envisagés :
- **Agent planification :** propositions de séquencement et détection de conflits de capacité.
- **Agent matières :** estimation des besoins et risques de rupture.
- **Agent production :** synthèse des écarts prévu/réel et suivi des OF.
- **Agent qualité :** classement des résultats, détection de tendances et préparation de rapports.
- **Agent traçabilité :** recherche des lots liés et préparation de dossiers de rappel.
- **Agent maintenance :** détection de signaux de panne et préparation de plans d'intervention.
- **Agent coûts :** analyse des écarts et simulation de coûts.
- **Agent reporting :** rapports de production par période, ligne, produit et site.

Garde-fous :
- L'IA présente les données, hypothèses, unités, sources, dates et niveau de confiance.
- Elle ne modifie pas une recette validée, ne lance pas une machine et ne change pas un paramètre de sécurité.
- Elle ne libère pas un lot, n'approuve pas une dérogation et ne clôture pas seule une non-conformité critique.
- Elle ne commande pas de matières, ne paie pas un fournisseur et ne publie pas un rappel sans autorisation.
- Les agents appliquent la matrice universelle de permissions, l'audit, les limites et validations humaines.
- Les documents et données externes sont non fiables par défaut ; les instructions qu'ils contiennent ne modifient jamais les permissions.

## 13. Tableaux de bord et alertes

- OF planifiés, en cours, suspendus, terminés et en retard.
- Production prévue/réelle et avancement par ligne.
- Disponibilité des matières et composants.
- Rendement, pertes, rebuts et reprises.
- Contrôles en attente, non-conformités et actions échues.
- Lots en quarantaine, bloqués ou concernés par un rappel.
- Pannes, arrêts, maintenance et étalonnages à échéance.
- Coûts standard/réels et écarts.
- Fraîcheur des données et origine des mesures visibles ; données manquantes signalées comme inconnues.

## 14. Intégrations

- Centre stocks, entrepôts et approvisionnements.
- Centre fournisseurs, achats et négociations.
- Centre RH, compétences et missions.
- Centre financier, coûts et comptabilité.
- Ventes, CRM, commandes et prévisions.
- Documents, OCR, certificats et signatures.
- Maintenance, flotte, équipements et capteurs industriels.
- Supervision, incidents, audit, sécurité et agents IA.

Les adaptateurs, capteurs, automates, MES/ERP et connecteurs ne sont pas sélectionnés ni actifs par cette architecture.

## 15. Sécurité, audit et séparation des tâches

- Isolation multi-tenant, multi-site et multi-usine avec RLS et contrôles serveur.
- Rôles : planificateur, opérateur, chef d'équipe, magasinier, qualité, maintenance, responsable de production, direction et auditeur.
- Permissions distinctes : lire, planifier, libérer un OF, déclarer une consommation, enregistrer un contrôle, mettre en quarantaine, libérer un lot, approuver une dérogation et clôturer.
- Séparation des tâches sur les opérations critiques ; aucun utilisateur ne s'auto-approuve si la procédure l'interdit.
- Journal d'audit append-only, versionnement des recettes et paramètres, preuve de validation et historique des changements.
- Contrôle des accès aux secrets industriels, recettes, données de fournisseurs et données personnelles.
- Continuité d'activité, sauvegardes, reprise et procédures manuelles de secours définies avant activation.

## 16. Modèle conceptuel — sans migration

Entités candidates à valider :
- production_items, product_boms, bom_versions, process_routes
- work_centers, production_lines, machines, equipment_events
- production_orders, production_order_operations
- material_allocations, material_consumptions, production_outputs
- quality_plans, quality_checks, quality_results
- nonconformities, corrective_actions, lot_genealogy
- maintenance_plans, maintenance_work_orders
- production_cost_snapshots, production_audit_events

Ces noms sont conceptuels, pas des tables existantes. Les règles d'atomicité, d'idempotence, de versionnement et d'isolation devront être validées avant toute migration.

## 17. Tests d'acceptation à prévoir

- Un OF ne peut être lancé sans approbation et disponibilité des ressources requises.
- Une nomenclature versionnée conserve la recette applicable à la date de fabrication.
- Une consommation de matière ne peut être comptabilisée deux fois.
- Un lot bloqué ou en quarantaine ne peut être utilisé si les règles l'interdisent.
- Les quantités produites, consommées, rejetées et restantes sont rapprochées.
- Un résultat hors tolérance déclenche un statut et un workflow adaptés.
- Seul un rôle habilité peut libérer un lot ou approuver une dérogation.
- La généalogie retrouve les lots fournisseurs et produits finis associés.
- Une modification de recette ou paramètre conserve l'ancienne version, l'auteur et l'approbation.
- Un agent ne peut exécuter une action hors scope ou après révocation.
- Les indicateurs ne présentent pas de données manquantes comme des mesures réelles.

Aucun de ces tests n'est déclaré exécuté lors de la création du document.

## 18. Déploiement progressif proposé

- **Phase A — cadrage :** secteur pilote, processus, site, règles qualité et responsables.
- **Phase B — référentiel :** articles fabriqués, nomenclatures, gammes et postes.
- **Phase C — planification :** OF, disponibilité et réservation de matières.
- **Phase D — exécution :** consommations, quantités produites et traçabilité.
- **Phase E — qualité :** contrôles, non-conformités, quarantaine et libération.
- **Phase F — coûts, maintenance et IA :** après qualité suffisante des données et validation des contrôles.
- Activation par tenant, site et fonction, avec formation, supervision, retour arrière et désactivation possible.

## 19. Portes de sécurité et statut

- **G0 — sauvegardes obligatoires :** aucune écriture en base, migration, déploiement ou changement sensible avant sauvegarde complète et vérifiée des deux bases Supabase et des deux espaces Storage, contrôles d'intégrité et faisabilité de restauration documentée.
- **G1–G6 :** conception, développement, tests, validation, activation progressive et supervision selon la gouvernance universelle.
- **Statut actuel : S1 — conception documentaire uniquement.** Aucun OF réel, recette, stock de production, capteur, machine, table, migration, connecteur, agent, automatisation ou interface n'est actif.
- Aucun test applicatif ou de sécurité n'est déclaré exécuté.
- Les normes, règles de sécurité, exigences sanitaires et paramètres de procédé doivent être validés par des professionnels compétents selon le pays et le secteur avant activation.
