# Registre maître — LogiControl AI

Version : 1.0  
Statut : document de pilotage évolutif  
Branche de référence : `architecture/universal-core-plan`  
Périmètre de cette livraison : documentation GitHub uniquement. Aucune migration, écriture en base, activation de fournisseur, fusion de PR ou mise en production.

> Ce registre est la source de suivi du produit. Il distingue systématiquement la vision, la conception, le code présent et les fonctionnalités réellement vérifiées. Une fonctionnalité décrite ou codée n'est pas automatiquement opérationnelle.

## 1. Vision et principes non négociables

Construire une plateforme SaaS modulaire de gestion et de contrôle des entreprises. Le point d'entrée commercial et métier est la logistique, le transport, le transit, l'import-export et la distribution en Côte d'Ivoire et en Afrique de l'Ouest. Le socle doit permettre ensuite d'accueillir d'autres secteurs et plusieurs pays sans transformer l'application en un logiciel monolithique impossible à maintenir.

Principes :
1. **Modularité** : chaque entreprise active uniquement les modules dont elle a besoin ; les dépendances sont explicites.
2. **Isolation** : aucune donnée, pièce, action, session ou ressource ne traverse les espaces de travail sans autorisation explicite.
3. **Sécurité dès la conception** : contrôle serveur, RLS, moindre privilège, secrets côté serveur, journalisation et révocation.
4. **Preuves avant conclusions** : les contrôles citent les données sources, les champs, pages, dates et règles appliquées.
5. **Pas d'invention** : une information absente ou incertaine reste absente ou incertaine.
6. **Humain responsable** : l'IA assiste ; elle ne certifie pas seule une conformité juridique, douanière, comptable ou l'authenticité d'une pièce.
7. **Actions déléguées limitées** : un agent ne peut agir que dans les permissions, ressources, limites et durées accordées par le client.
8. **Réversibilité** : export des données, sauvegardes restaurables, portabilité et limitation de la dépendance à un fournisseur.
9. **Traçabilité** : les corrections et décisions ajoutent un historique ; elles n'effacent pas la preuve initiale.
10. **Progression par versions** : une vision ambitieuse ne signifie pas qu'il faut tout développer avant le premier lancement.

11. **Gouvernance universelle des changements** : aucun module ou changement significatif ne contourne les portes de conception, développement, tests, validation et activation progressive définies dans le document de gouvernance universelle.

### 1.1 Cycle obligatoire de chaque module et changement significatif

La règle s'applique à tous les domaines, y compris le socle, les opérations, la flotte, les documents, les finances, les agents IA, les connexions externes, les abonnements, les secteurs futurs, l'administration et l'infrastructure. Le niveau de preuve est proportionné au risque, mais aucune étape obligatoire ne peut être déclarée accomplie sans preuve.

1. **Cadrage et conception** : objectif, périmètre, utilisateurs, données, dépendances, permissions, risques, coûts, critères d'acceptation et plan de retour arrière.
2. **Développement isolé** : changements versionnés dans une branche et un environnement adaptés; aucun changement direct non contrôlé en production.
3. **Tests** : tests unitaires, intégration, régression, sécurité, isolation multi-tenant, erreurs, limites et scénarios de reprise selon le risque. Un test écrit mais non exécuté ne compte pas comme réussi.
4. **Validation avant activation** : revue technique, sécurité, métier, confidentialité, conformité, coûts, documentation, sauvegarde/restauration et approbations requises.
5. **Activation progressive** : feature flag ou mécanisme équivalent, périmètre client limité, plafonds adaptés, surveillance renforcée, critères d'arrêt et extension seulement après résultats satisfaisants.

### 1.2 Conditions transversales de sécurité et de continuité

- Chaque module doit définir ses dépendances, ses droits minimaux, ses données manipulées, ses journaux d'audit et ses responsables.
- Chaque changement important doit être traçable, versionné et accompagné d'une procédure de retour arrière réaliste. Une action irréversible doit être compensée ou restaurée selon une procédure documentée.
- Un module doit pouvoir être suspendu ou désactivé de façon contrôlée sans arrêter inutilement les autres modules; les dépendances et effets de bord doivent être testés.
- Les sauvegardes couvrent séparément les bases de données et les objets Storage. Pour les changements sensibles de données ou de production, la porte G0 exige les quatre sauvegardes complètes et vérifiées des deux projets et de leurs deux Storage, avec restauration faisable documentée.
- Les opérations de production, migrations, écritures en base, activation de fournisseurs et déploiements restent interdites tant que les prérequis de sauvegarde applicables et les autorisations explicites ne sont pas réunis.
- Les fonctions financières, les actions déléguées des agents IA et les opérations à impact élevé exigent des contrôles renforcés, une confirmation humaine lorsque prévue et une piste d'audit.
- Toute activation doit définir des indicateurs, seuils d'alerte, procédure d'incident, responsable et conditions de suspension.

### 1.3 Portes de passage et preuves

| Porte | Preuves minimales | Décision |
|---|---|---|
| G1 — Conception | Spécification, risques, dépendances, permissions, critères d'acceptation | Autoriser ou refuser le développement |
| G2 — Développement | Code versionné, revue, documentation, changements isolés | Autoriser les tests |
| G3 — Tests | Résultats réellement exécutés, régressions et cas limites consignés | Autoriser la validation |
| G4 — Validation | Sécurité, métier, confidentialité, coûts, sauvegarde/restauration et retour arrière examinés | Autoriser une activation limitée |
| G5 — Activation | Feature flag, périmètre limité, surveillance et arrêt d'urgence prêts | Étendre, maintenir, suspendre ou revenir en arrière |

Aucune porte n'est franchie sur une simple déclaration. Le registre doit indiquer la preuve, la date, l'environnement, le responsable et les réserves. Cette gouvernance est une règle de pilotage documentée; elle ne signifie pas que les modules sont déjà développés, testés ou activés.


## 1.4 Fiche standard de validation des modules

Chaque module ou changement significatif doit être évalué avec la fiche standard : [Fiche standard de validation d'un module](gouvernance-fiche-validation-module.md). Elle consigne le cadrage, les permissions, le développement, les tests réellement exécutés, les validations, les conditions d'activation et les décisions. Les sections non applicables doivent être justifiées. Le modèle n'est pas une preuve d'exécution tant qu'il n'est pas rempli avec des éléments vérifiables.

## 2. Échelle officielle de maturité

Chaque fonctionnalité reçoit un statut vérifiable :

| Code | Statut | Signification |
|---|---|---|
| S0 | À cadrer | Besoin identifié, règles et périmètre à préciser. |
| S1 | Conçu | Parcours, données, risques et critères d'acceptation documentés. |
| S2 | Code écrit | Code présent dans une branche ; non réputé validé. |
| S3 | Vérifié statiquement | Relecture, types, dépendances et cas limites examinés. |
| S4 | Tests exécutés | Tests réellement lancés ; résultat et environnement consignés. |
| S5 | Intégré en test | Intégration réelle avec services et comptes de test. |
| S6 | Sécurité validée | Revue de sécurité et tests d'accès concluants. |
| S7 | Déployé | Déploiement autorisé et documenté dans l'environnement cible. |
| S8 | Validé en conditions réelles | Recette utilisateur, supervision et retour d'expérience documentés. |

**Règle :** ne jamais passer un statut sur la seule base d'une intention ou d'un fichier existant. Les tests actuellement écrits mais non exécutés restent S2 au maximum. Une intégration simulée n'est pas une intégration fournisseur réelle.

## 3. Inventaire des modules et fonctionnalités

Les priorités signifient : P0 = fondation ou blocage de sécurité ; P1 = cœur du premier produit commercial ; P2 = extension importante ; P3 = vision long terme. Les statuts initiaux sont prudents et doivent être réévalués après exécution des tests.

### A. Socle universel, comptes et espaces

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| CORE-001 | Authentification, inscription, connexion et déconnexion | P0 | S2 — interface et intégration préparées, recette complète requise |
| CORE-002 | Espaces personnels et espaces d'entreprise | P0 | S2 — socle préparé, tests complets requis |
| CORE-003 | Isolation stricte par workspace et politiques RLS | P0 | S2 — politiques présentes ; campagne complète à rejouer |
| CORE-004 | Membres, invitations, acceptation et révocation | P0 | S0 |
| CORE-005 | Rôles owner, admin, manager, operator, reader | P0 | S1/S2 — modèle documenté, couverture à vérifier |
| CORE-006 | Permissions granulaires et séparation des tâches | P0 | S1 |
| CORE-007 | Multi-établissements, équipes, départements et centres de coûts | P2 | S0 |
| CORE-008 | Profil entreprise, coordonnées, identifiants et paramètres régionaux | P1 | S0 |
| CORE-009 | Journal d'activité et historique des changements | P0 | S1/S2 — contrats d'audit présents, intégration à réaliser |
| CORE-010 | Export, portabilité, clôture et suppression contrôlée du compte | P1 | S0 |

### B. Opérations, transport et livraisons

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| OPS-001 | Registre des opérations et missions | P1 | S2 — application existante, recette requise |
| OPS-002 | Import Excel/CSV avec validation et aperçu | P1 | S2 — import présent, cas limites à tester |
| OPS-003 | Export des opérations et rapports | P1 | S0/S1 |
| OPS-004 | Détection même immatriculation + même date de chargement | P1 | S2 — règle pure écrite, tests non exécutés |
| OPS-005 | Signalement des délais de livraison suspects | P1 | S1 — règles métier à préciser et contextualiser |
| OPS-006 | Statuts chargée, en route, arrivée, livrée, bloquée, annulée | P1 | S0 |
| OPS-007 | Preuve de livraison, réserves, photos et signature | P1 | S0 |
| OPS-008 | Historique des événements et corrections | P1 | S1 |
| OPS-009 | Affectation client, transporteur, chauffeur et véhicule | P1 | S0 |
| OPS-010 | Gestion des retards, incidents, litiges et réclamations | P2 | S0 |
| OPS-011 | Planification des missions et répartition des charges | P2 | S0 |
| OPS-012 | Alertes et notifications paramétrables | P1 | S0 |

### C. Carte, itinéraires et suivi

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| MAP-001 | Carte des origines, destinations et étapes | P2 | S0 |
| MAP-002 | Calcul et comparaison d'itinéraires | P2 | S0 |
| MAP-003 | Estimation ETA et distance avec fraîcheur des données | P2 | S0 |
| MAP-004 | Trafic, incidents, fermetures et routes perturbées | P2 | S0 |
| MAP-005 | GPS chauffeur/véhicule avec consentement et permissions | P2 | S0 |
| MAP-006 | Historique de trajet et points de passage | P2 | S0 |
| MAP-007 | Alertes de retard et déviation | P2 | S0 |
| MAP-008 | Mode réseau faible / synchronisation différée | P2 | S0 |

### D. Flotte, conducteurs et maintenance

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| FLEET-001 | Fiches véhicules et immatriculations | P1 | S0 |
| FLEET-002 | Fiches chauffeurs et habilitations | P1 | S0 |
| FLEET-003 | Affectation véhicule/chauffeur/mission | P1 | S0 |
| FLEET-004 | Assurance, visite technique, permis et échéances | P1 | S2 — règles pures écrites, tests non exécutés |
| FLEET-005 | Disponibilité et immobilisation | P2 | S0 |
| FLEET-006 | Entretien préventif et réparations | P2 | S0 |
| FLEET-007 | Carburant, kilométrage et consommation | P2 | S0 |
| FLEET-008 | Coût total par véhicule et rentabilité | P2 | S0 |

### E. Documents intelligents et OCR

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| DOC-001 | Dépôt privé, liste et ouverture par lien temporaire | P1 | S2 — interface documentée ; tests navigateur requis |
| DOC-002 | Contrôle des formats, tailles, chemins et droits | P0 | S2 — règles prévues, recette complète requise |
| DOC-003 | Classification automatique ou confirmation du type | P1 | S1 |
| DOC-004 | OCR multi-pages et documents scannés | P1 | S1/S2 — adaptateur fournisseur neutre et fixtures, pas d'OCR réel |
| DOC-005 | Extraction structurée avec confiance et provenance | P1 | S2 — contrat d'extraction présent, intégration à vérifier |
| DOC-006 | Détection des champs absents, illisibles et ambigus | P1 | S1/S2 |
| DOC-007 | Détection des doublons exacts et probables | P1 | S1 |
| DOC-008 | Versionnage, empreinte et historique documentaire | P1 | S0 |
| DOC-009 | Revue humaine, correction et validation | P1 | S1 |
| DOC-010 | Comparaison croisée entre pièces liées | P1 | S2 — moteur initial existant ; limites à respecter |
| DOC-011 | Modèles personnalisés par entreprise | P2 | S0 |
| DOC-012 | Archivage, conservation, rétention et suppression | P1 | S0 |

Familles à prendre en charge progressivement :
- Commerce : facture commerciale, pro forma, bon de commande, packing list, certificat d'origine.
- Maritime : Bill of Lading / connaissement, Sea Waybill, booking confirmation, manifeste.
- Routier : lettre de voiture, CMR lorsque applicable, ordre de transport, bon de chargement/déchargement, bon et preuve de livraison.
- Douane/transit : déclarations, documents T1/TIR lorsque applicables, documents d'accompagnement, autorisations et certificats.
- Entrepôt : bons d'entrée/sortie, fiches de stock, inventaires, reçus.
- Finance logistique : factures de transport, manutention, magasinage, surestaries/demurrage, quittances et reçus.
- Flotte : carte grise, assurance, visite technique, permis et autorisations.
- Documents internes propres au client.

Règle de comparaison : ne comparer que les champs réellement présents et compatibles entre les types de documents. Une facture commerciale et une facture de transport n'ont pas nécessairement des montants comparables. « Aucun écart détecté » ne signifie jamais authenticité certifiée.

### F. Factures, dépenses et finance opérationnelle

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| FIN-001 | Registre des factures et fournisseurs | P1 | S0 |
| FIN-002 | Détection numéro de facture répété par fournisseur/espace | P1 | S2 — règle pure écrite, tests non exécutés |
| FIN-003 | Extraction des montants, taxes, devises et échéances | P1 | S1 |
| FIN-004 | Comparaison facture ↔ mission ↔ tarif convenu | P1 | S1 |
| FIN-005 | Gestion des dépenses et justificatifs | P1 | S0 |
| FIN-006 | Circuit de validation et séparation des tâches | P0 | S1 |
| FIN-007 | Préparation de paiement avec confirmation humaine | P2 | S0 |
| FIN-008 | Rapprochement et suivi des paiements | P2 | S0 |
| FIN-009 | Trésorerie, prévisions et tableaux de bord financiers | P2 | S0 |
| FIN-010 | Export comptable et intégration externe | P2 | S0 |

Le produit peut contrôler et préparer des données financières, mais ne doit pas se présenter comme expert-comptable ni effectuer un paiement sans autorisation explicite et contrôle serveur.

### G. Stocks, entrepôts et inventaires

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| INV-001 | Articles, unités, catégories et dépôts | P2 | S0 |
| INV-002 | Entrées, sorties, transferts et ajustements | P2 | S0 |
| INV-003 | Calcul du stock théorique | P2 | S2 — règle pure écrite, tests non exécutés |
| INV-004 | Écart avec inventaire physique | P2 | S2 — règle pure écrite, tests non exécutés |
| INV-005 | Lots, numéros de série et traçabilité | P2 | S0 |
| INV-006 | Dates de péremption et alertes | P2 | S0 |
| INV-007 | Mouvements avec pièces justificatives | P2 | S1 |
| INV-008 | Seuils minimum, réapprovisionnement et prévision | P3 | S0 |

### H. Contrôle et audit intelligent transversal

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| AUD-001 | Contrat de constat, validation et transitions de statut | P0 | S2 — code et tests écrits, tests non exécutés |
| AUD-002 | Consolidation, tri, métriques et déduplication | P1 | S2 — code et tests écrits, tests non exécutés |
| AUD-003 | Adaptateur constats documentaires | P1 | S2 — code et tests écrits, tests non exécutés |
| AUD-004 | Adaptateur constats des agents IA | P1 | S2 — code et tests écrits, tests non exécutés |
| AUD-005 | Historique des décisions et justifications | P0 | S1 |
| AUD-006 | Tableau de bord par domaine, gravité et statut | P1 | S0 |
| AUD-007 | Rapports d'audit exportables | P2 | S0 |
| AUD-008 | Alertes, affectation et délais de traitement | P2 | S0 |

Domaines : opérations, flotte, documents, factures, stocks, finance, accès, agents et conformité. Une alerte n'est pas une preuve de fraude. Les règles déterministes doivent être privilégiées pour les calculs vérifiables.

### I. Agents IA, connexions et tâches déléguées

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| AGT-001 | Catalogue d'agents et rôles spécialisés | P1 | S1 |
| AGT-002 | Contrat d'autorisation et vérification serveur | P0 | S2 — moteur existant, tests à exécuter |
| AGT-003 | Connexions client/entreprise aux services externes | P1 | S1 — architecture documentée, pas de connexion réelle |
| AGT-004 | OAuth Authorization Code + PKCE et validation state | P0 | S0 |
| AGT-005 | Coffre de secrets et rotation des jetons | P0 | S0 |
| AGT-006 | Scopes, ressources, quotas et durée de délégation | P0 | S1/S2 — modèle et politique partiellement codés |
| AGT-007 | Sessions d'exécution courtes, suspension et révocation | P0 | S1 |
| AGT-008 | Mode lecture seule | P1 | S1 |
| AGT-009 | Préparation d'action avec approbation | P1 | S1 |
| AGT-010 | Exécution automatique limitée et liste blanche d'actions | P2 | S1 |
| AGT-011 | File d'approbation et revalidation avant exécution | P0 | S0 |
| AGT-012 | Connecteur simulé sans effet externe | P1 | S0 |
| AGT-013 | Connecteurs réels, un par un, avec revue sécurité | P2 | S0 |
| AGT-014 | Journal des actions proposées, refusées et exécutées | P0 | S1/S2 — contrat d'audit existant |
| AGT-015 | Protection contre prompt injection, SSRF et abus d'outils | P0 | S1 |
| AGT-016 | Limites de coûts, de fréquence et d'utilisation IA | P1 | S0 |

Les mots de passe des clients ne sont jamais transmis aux modèles. Les actions financières, paiements, suppressions définitives, changements de droits, exports massifs et opérations irréversibles exigent une approbation humaine ou restent interdites à l'automatisation.

### J. CRM, ventes, achats et relation client

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| CRM-001 | Fiches clients, prospects et contacts | P2 | S0 |
| CRM-002 | Historique des échanges et dossiers | P2 | S0 |
| CRM-003 | Devis, offres et commandes clients | P2 | S0 |
| CRM-004 | Fournisseurs, demandes d'achat et commandes | P2 | S0 |
| CRM-005 | Contrats, tarifs et conditions commerciales | P2 | S0 |
| CRM-006 | Relances, tâches et rappels | P2 | S0 |

### K. Ressources humaines et organisation

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| HR-001 | Dossiers collaborateurs et équipes | P3 | S0 |
| HR-002 | Planning, présence et affectations | P3 | S0 |
| HR-003 | Compétences, habilitations et formations | P3 | S0 |
| HR-004 | Congés et demandes internes | P3 | S0 |
| HR-005 | Permissions et confidentialité des données RH | P0 lors du lancement RH | S0 |

### L. Tableaux de bord, rapports et pilotage

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| BI-001 | Tableau de bord opérations du jour | P1 | S0 |
| BI-002 | Synthèses hebdomadaires, mensuelles et annuelles | P1 | S0 |
| BI-003 | Filtres entreprise, période, véhicule, chauffeur, client, destination | P1 | S0 |
| BI-004 | Rapports d'anomalies et indicateurs d'audit | P1 | S0 |
| BI-005 | Coûts, dépenses et rentabilité | P2 | S0 |
| BI-006 | Export PDF, Excel et CSV | P1 | S0 |
| BI-007 | Envoi planifié de rapports et alertes | P2 | S0 |
| BI-008 | Indicateurs de qualité des données et de confiance IA | P1 | S0 |

### M. Abonnements, facturation SaaS et administration

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| SaaS-001 | Plans et droits d'accès par abonnement | P1 | S0 |
| SaaS-002 | Activation de modules et dépendances | P1 | S0 |
| SaaS-003 | Essai, renouvellement, suspension et résiliation | P1 | S0 |
| SaaS-004 | Paiements via prestataire compatible avec les marchés visés | P1 | S0 |
| SaaS-005 | Webhooks signés, idempotence et rapprochement | P0 | S0 |
| SaaS-006 | Factures d'abonnement, reçus et historique financier client | P1 | S0 |
| SaaS-007 | Gestion des quotas et consommation | P1 | S0 |
| SaaS-008 | Console support et administration plateforme | P2 | S0 |\n| SaaS-009 | Coffre client de reçus, factures, remboursements et exports historiques | P1 | S0 |

Aucun prix, engagement commercial, licence à vie ou prestataire de paiement n'est figé par ce registre. Les frais, taxes, disponibilité pays et coûts d'intégration devront être évalués avant décision.

### N. Internationalisation et règles sectorielles

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| GEO-001 | Français/anglais et couverture complète des interfaces | P1 | S2 — premier module de langue présent, couverture à vérifier |
| GEO-002 | Devises, précision décimale et taux datés | P1 | S1/S2 — normalisation partielle existante |
| GEO-003 | Formats régionaux de dates, heures et nombres | P1 | S2 — fonctions pures présentes, tests à exécuter |
| GEO-004 | Fuseaux horaires et horaires d'entreprise | P2 | S0 |
| GEO-005 | Pays, taxes et identifiants légaux | P2 | S0 |
| GEO-006 | Règles douanières et transit versionnées par pays/date | P2 | S0 — validation professionnelle obligatoire |
| GEO-007 | SYSCOHADA lorsque pertinent et validé | P2 | S0 |
| GEO-008 | Configuration des unités, langues et terminologies | P2 | S0 |

### O. Extensions sectorielles à long terme

| ID | Domaine | Fonctions futures | Priorité |
|---|---|---|---:|
| SEC-001 | Commerce/distribution | Ventes, achats, stocks, commandes, livraisons, retours | P3 |
| SEC-002 | Import-export | Dossiers d'expédition, transit, douane, Incoterms, pièces et frais | P2 |
| SEC-003 | Industrie/production | Ordres de fabrication, matières, lots, qualité, maintenance | P3 |
| SEC-004 | Santé/pharmacie | Lots, péremption, traçabilité, inventaires et contrôles réglementaires | P3 |
| SEC-005 | Bâtiment/services | Projets, chantiers, interventions, équipements et coûts | P3 |
| SEC-006 | Agriculture/agro-export | Récolte, lots, qualité, stockage, transport et export | P3 |

Chaque secteur doit être un module distinct, avec règles, permissions, tests et validations métier propres. Les données de santé ou autres données sensibles nécessitent une analyse juridique, de confidentialité et de sécurité spécifique avant tout développement ou lancement.

### P. Fiabilité, exploitation et gouvernance technique

| ID | Fonctionnalité / sous-module | Priorité | Statut initial |
|---|---|---:|---|
| OPSYS-001 | Sauvegardes cohérentes base + Storage | P0 | S0 — prérequis bloquant avant opérations sensibles |
| OPSYS-002 | Procédure de restauration testée | P0 | S0 |
| OPSYS-003 | Surveillance, métriques et alertes techniques | P0 | S0 |
| OPSYS-004 | Gestion centralisée des erreurs et corrélation | P1 | S0 |
| OPSYS-005 | Files de tâches, reprise et dead-letter queue | P1 | S0 |
| OPSYS-006 | Idempotence des traitements et webhooks | P0 | S1 |
| OPSYS-007 | Limitation de débit et anti-abus | P0 | S0 |
| OPSYS-008 | Gestion des secrets et rotation | P0 | S0 |
| OPSYS-009 | Tests de charge, disponibilité et montée en capacité | P1 | S0 |
| OPSYS-010 | Plan d'incident, continuité et reprise après sinistre | P0 | S0 |
| OPSYS-011 | Politique de conservation, suppression et export | P0 | S0 |
| OPSYS-012 | Revue des dépendances, licences et mises à jour | P1 | S0 |
| OPSYS-013 | Environnements développement, test, préproduction et production | P0 | S1 |
| OPSYS-014 | Déploiements contrôlés, retour arrière et approbations | P0 | S1 |
| OPSYS-015 | Documentation technique et procédure d'exploitation | P1 | S1 |
| OPSYS-016 | Centre nerveux de qualité et supervision globale | P0 | S1 — architecture documentaire créée; aucun service de supervision actif |

## 4. Dépendances structurantes

Ordre logique, à confirmer au fil de la conception :
1. Identité, workspace, rôles, permissions et isolation multi-entreprise.
2. Journal d'audit, conventions d'identifiants, validation des entrées et gestion des erreurs.
3. Modèle opérations, import/export, règles déterministes et tests.
4. Documents privés, provenance, extraction, revue humaine et comparaison.
5. Flotte et gestion des échéances.
6. Factures/dépenses et contrôles de cohérence.
7. Tableau de bord et rapports reposant sur des données validées.
8. Connexions et agents : d'abord moteur d'autorisation et connecteur simulé, ensuite approbations, coffre de secrets et fournisseurs réels.
9. Abonnements et paiements après définition du produit commercial et des obligations applicables.
10. Extensions sectorielles et pays supplémentaires après validation du premier marché.

Aucune interface ne doit contourner les contrôles serveur. Les modules doivent vérifier leurs dépendances avant activation. Une fonction désactivée ne doit pas laisser des accès ou traitements orphelins.

## 5. Registre des risques

| ID | Risque | Mesure obligatoire | Condition de validation |
|---|---|---|---|
| R-001 | Fuite de données entre entreprises | RLS, vérification serveur, tests multi-comptes et multi-workspaces | Tests négatifs et positifs documentés |
| R-002 | Perte ou corruption de données | Sauvegardes DB + Storage, restauration testée, procédure de retour arrière | Restauration vérifiée sur environnement isolé |
| R-003 | Secret ou jeton exposé | Coffre serveur, masquage, rotation, absence dans logs/prompts/Git | Revue des flux et recherche de secrets |
| R-004 | Agent exécutant une action non autorisée | Politique serveur à chaque action, scopes, approbation, révocation | Tests refus/expiration/révocation/rejeu |
| R-005 | Hallucination OCR/IA | Provenance, confiance, absence d'invention, validation humaine | Jeu de données anonymisé et mesure d'erreurs |
| R-006 | Faux positif présenté comme fraude | Vocabulaire prudent, explication et revue | Recette métier |
| R-007 | Règle douanière ou légale incorrecte | Règle versionnée, pays/date, revue par professionnel compétent | Validation documentée avant activation |
| R-008 | Dépendance à un fournisseur | Adaptateurs, export, formats ouverts, plan de sortie | Test de remplacement ou export |
| R-009 | Coûts IA/cartographie/OCR incontrôlés | Quotas, alertes, plafonds, confirmation des fournisseurs payants | Simulation de coûts et budget accepté |
| R-010 | Panne ou perte de connexion | Files, reprises, idempotence, mode dégradé | Tests de panne et de reprise |
| R-011 | Paiement ou modification sensible non souhaité | Confirmation humaine, séparation des tâches, limites | Tests de refus et double contrôle |
| R-012 | Données personnelles excessives | Minimisation, accès restreint, rétention et information client | Revue de confidentialité |
| R-013 | Déploiement prématuré | Environnements séparés, checklist, approbation explicite | Procès-verbal de recette et retour arrière |
| R-014 | Produit trop vaste avant validation commerciale | MVP étroit, pilotes, mesure d'usage et priorisation | Résultats de pilotes avant extension |

## 6. Portes de sécurité obligatoires

### Porte G0 — Sauvegardes avant changements sensibles
Avant toute migration, écriture ou modification de configuration en base, déploiement, fusion de PR ou opération pouvant affecter les données, exiger les quatre sauvegardes complètes :
1. Base de données du projet LogiControl AI.
2. Fichiers Supabase Storage du projet LogiControl AI.
3. Base de données du projet LogiControl-Test.
4. Fichiers Supabase Storage du projet LogiControl-Test.

Une exportation partielle CSV/JSON n'est pas une sauvegarde complète. Chaque sauvegarde doit avoir une date, un périmètre, une méthode, un résultat de vérification et une procédure de restauration. Le test de restauration se fait sur un environnement isolé.

**Tant que G0 n'est pas validée, seuls les travaux documentaires et les modifications GitHub sans effet sur les bases et le déploiement sont autorisés.** Ne jamais contourner les restrictions informatiques de l'entreprise ni demander des secrets dans le chat.

### Porte G1 — Revue de conception
Périmètre, utilisateurs, données, permissions, dépendances, risques, erreurs et critères d'acceptation documentés.

### Porte G2 — Revue de code
Code relu, types vérifiés, entrées validées, secrets absents, contrôles serveur présents, migrations examinées.

### Porte G3 — Tests automatisés
Tests lancés dans l'environnement prévu ; commandes, versions, résultats et limites consignés. Un test écrit mais non exécuté ne satisfait pas cette porte.

### Porte G4 — Intégration et sécurité
Tests avec comptes et espaces distincts, Storage, rôles, révocation, pannes, webhooks et connecteurs réels le cas échéant.

### Porte G5 — Recette métier
Données anonymisées, scénarios normaux et limites, validation des utilisateurs métier, faux positifs/négatifs, documentation des écarts.

### Porte G6 — Autorisation de lancement
Sauvegardes vérifiées, restauration testée, surveillance active, procédure d'incident, coûts connus, consentements et approbation explicite du propriétaire du projet.

## 7. Définition commune de « terminé »

Une fonctionnalité n'est considérée terminée que si les éléments applicables sont fournis :
- identifiant du besoin et description du comportement ;
- règles métier et cas limites ;
- parcours utilisateur et permissions ;
- schéma et migration relus, si des données persistantes sont nécessaires ;
- validation des entrées et gestion des erreurs ;
- tests unitaires, d'intégration, de sécurité et de non-régression ;
- résultats des tests réellement exécutés ;
- documentation et consignes de support ;
- contrôle des coûts et dépendances externes ;
- preuve de déploiement autorisé et recette réelle, si la fonctionnalité est mise en production.

## 8. Feuille de route par jalons

### Jalon 0 — Inventaire et fondations
- Consolider le registre, l'architecture et les décisions.
- Vérifier l'état réel du dépôt, des branches, des PR et des environnements.
- Établir la procédure des quatre sauvegardes et de restauration.
- Identifier les tests existants qui n'ont pas encore été exécutés.

### Jalon 1 — Premier produit logistique fiable
- Authentification, espaces et rôles.
- Opérations et import/export.
- Contrôle doublons camion/date et alertes de cohérence.
- Documents privés et revue humaine.
- Contrôle des factures et flotte.
- Audit et tableau de bord initial.
- Recette complète sur environnement de test.

### Jalon 2 — Intelligence documentaire
- Choix raisonné du fournisseur OCR.
- Classification, extraction avec preuves et confiance.
- Comparaisons croisées par type de document.
- Jeux d'essai anonymisés et évaluation de qualité.
- Contrôle des coûts et alternatives fournisseur.

### Jalon 3 — Agents IA délégués
- Moteur d'autorisation, sessions courtes et révocation.
- Connecteur simulé et scénarios d'approbation.
- OAuth/PKCE et coffre de secrets.
- Premier connecteur réel choisi selon le besoin client.
- Actions limitées, journalisées et vérifiées.

### Jalon 4 — Pilotage et commercialisation
- Rapports, tableaux de bord, alertes et onboarding.
- Plans et modules activables.
- Paiement local/international après étude des prestataires.
- Pilotes avec entreprises volontaires, données maîtrisées et support.

### Jalon 5 — Extension régionale et sectorielle
- Multi-pays, langues, devises, fiscalité et règles validées.
- Import-export approfondi, distribution, industrie et autres secteurs.
- Capacité, résilience, conformité et support renforcés.

## 9. Périmètre du premier MVP recommandé

Ne pas attendre que tous les modules universels soient construits pour tester la valeur commerciale. Le premier MVP doit résoudre un problème précis pour des entreprises de transport/logistique :
- importer et suivre les opérations ;
- repérer les doublons d'immatriculation à date identique ;
- signaler les délais incohérents sans bloquer automatiquement ;
- centraliser les pièces d'une opération ;
- contrôler quelques champs de factures et documents avec preuves ;
- suivre les échéances flotte ;
- afficher les anomalies et rapports simples ;
- isoler correctement les données de chaque entreprise.

Les agents IA capables d'effectuer des tâches externes, les paiements automatiques, les fonctions comptables avancées et les extensions sectorielles restent hors du premier MVP tant que leurs contrôles et validations ne sont pas terminés.

## 10. État connu du dépôt à la création de ce registre

Éléments repérés dans la branche de référence :
- démonstrateur web et import Excel/CSV ;
- socle Supabase multi-workspace préparé ;
- dépôt documentaire privé décrit dans la documentation ;
- moteur de comparaison documentaire existant, avec limites documentées ;
- contrats et règles TypeScript pour extraction, normalisation et adaptateurs ;
- règles pures pour opérations, factures, flotte et inventaire ;
- contrat d'audit transversal, moteur de consolidation et adaptateurs ;
- architecture d'autorisation et d'audit des agents IA ;
- documentation des sessions de connexion et agents délégués.

**Limites connues :**
- plusieurs fichiers de tests sont écrits mais n'ont pas encore été exécutés ;
- les adaptateurs OCR sont neutres/fictifs pour les tests, pas un service OCR réel ;
- le dépôt d'un document ne signifie pas que son OCR ou son analyse IA est actif ;
- le moteur de comparaison ne doit pas être présenté comme vérifiant automatiquement tous les contenus de fichiers ;
- les agents ne disposent pas encore d'une connexion client externe réelle et opérationnelle sur la seule base de la documentation ;
- les tableaux de bord, rapports, paiements, invitations et plusieurs modules métier restent à construire et tester.

Ce relevé est un instantané de la documentation et des fichiers connus ; il doit être réconcilié avec le dépôt et les environnements avant chaque jalon. Il ne constitue pas une certification de sécurité ni une preuve de tests réussis.

## 11. Gouvernance du registre

- Chaque fonctionnalité conserve un identifiant stable ; ne pas réutiliser un ID supprimé.
- Toute nouvelle demande est ajoutée ici avant d'être considérée comme oubliée ou engagée.
- Les changements de périmètre, de priorité ou de statut doivent inclure une raison et une preuve.
- Les décisions irréversibles, coûts récurrents, choix fournisseurs et traitements de données sensibles sont soumis à validation explicite.
- Les modules sont développés séparément lorsque cela réduit les risques et permet une livraison indépendante.
- À chaque session de travail : indiquer les fichiers touchés, commits, tests réellement exécutés, limites connues et prochaine étape.
- Ce registre est vivant : il sera complété, corrigé et versionné au fil des apprentissages, retours clients et revues techniques.

---
**Règle finale : construire un produit digne de confiance vaut mieux que livrer rapidement un produit qui met les données, l'argent ou les clients en danger.**

## 11.1 Centre nerveux de qualité et de supervision

- [Architecture du Centre nerveux de qualité et de supervision](architecture-centre-nerveux-qualite-supervision.md) — poste de pilotage transversal couvrant santé des modules, bugs/incidents, qualité métier, sécurité, agents IA, paiements, coûts, sauvegardes/restauration, alertes, modes dégradés, indicateurs et preuves.
- Statut : **S1 — conception documentaire**. Aucun tableau de bord, service de monitoring, alerte, notification, table ou automatisation n'est encore implémenté.
- L'IA peut observer, résumer, diagnostiquer et préparer des propositions selon ses permissions; elle ne s'auto-approuve pas et ne modifie pas librement la production.
- Les états « inconnu » et « données anciennes » doivent rester visibles; une absence de signal ne prouve jamais que le système est sain.
- Ce centre doit respecter l'isolation multi-tenant, la minimisation des données, l'audit, les droits restreints et la gouvernance universelle.
- La porte G0 et les quatre sauvegardes complètes restent bloquantes pour les opérations sensibles.

## 12. Spécifications détaillées associées

Les fonctionnalités du domaine AGT (agents IA, connexions et tâches déléguées) sont précisées dans le document complémentaire :

- [Spécification fonctionnelle — Centre de connexions et agents IA](./specification-centre-connexions-agents-ia.md) : parcours de connexion, consentement, niveaux d'autonomie, classification des actions, approbations, sessions, OAuth, secrets, défense contre les contenus malveillants, supervision, audit, reprise, confidentialité, coûts, tests et livraison progressive.

Ce document est au statut **S1 — conception détaillée**. Il ne prouve pas l'existence d'un connecteur réel ni d'une connexion opérationnelle. Les portes G0 et les limites de sécurité du présent registre restent prioritaires.

- [Matrice universelle des permissions — agents IA et connecteurs](./matrice-universelle-permissions-agents-ia.md) : dimensions de permission, catalogue de scopes, profils d'agents, niveaux d'autonomie, risques, rôles humains, quotas, décisions de politique, révocation, écarts du code actuel et plan de réalisation.

La matrice est au statut **S1 — conception détaillée**. Le moteur de permissions actuel ne couvre qu'une partie de cette cible ; les écarts sont explicitement documentés. Aucun test supplémentaire n'a été exécuté par cette mise à jour documentaire.







### Quotas, crédits et rechargement payant à la demande
- [Spécification des quotas, crédits et rechargements payants](specification-quotas-credits-et-rechargement-paiement.md) — compteurs par ressource, alertes, packs ponctuels, paiements vérifiés, grand livre idempotent, réservation atomique, remboursements, sécurité, rôles, coûts et tests. Conception uniquement ; aucun paiement réel ou crédit n'est activé.

### Mémoire et partage sécurisé des connaissances entre agents IA
- [Architecture de la mémoire et du partage sécurisé](architecture-memoire-partage-connaissances-agents-ia.md) — catégories de mémoire, provenance, statuts, accès, partage inter-agents, recherche, contradictions, rétention, suppression, audit, tests et déploiement progressif. Spécification documentaire uniquement ; aucune mémoire persistante ou table dédiée n'est activée.

### Moteur central d’orchestration des agents IA
- [Architecture du moteur central d’orchestration](architecture-moteur-orchestration-agents-ia.md) — planification multi-agents, permissions, approbations, concurrence, validation, audit, sécurité et feuille de route. Spécification documentaire uniquement ; aucune exécution réelle activée.

### Centre de supervision global et prestataires de paiement
- [Architecture du centre de supervision global et des paiements](architecture-centre-supervision-global-et-paiements.md) — supervision des entreprises, agents IA, connexions, services, incidents, abonnements, quotas, crédits, transactions, prestataires multiples, webhooks, remboursements, litiges, rapprochement et gouvernance financière.
- Statut : **S1 — conception détaillée**. Les prestataires CinetPay, PayDunya, FedaPay et Stripe sont uniquement des pistes d'étude, sans sélection ni compatibilité confirmée. Aucun compte marchand, paiement, webhook, adaptateur ou écran n'est activé.
- La sélection devra vérifier l'éligibilité réelle du marchand ivoirien, les pays et devises acceptés, les moyens de paiement, les frais, les règlements, les remboursements, les contrats et les obligations applicables.
- La porte G0 (quatre sauvegardes complètes et restauration vérifiée) reste obligatoire avant toute migration, écriture en base, activation ou déploiement sensible.

#### Complément — paiements en Côte d'Ivoire et justificatifs clients
- Moyens de paiement cibles : Orange Money, MTN MoMo, Moov Money, Wave, Djamo, Visa, Mastercard, virement bancaire et QR de paiement interopérable lorsque disponible et validé.
- Le catalogue affiché au client dépend des moyens effectivement activés pour son pays, sa devise, son montant et le compte marchand.
- Chaque paiement confirmé côté serveur doit générer un reçu PDF unique, consultable dans l'espace client et envoyable par e-mail. Un reçu de paiement ne remplace pas automatiquement une facture fiscale/commerciale.
- Remboursement total/partiel : conserver le reçu initial et produire un justificatif/avoir lié selon les obligations applicables.
- Statut : conception uniquement ; aucun moyen de paiement ni générateur de reçu n'est intégré ou activé. Voir les sections 5.2.1 et 5.2.2 de l'architecture détaillée.

#### Complément — historique financier et coffre documentaire client
- Chaque client dispose d'un historique paginé de ses paiements, reçus, factures disponibles et remboursements, consultable plusieurs mois après la transaction selon la politique de conservation applicable.
- Recherche et filtres par période, statut, méthode, service/abonnement et référence ; détail de transaction et téléchargement PDF.
- Export de relevé sur période avec minimisation des données et les mêmes contrôles d'accès que l'espace client.
- Les reçus, factures et justificatifs de remboursement restent des documents distincts, liés entre eux et à la transaction d'origine ; aucune modification silencieuse d'une pièce émise.
- Isolation stricte par tenant, autorisation serveur à chaque accès, liens temporaires, journalisation des consultations/téléchargements/exports et politique de conservation validée par pays.
- Statut : conception uniquement ; aucun écran, coffre documentaire financier, table ou export n'est implémenté. Voir la section 5.2.3 de l'architecture détaillée.


## 11.2 Centre d'intelligence stratégique et d'études de marché

- [Architecture du Centre d'intelligence stratégique et d'études de marché](architecture-centre-intelligence-strategique-et-etudes-marche.md) — analyse des données internes, études de marché, concurrence, prix, intelligence commerciale, logistique, scénarios, prévisions évaluées, rapports sourcés et gouvernance des preuves.
- Capacités prévues : qualité et analyse des données de l'entreprise ; tendances et comparaisons ; recherche de sources publiques ou licenciées ; estimation de marché avec méthode explicite ; comparatifs de fournisseurs/concurrents ; analyse des coûts et ventes ; scénarios d'expansion ; prévisions avec incertitude et mesure d'erreur.
- Règle centrale : distinguer faits vérifiés, estimations, hypothèses, contradictions et éléments non vérifiables. Chaque chiffre doit être traçable à une donnée, un calcul ou une source datée. Aucun chiffre de marché, prix ou citation ne peut être inventé.
- Agents spécialisés envisagés : analyste de données, chercheur marché, analyste concurrentiel, analyste commercial, analyste logistique, analyste financier de gestion, vérificateur de preuves et rédacteur de rapports.
- Confidentialité : isolation stricte par tenant, droits au niveau des ressources et champs, minimisation, provenance, respect des licences et approbation humaine avant action externe.
- Statut : **S1 — conception documentaire**. Aucun connecteur externe, moteur de recherche, prévision, rapport automatisé ou tableau de bord décisionnel n'est activé. Aucun fournisseur de données ou modèle n'est sélectionné.
- Première étape recommandée : analyses fiables des données logistiques internes ; ensuite pilote d'étude de marché externe sur un produit et un pays précisément définis.
- Les portes G0, G1–G6 et la gouvernance universelle restent applicables. Aucun changement de base, déploiement ou activation n'est autorisé par cette documentation.


## 11.3 Laboratoire de simulation et d'aide à la décision

- [Architecture du Laboratoire de simulation et d'aide à la décision](architecture-laboratoire-simulation-aide-decision.md) — comparaison de scénarios, budgets, coûts, marges, investissement opérationnel, expansion, tarification, logistique, sensibilité, incertitudes et validation humaine.
- Le laboratoire complète le Centre d'intelligence stratégique : l'analyse explique les données et le marché ; la simulation teste les conséquences possibles d'hypothèses et de décisions.
- Cas d'usage : achat/location d'un véhicule, ouverture d'agence, variation de tarifs, changement de transporteur, hausse de carburant, lancement produit, expansion pays, seuil de rentabilité et prévisions budgétaires.
- Règles : données réelles séparées des hypothèses, calculs reproductibles, versions historisées, limites visibles et aucune action réelle déclenchée automatiquement par une simulation.
- Agents envisagés : analyste de décision, analyste financier de gestion, simulateur logistique, analyste marché, analyste de risques, vérificateur de calculs et rédacteur de décision.
- Statut : **S1 — conception documentaire uniquement**. Aucun moteur de simulation, écran, table, agent ou calcul automatique n'est activé.
- Premier pilote recommandé : simulation des coûts et de la rentabilité d'une opération de transport avec données internes vérifiées.
- La gouvernance universelle, les permissions par tenant et la porte G0 restent obligatoires. Aucune migration, écriture en base, activation ou mise en production n'est autorisée par cette documentation.


## 11.4 Centre de gestion des risques et d'anticipation

- [Architecture du Centre de gestion des risques et d'anticipation](architecture-centre-gestion-risques-anticipation.md) — détection et suivi des risques opérationnels, logistiques, financiers, carburant, stocks, fournisseurs, commerciaux, conformité, sécurité et continuité.
- Sources prévues : données internes autorisées et sources externes publiques/licenciées, toujours accompagnées de leur provenance, date, zone, fraîcheur et niveau de confiance.
- Capacités : qualifier les signaux, évaluer probabilité/impact/exposition/imminence, produire des alertes proportionnées, affecter un responsable, suivre la vérification et conserver les décisions.
- Exemple prioritaire : détecter une hausse confirmée du carburant, identifier les opérations concernées, simuler l'impact sur les coûts et marges, puis proposer des pistes de réflexion. Aucun tarif, contrat, paiement ou opération n'est modifié automatiquement.
- Les alertes distinguent faits, hypothèses et estimations ; une anomalie n'est pas une preuve de fraude. Les agents IA restent soumis aux permissions, à l'isolation multi-tenant, à l'audit et à l'approbation humaine pour les actions à impact élevé.
- Statut : **S1 — conception documentaire uniquement**. Aucun moteur de risque, source connectée, collecte automatique, notification, table ou écran n'est activé.
- Les portes G0 et G1–G6 restent obligatoires ; aucun changement de base ou déploiement n'est autorisé par cette documentation.

## 11.5 Centre d'actualités et de veille économique

- [Architecture du Centre d'actualités et de veille économique](architecture-centre-actualites-veille-economique.md) — fil d'actualités dans l'application, veille par pays et secteur, sources datées, filtres, favoris et alertes personnalisées.
- Rubriques prévues : carburants et énergie, transport/logistique, douanes et commerce international, économie/finance, matières premières, entreprises/marchés, météo/risques naturels, emploi et réglementation.
- Sous-module carburant : prix par pays/zone/type de carburant/unité/devise, date d'effet, prix précédent si vérifié, source et fraîcheur. Séparation stricte entre prix officiels, observations non officielles et prévisions.
- L'utilisateur pourra ouvrir une actualité et demander une analyse de son impact sur ses opérations, ses dépenses et ses marges. L'analyse réutilise les données autorisées et indique les données manquantes ; elle ne fabrique aucun chiffre.
- Les actualités publiques peuvent être communes, mais les annotations, favoris et analyses d'entreprise restent privées. Respect des droits d'auteur, licences, conditions d'accès et paywalls ; priorité aux liens et résumés originaux.
- Première veille pilote recommandée : Côte d'Ivoire — carburants, douanes et transport — avec validation manuelle de la fiabilité et de la fraîcheur des sources.
- Statut : **S1 — conception documentaire uniquement**. Aucun fil d'actualités, prix carburant en temps réel, fournisseur, connecteur, notification, page ou agent de veille n'est activé.
- Les portes G0 et G1–G6 restent obligatoires ; aucune activation de fournisseur, écriture en base ou mise en production n'est autorisée par cette documentation.

## 11.6 Centre international des opportunités commerciales

- [Architecture du Centre international des opportunités commerciales](architecture-centre-opportunites-commerciales-internationales.md) — veille des marchés, recherche d'acheteurs et partenaires potentiels, suivi des appels d'offres et analyse d'accès aux marchés.
- Analyse par pays, produit et secteur : demande documentée, concurrence, réglementation, droits et taxes, certifications, saisonnalité, devises, routes, coûts et risques.
- Les acheteurs sont qualifiés selon les preuves disponibles : piste à examiner, entreprise identifiée, identité vérifiée, contact professionnel publié ou demande confirmée. Aucun contact, volume, prix ou intérêt d'achat ne peut être inventé.
- Chaque opportunité conserve sa source, URL, date de collecte/publication/vérification, statut, confiance, limites, échéances et historique.
- Les scores séparent attractivité commerciale, faisabilité, risque, fiabilité des preuves et urgence. Les codes SH/HS proposés restent à confirmer par une source douanière compétente.
- Intégrations prévues avec actualités/veille économique, risques, simulations financières, documents, CRM, achats et supervision.
- Les agents peuvent rechercher, vérifier, qualifier et préparer des brouillons. Envoi, engagement contractuel, soumission d'offre, commande et paiement restent soumis aux permissions explicites et approbations humaines.
- Pilote envisagé depuis la Côte d'Ivoire sur un périmètre limité de produits agricoles/agroalimentaires ; choix du produit, pays cible et sources à valider avant toute collecte réelle.
- Statut : **S1 — conception documentaire uniquement**. Aucun fournisseur de données, connecteur, base de prospects, flux d'appels d'offres, agent, alerte ou interface n'est actif.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.7 Centre d'intelligence financière et de simulation commerciale

- [Architecture du Centre d'intelligence financière et de simulation commerciale](architecture-centre-intelligence-financiere-simulation-commerciale.md) — simulation des coûts complets, prix de revient, marges, trésorerie et scénarios de rentabilité pour import/export, transport, approvisionnement et distribution.
- Postes de coûts prévus : achat/production, transport intérieur et international, fret, assurance, manutention, douane, taxes, transit, stockage, livraison, financement, change, frais bancaires et retards documentés.
- Chaque donnée conserve devise, unité, pays, date, source, statut de vérification et distinction entre donnée réelle, offre, estimation et hypothèse.
- Les calculs séparent coût total, coût unitaire, chiffre d'affaires, marge brute, taux de marge, taux de marque, taxes et besoin de trésorerie ; formules et postes inclus/exclus restent visibles.
- Les simulations comparent fournisseurs, routes, Incoterms, prix, carburant, change, quantités et délais. Les analyses de sensibilité exposent les hypothèses qui influencent le résultat.
- Les taux de change, droits et taxes doivent être sourcés et datés. Les codes SH/HS, traitements fiscaux et bases douanières nécessitent validation compétente ; aucune valeur générique ne doit être appliquée sans preuve.
- Intégrations prévues avec opportunités commerciales, actualités/veille, risques, documents, achats, flotte, facturation, paiements et supervision.
- Les agents peuvent préparer et vérifier des simulations et rapports. Aucun paiement, ordre bancaire, engagement contractuel ou changement de prix n'est exécuté par une simulation.
- Statut : **S1 — conception documentaire uniquement**. Aucun moteur de calcul, connecteur bancaire, source de taux, tarif douanier, tableau de bord ou agent n'est actif.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.8 Centre de gestion des fournisseurs, achats et négociations internationales

- [Architecture du Centre fournisseurs, achats et négociations internationales](architecture-centre-fournisseurs-achats-negociations-internationales.md) — cycle complet d'approvisionnement, des besoins à l'évaluation des fournisseurs.
- Référentiel fournisseurs avec identité déclarée/vérifiée, pays, activité, produits, contacts professionnels sourcés, certifications, historique, statut et responsable.
- Vérification proportionnée au risque : existence juridique, interlocuteurs, certifications, références, conformité et signaux d'alerte. Une alerte n'est pas une preuve de fraude.
- Gestion des demandes d'achat, consultations/RFQ, offres, clarifications, négociations, versions et historique des conditions.
- Comparaison multicritère des offres : coût total rendu, devise, frais, Incoterm, qualité, délais, garanties, paiement, risques et fiabilité des preuves. Le prix le plus bas n'est pas automatiquement le meilleur choix.
- Circuit d'approbation configurable, séparation des tâches, préparation des commandes, confirmation fournisseur, suivi, réception, non-conformités et rapprochement commande/réception/facture.
- Protection contre fraude fournisseur : changement de coordonnées bancaires soumis à vérification indépendante et approbation distincte ; aucune facture extraite par IA ne déclenche automatiquement un paiement.
- Agents IA préparent recherches, consultations, comparaisons, brouillons et analyses ; aucun engagement, envoi, commande ou paiement sans autorisation et approbation applicables.
- Intégrations prévues avec opportunités commerciales, simulations financières, documents, actualités/veille, risques, stocks, logistique, CRM, paiements et supervision.
- Statut : **S1 — conception documentaire uniquement**. Aucun référentiel fournisseur, connecteur, RFQ, commande, agent ou tableau de bord n'est actif.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.9 Centre de gestion des contrats, accords commerciaux et signatures

- [Architecture du Centre de gestion des contrats, accords commerciaux et signatures](architecture-centre-contrats-accords-signatures.md) — registre des contrats, versions, négociations, validations internes, signatures, preuves, obligations, échéances, renouvellements, avenants et litiges.
- Types prévus : contrats clients, fournisseurs, transport, sous-traitance, achats, distribution, partenariats, confidentialité, location, maintenance, assurance et accords-cadres.
- Le cycle de vie distingue brouillon, négociation, validation, envoi, signature partielle, signature complète, actif, suspendu, expiré, résilié et archivé. Une version signée reste immuable et liée à sa preuve.
- Les agents IA peuvent analyser les clauses, comparer les versions, extraire les obligations et préparer des brouillons. Aucun envoi, engagement, signature, renouvellement ou résiliation sans permissions et validations explicites.
- La validité des signatures électroniques, les règles de conservation et les obligations juridiques doivent être évaluées selon le pays, le type d'acte et le prestataire. Aucun fournisseur de signature n'est sélectionné ou activé.
- Intégrations prévues avec CRM, fournisseurs/achats, opportunités commerciales, logistique, finance, documents, agents IA et supervision.
- Statut : **S1 — conception documentaire uniquement**. Aucun registre, modèle, workflow, connecteur, agent, notification, table ou interface n'est actif. Aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.10 Centre de voyages, déplacements et services aux voyageurs

- [Architecture du Centre de voyages, déplacements et services aux voyageurs](architecture-centre-voyages-deplacements-services.md) — organisation des déplacements professionnels, demandes et approbations, itinéraires, transports, hébergements, services de proximité, budgets, réservations, assistance et notes de frais.
- Espace de recherche de services : restaurants, pharmacies, hôpitaux/cliniques, urgences, hôtels, transports, taxis, garages, stations-service, banques, assurances, espaces de réunion, télécommunications, ambassades/consulats et autres catégories activables par pays.
- Recherche par destination, hôtel, lieu de réunion ou itinéraire ; fiches avec adresse, coordonnées, contacts, horaires, services, source et date de vérification. Les informations incertaines ou anciennes restent clairement signalées.
- Parcours voyage : demande, motif, voyageurs, dates, destination, budget, approbations, devis, réservations, confirmations, changements, dépenses, justificatifs, incidents et rapport de mission.
- Les agents IA peuvent rechercher et comparer des options, préparer des itinéraires et demandes de réservation. Aucun achat, paiement, réservation, annulation avec frais ou partage de localisation sans autorisation explicite et contrôle applicable.
- Confidentialité renforcée pour itinéraires, géolocalisation, préférences et éventuelles informations de santé/accessibilité. Le module ne fournit ni diagnostic médical ni garantie de disponibilité d'une pharmacie, d'un médicament ou d'un établissement de soins.
- Intégrations prévues avec RH, agenda/CRM, achats, finance/paiements, documents, cartographie, annuaires, fournisseurs de réservation et supervision.
- Première piste de pilote : organisation de déplacements professionnels en Côte d'Ivoire, puis extension internationale après validation des sources et fournisseurs.
- Statut : **S1 — conception documentaire uniquement**. Aucun annuaire, carte, moteur de réservation, paiement, notification, agent ou interface n'est actif. Aucun fournisseur n'est sélectionné et aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.11 Centre de gestion des ressources humaines et des missions du personnel

- [Architecture du Centre RH et des missions du personnel](architecture-centre-ressources-humaines-missions-personnel.md) — référentiel collaborateurs, organisation, contrats RH, temps, absences, missions, affectations, compétences, habilitations, formations, recrutement, développement et intégrations paie/SIRH contrôlées.
- Gestion des dossiers professionnels, documents, organigrammes, équipes, postes, historiques et échéances avec accès selon le rôle et le périmètre.
- Workflows configurables pour recrutement, intégration, congés, absences, missions, déplacements, frais, formations, habilitations et départs ; séparation des tâches et journalisation des validations.
- Liaison avec le Centre voyages pour préparer les déplacements du personnel, itinéraires, réservations, budgets, justificatifs et rapports de mission.
- Gestion des compétences et habilitations documentées ; alertes sur les écarts avant affectation, sans certification automatique par IA.
- Assistants IA pour dossiers, planning, missions, compétences, formation, veille et reporting. Aucun recrutement, licenciement, sanction, changement de rémunération, paiement ou décision de carrière n'est automatisé.
- Protection renforcée des données personnelles et sensibles : minimisation, cloisonnement multi-entreprise, RLS, rôles, audit, conservation, exports contrôlés et revue juridique pays par pays.
- Les intégrations paie/SIRH sont préparatoires et soumises à validation professionnelle, rapprochement et approbation ; aucun salaire ni changement bancaire n'est exécuté automatiquement.
- Statut : **S1 — conception documentaire uniquement**. Aucun dossier RH, table, migration, connecteur, agent, workflow, automatisation ou interface n'est actif. Aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.12 Centre de gestion des stocks, entrepôts et approvisionnements

- [Architecture du Centre stocks, entrepôts et approvisionnements](architecture-centre-stocks-entrepots-approvisionnements.md) — référentiel articles, unités, entrepôts, emplacements, lots/séries, réceptions, sorties, transferts, réservations, inventaires, réapprovisionnement et valorisation.
- Traçabilité des mouvements avec origine, destination, quantité, unité, lot/série, date, auteur, motif, document source et validation ; corrections par événements traçables, sans effacer l'historique.
- Gestion multi-site et multi-entrepôt, zones, capacités, quarantaine, contrôle qualité, réceptions partielles, retours, non-conformités et rapprochement commande/réception/facture.
- Gestion des stocks physiques, disponibles, réservés, bloqués, en transit et attendus ; prévention des doubles allocations, mouvements dupliqués et ajustements non autorisés.
- Inventaires complets/tournants, écarts, double comptage, approbations, seuils de sécurité, alertes de rupture, surstock, rotation lente et péremption.
- Réapprovisionnement suggéré à partir de seuils, consommation, délais, commandes ouvertes et saisonnalité ; aucune commande ou dépense engagée sans autorisation explicite.
- Valorisation selon méthode approuvée, coûts d'approche, devises et dates ; rapprochement avec achats et finance, sans présumer d'une méthode comptable universelle.
- Extensions sectorielles prévues pour transport/flotte, commerce/distribution, pharmacie/santé et industrie/production, avec règles de lots, FEFO, qualité et conformité validées par secteur et pays.
- Agents IA pour réception documentaire, inventaire, prévision, réapprovisionnement, qualité, péremption et reporting ; aucun ajustement, déblocage, destruction, commande ou paiement sans permission et approbation.
- Statut : **S1 — conception documentaire uniquement**. Aucun stock réel, article, emplacement, mouvement, table, migration, connecteur, agent, automatisation ou interface n'est actif. Aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.

## 11.13 Centre de gestion de la production, fabrication et contrôle qualité

- [Architecture du Centre production, fabrication et contrôle qualité](architecture-centre-production-fabrication-controle-qualite.md) — référentiels produits, nomenclatures/recettes versionnées, gammes, planification, ordres de fabrication, exécution, contrôles qualité, généalogie et coûts.
- Gestion des ordres de fabrication, capacités, postes, lignes, équipes, matières, composants, emballages, encours, produits finis, rebuts et reprises ; distinction entre planifié, réservé, consommé, produit et confirmé.
- Liaison avec le Centre stocks pour les réservations, prélèvements, retours et mouvements confirmés ; traçabilité des lots entrants vers les lots fabriqués et sortants.
- Contrôle qualité par plans, critères, tolérances, mesures, échantillons, preuves, non-conformités, actions correctives, quarantaine et libération par rôle habilité.
- Généalogie ascendante/descendante des lots, gestion des réclamations et préparation de dossiers de retrait/rappel sous validation humaine.
- Maintenance des équipements, disponibilité des lignes, étalonnage des instruments et affectation de personnel habilité via le Centre RH.
- Extensions sectorielles prévues : agroalimentaire/transformation agricole, industrie/assemblage et ateliers de fabrication, avec règles sanitaires, qualité et sécurité validées localement.
- Agents IA pour planification, besoins matières, suivi OF, tendances qualité, traçabilité, maintenance, coûts et reporting ; aucun lancement machine, changement de recette, libération de lot, dérogation critique, commande ou rappel sans autorisation.
- Statut : **S1 — conception documentaire uniquement**. Aucun OF, recette, capteur, machine, table, migration, connecteur, agent, automatisation ou interface n'est actif. Aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; aucune écriture en base, migration ou mise en production n'est autorisée par cette documentation.


## 11.14 Centre commercial : ventes, clients, commandes et distribution

- [Architecture du Centre commercial — ventes, clients, commandes et distribution](architecture-centre-commercial-ventes-clients-commandes-distribution.md) — cycle commercial B2B/B2C, CRM, prospection, catalogue, tarifs, devis, commandes, distribution, facturation, encaissements, retours, SAV et pilotage.
- Référentiel clients et contacts, segmentation, consentements, prévention des doublons, historique des interactions et gestion des opportunités commerciales.
- Catalogue produits/services lié aux stocks et à la production ; prix par pays, canal, client, segment, période et devise ; remises et promotions soumises à des règles d'approbation.
- Devis versionnés, commandes B2B/B2C, contrôles de disponibilité/capacité, réservations, reliquats, livraisons partielles et statuts traçables.
- Préparation, emballage, expédition, transport, suivi, preuve de livraison et retours intégrés au Centre logistique et au Centre stocks.
- Factures, avoirs, paiements partiels, rapprochements et reçus de confirmation après vérification réelle du prestataire ; connecteurs locaux à vérifier et contracter avant activation. Aucun prestataire de paiement n'est réputé activé.
- Service après-vente, garanties, réclamations, retours et contrôle avant remise en stock ; lien avec la traçabilité des lots et la qualité.
- Tableaux de bord distinguant strictement ventes commandées, facturées, encaissées et soldes dus ; analyses par client, produit, commercial, canal, zone et période.
- Agents IA CRM, vente, commande, distribution, SAV, recouvrement et analyse limités par permissions explicites, révocables, approbations humaines et journal d'audit ; aucune transaction financière ou décision sensible autonome.
- Intégrations prévues avec opportunités, stocks, production, logistique, achats, finance/paiements, contrats, documents, RH, veille et supervision.
- Statut : **S1 — conception documentaire uniquement**. Aucun écran, workflow, connecteur, agent, paiement, table, migration ou automatisation n'est actif. Les critères d'acceptation sont définis mais aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; les quatre sauvegardes complètes et vérifiées des bases et Storage des deux projets, les contrôles d'intégrité et la faisabilité de restauration sont préalables à toute écriture, migration ou mise en production.


## 11.15 Centre de comptabilité, trésorerie et contrôle financier

- [Architecture du Centre comptabilité, trésorerie et contrôle financier](architecture-centre-comptabilite-tresorerie-controle-financier.md) — comptabilité générale et analytique, tiers, créances/dettes, trésorerie, rapprochements, budgets, coûts, immobilisations, clôtures et audit.
- Référentiels comptables et plans de comptes configurables par pays, entité, secteur et période ; prise en charge du SYSCOHADA lorsque pertinent et après validation professionnelle.
- Journaux, écritures équilibrées, périodes, corrections tracées, extournes, verrouillage de clôture et imports contrôlés.
- Comptabilité analytique par activité, projet, site, véhicule, produit, client et centre de coûts ; règles de ventilation versionnées et validées.
- Suivi clients/fournisseurs, factures, avoirs, créances, dettes, échéances, avances, balances âgées et rapprochements.
- Trésorerie multi-banques/multi-devises, caisses, relevés, rapprochements assistés et prévisions distinguant soldes comptables, soldes relevés et opérations en attente.
- Intégrations de paiement futures avec vérification serveur des webhooks, idempotence, rapprochement et reçus après confirmation réelle ; aucun prestataire n'est réputé activé.
- Budgets, engagements, dépenses, coûts d'approche, valorisation des stocks, coûts de production, coûts logistiques, marges et analyses de rentabilité.
- Registre des immobilisations et amortissements selon méthodes et règles locales validées.
- Clôtures périodiques, contrôles, états de gestion et exports soumis à revue professionnelle.
- Contrôle interne : séparation des tâches, double approbation, détection d'anomalies, vérification des changements bancaires et journal d'audit non réinscriptible.
- Agents IA pour OCR, rapprochements, propositions d'imputation, explication d'écarts et reporting ; aucune écriture définitive, paiement, virement, remboursement, clôture ou déclaration autonome.
- Intégrations prévues avec ventes, achats, stocks, production, logistique, RH, contrats, documents, paiements et supervision.
- Statut : **S1 — conception documentaire uniquement**. Aucun grand livre opérationnel, compte bancaire, connecteur, agent, paiement, table, migration ou automatisation n'est actif. Les critères d'acceptation sont définis mais aucun test n'est déclaré exécuté.
- Les portes G0 et G1–G6 restent obligatoires ; les quatre sauvegardes complètes et vérifiées des bases et Storage des deux projets, les contrôles d'intégrité et la faisabilité de restauration sont préalables à toute écriture, migration ou mise en production.
