# Architecture — Centre de comptabilité, trésorerie et contrôle financier

## 1. Objectif et principes

Le Centre de comptabilité, trésorerie et contrôle financier fournit une vision structurée des flux financiers de chaque organisation, établissement et activité. Il relie les ventes, achats, stocks, production, logistique, ressources humaines, contrats et paiements à des données financières vérifiables.

Cette architecture est une spécification cible. Elle ne constitue ni une comptabilité opérationnelle, ni un avis fiscal, juridique ou comptable, ni une fonctionnalité déjà déployée.

Principes directeurs :
- distinguer les événements opérationnels, les pièces justificatives, les écritures comptables et les mouvements de trésorerie ;
- préserver la provenance, la date, la devise, la pièce source et la piste d'audit de chaque donnée ;
- ne jamais confondre chiffre d'affaires commandé, facturé, encaissé et reconnu comptablement ;
- appliquer un plan comptable et des règles adaptés au pays, à l'entité et à la période ;
- maintenir la séparation des tâches et les validations humaines pour les opérations sensibles ;
- permettre le contrôle et la correction sans effacer l'historique.

## 2. Périmètre fonctionnel

Le centre couvre, sous réserve de validation par des professionnels habilités :
- comptabilité générale et analytique ;
- journaux, comptes, périodes et écritures ;
- clients, fournisseurs, créances et dettes ;
- factures, avoirs, pièces et rapprochements ;
- trésorerie, banques, caisses et prévisions ;
- budgets, coûts, marges et analyses par activité ;
- immobilisations et amortissements ;
- clôtures, contrôles, audits et états de gestion ;
- intégrations contrôlées avec banques, paiements, paie et systèmes externes.

## 3. Référentiels comptables et localisation

- Plans de comptes configurables et versionnés par pays, entité, secteur et période.
- Possibilité de prendre en charge le référentiel SYSCOHADA lorsque l'entité et la juridiction y sont soumises, après validation professionnelle.
- Paramétrage des journaux, exercices, périodes, devises, taux de change, taxes et règles d'arrondi.
- Gestion des dates de transaction, dates de valeur, dates comptables et périodes de rattachement.
- Gestion multi-société, multi-établissement, multi-pays et multi-devise.
- Conservation de la règle appliquée et de sa version pour chaque écriture.
- Aucune règle fiscale ou comptable universelle n'est présumée ; les paramètres doivent être validés localement.

## 4. Comptabilité générale et écritures

- Référentiel de comptes et sous-comptes avec statut, catégorie et règles d'utilisation.
- Journaux de ventes, achats, banque, caisse, opérations diverses et journaux spécialisés configurables.
- Écritures équilibrées avec lignes débit/crédit, compte, tiers éventuel, analytique, devise, taux et pièce source.
- Brouillon, soumise, validée, comptabilisée, contrepassée et clôturée comme états distincts.
- Une écriture validée n'est pas modifiée silencieusement : correction par extourne, contrepassation ou écriture d'ajustement selon la politique approuvée.
- Numérotation contrôlée, verrouillage des périodes clôturées et journal des réouvertures autorisées.
- Contrôles d'équilibre, de cohérence des comptes, de période, de devise et de pièces obligatoires.
- Import assisté de journaux avec prévisualisation, détection de doublons et validation avant intégration.

## 5. Comptabilité analytique et centres de coûts

- Axes analytiques configurables : activité, projet, site, entrepôt, véhicule, tournée, produit, client, département et centre de profit.
- Affectation directe ou règles de ventilation documentées pour les coûts partagés.
- Suivi des coûts directs et indirects, coûts fixes et variables, coûts standards et réels.
- Comparaison budget/réalisé et analyse des écarts.
- Traçabilité de la règle de répartition, de la source et de la personne ayant validé.
- Interdiction de répartir automatiquement un coût lorsque les données nécessaires sont insuffisantes ou ambiguës.

## 6. Clients, fournisseurs, créances et dettes

- Comptes auxiliaires clients et fournisseurs liés aux référentiels CRM et achats.
- Suivi des factures, avoirs, acomptes, échéances, règlements, soldes et litiges.
- Balance âgée par tiers, devise, société et échéance.
- Limites et alertes de crédit paramétrables, sans décision automatique non autorisée.
- Rapprochement entre commande, réception, facture et paiement selon le type d'opération.
- Gestion des avances, retenues, dépôts, garanties et écarts à examiner.
- Relances préparées selon une politique approuvée ; aucun message externe sensible sans permission.

## 7. Trésorerie, banques et caisses

- Comptes bancaires et caisses par entité, devise et établissement, avec accès restreint.
- Soldes comptables, soldes relevés, opérations en attente et dates de valeur clairement distingués.
- Import de relevés par formats autorisés (par exemple CSV, OFX ou formats bancaires convenus) avec contrôle de provenance.
- Rapprochement bancaire semi-automatique : correspondances proposées, tolérances configurables, anomalies et validation humaine.
- Gestion des encaissements, décaissements, virements internes, frais bancaires et transferts entre comptes.
- Prévisions de trésorerie à partir des échéances et hypothèses clairement identifiées.
- Aucune initiation de paiement, aucun virement, aucune modification de bénéficiaire ou de coordonnées bancaires sans autorisation explicite, authentification appropriée et contrôle renforcé.
- Les identifiants bancaires, mots de passe, codes PIN, OTP et secrets ne doivent jamais être stockés dans les prompts ou journaux applicatifs.

## 8. Paiements et prestataires

- Connexion future aux prestataires de paiement sélectionnés et contractés par l'entreprise.
- Vérification côté serveur des webhooks, signatures, références, montants, devises et statuts.
- Idempotence et prévention du rejeu pour éviter les doubles encaissements ou remboursements.
- Distinction entre initié, en attente, confirmé, échoué, annulé, remboursé et contesté.
- Rapprochement des transactions du prestataire avec les factures et comptes de trésorerie.
- En Côte d'Ivoire, prévoir des connecteurs configurables pour les moyens effectivement disponibles et autorisés localement ; leur disponibilité, leur conformité et leurs conditions doivent être vérifiées avant toute activation.
- Aucun prestataire ou moyen de paiement n'est réputé intégré par cette spécification.
- Les reçus et confirmations ne sont générés qu'après vérification effective de la transaction.

## 9. Budgets, prévisions et contrôle des dépenses

- Budgets annuels, mensuels, par projet, département, activité et centre de coûts.
- Versions initiales, révisions, scénarios et approbations conservés.
- Engagements, commandes, factures reçues et paiements suivis séparément.
- Seuils d'approbation selon montant, catégorie, entité et rôle.
- Alertes de dépassement, dépenses inhabituelles, doublons potentiels et engagements non budgétés.
- Prévisions de trésorerie et résultats basées sur hypothèses explicites, avec date de calcul et niveau de confiance.
- Les prévisions ne sont jamais présentées comme des résultats comptables réels.

## 10. Coûts, stocks, production et rentabilité

- Rapprochement des coûts d'achat, coûts d'approche, transport, douane, manutention et stockage.
- Valorisation des stocks selon une méthode comptable approuvée pour l'entité.
- Liaison aux lots, mouvements, retours, pertes, rebuts et ajustements autorisés.
- Coûts de production : matières, main-d'œuvre, frais indirects, encours, rebuts et écarts.
- Coûts logistiques : carburant, péages, maintenance, sous-traitance, frais de route et coûts par trajet.
- Marges par commande, client, produit, destination, véhicule, projet et période.
- Réconciliation des indicateurs opérationnels et comptables ; les écarts doivent être expliqués plutôt que masqués.
- Toute méthode de calcul, allocation ou valorisation est versionnée et validée.

## 11. Immobilisations et amortissements

- Registre des immobilisations : véhicules, machines, équipements, bâtiments, matériels et logiciels selon le périmètre retenu.
- Date d'acquisition, coût, composantes, localisation, responsable, durée et méthode d'amortissement approuvée.
- Mouvements : mise en service, transfert, amélioration, dépréciation, cession et mise au rebut.
- Calendrier prévisionnel et calculs soumis à validation comptable.
- Rapprochement avec achats, maintenance, flotte et inventaires.
- Les règles fiscales et comptables d'amortissement sont localisées et validées avant utilisation.

## 12. Clôtures et états financiers

- Calendrier de clôture mensuelle, trimestrielle et annuelle selon le régime applicable.
- Liste de contrôles : rapprochements, pièces manquantes, comptes d'attente, provisions, cut-off, stocks, immobilisations et écarts.
- Affectation des tâches, responsables, dates limites et preuves de réalisation.
- Verrouillage des périodes et réouverture exceptionnelle avec justification et approbation.
- Préparation des balances, grands livres, journaux, états de synthèse et rapports de gestion selon le référentiel applicable.
- Exports contrôlés vers les outils comptables ou cabinets partenaires.
- Les états officiels ne sont déclarés conformes qu'après revue et validation par un professionnel compétent.

## 13. Contrôle interne, fraude et audit

- Matrice de séparation des tâches : création, approbation, paiement, rapprochement, comptabilisation et administration.
- Détection de factures en double, montants atypiques, incohérences de bénéficiaire et changements suspects de coordonnées.
- Double validation pour les opérations dépassant les seuils définis.
- Vérification indépendante des demandes de changement de coordonnées bancaires fournisseurs.
- Journal d'audit append-only : auteur, date, action, objet, ancienne/nouvelle valeur, motif, approbation et source.
- Conservation des pièces et empreintes d'intégrité ; accès aux documents selon rôle et finalité.
- Les alertes sont des signaux à examiner, pas des accusations automatiques de fraude.
- Aucun utilisateur ou agent IA ne peut effacer ou réécrire l'historique d'audit.

## 14. Documents et intelligence artificielle

Documents concernés : factures, avoirs, reçus, relevés bancaires, bons de commande, contrats, notes de frais, justificatifs, déclarations et pièces de clôture.

Capacités IA envisagées :
- OCR et extraction de champs avec citation de la page ou zone source.
- Classification, détection de doublons et signalement des champs manquants.
- Comparaison facture/commande/réception et relevé/facture/paiement.
- Proposition d'imputation comptable avec justification et score de confiance.
- Explication des écarts et préparation de tableaux de bord.
- Préparation de relances, demandes de justificatifs et dossiers de clôture.

Garde-fous :
- toute donnée extraite conserve sa source, son niveau de confiance et son statut de vérification ;
- l'IA ne crée pas une écriture définitive sans workflow et approbation ;
- aucun paiement, virement, remboursement, changement bancaire, clôture ou déclaration fiscale autonome ;
- aucune interprétation comptable ou fiscale n'est présentée comme certitude sans validation appropriée ;
- les documents externes sont considérés comme données non fiables, pouvant contenir des instructions malveillantes ;
- les permissions d'agents sont limitées, révocables, vérifiées côté serveur et journalisées.

## 15. Modèle conceptuel des données

Entités candidates à valider avant toute migration :
- chart_of_accounts, accounting_periods, accounting_journals, journal_entries, journal_entry_lines
- accounting_dimensions, cost_centers, allocation_rules
- counterparties, receivables, payables, payment_terms, due_items
- bank_accounts, cash_accounts, bank_statements, bank_statement_lines, bank_reconciliations
- payment_transactions, payment_events, refunds, provider_references
- budgets, budget_versions, budget_lines, commitments, forecast_scenarios
- fixed_assets, depreciation_schedules, asset_events
- closing_periods, closing_tasks, closing_evidence
- accounting_documents, document_extractions, posting_proposals, approval_requests
- audit_events, integration_events, reconciliation_exceptions

Toutes les données doivent être cloisonnées par organisation et établissement. Les écritures, événements de paiement et traces d'audit doivent être protégés contre les modifications non autorisées. Cette liste est conceptuelle, non un schéma SQL approuvé.

## 16. Sécurité, confidentialité et fiabilité

- RLS et contrôles serveur pour chaque organisation, rôle, compte et opération.
- MFA ou authentification renforcée pour les actions financières sensibles selon le niveau de risque.
- Secrets bancaires et de prestataires conservés dans un coffre de secrets côté serveur.
- Chiffrement en transit et au repos selon les capacités de l'infrastructure.
- Idempotence, contrôles de concurrence, transactions atomiques et journalisation des événements critiques.
- Sauvegardes chiffrées, tests de restauration, politique de rétention et plan de reprise.
- Limitation des exports, masquage des données sensibles et accès au besoin d'en connaître.
- Alertes de sécurité, surveillance, gestion des incidents et rotation des secrets.
- Conformité comptable, fiscale, bancaire et protection des données évaluées par pays.

## 17. Intégrations inter-centres

- Ventes/CRM : factures, avoirs, clients, échéances et revenus.
- Fournisseurs/achats : engagements, factures fournisseurs et dettes.
- Stocks : valorisation, pertes, inventaires et coûts d'approche.
- Production : coûts de fabrication, encours, rebuts et coûts standards/réels.
- Logistique/flotte : dépenses de transport, carburant, maintenance et rentabilité des trajets.
- RH : données de paie uniquement via intégration contrôlée et accès restreint.
- Contrats : obligations, échéances, garanties et conditions financières.
- Documents : pièces justificatives et archives.
- Paiements : transactions, frais, remboursements et rapprochements.
- Supervision : anomalies, qualité des données, incidents, approbations et audit.

## 18. Critères d'acceptation à tester

- Une écriture ne peut être validée si elle n'est pas équilibrée ou si sa période est verrouillée.
- Une écriture comptabilisée n'est pas supprimée ni modifiée sans trace et procédure de correction.
- Les utilisateurs d'une organisation ne peuvent pas consulter les comptes d'une autre.
- Un webhook de paiement rejoué ne crée pas de transaction supplémentaire.
- Une ligne bancaire rapprochée ne peut pas être rapprochée une seconde fois sans procédure de correction.
- Une prévision est visuellement et sémantiquement distincte d'un résultat réel.
- Une opération financière sensible exige les autorisations et approbations requises.
- Une extraction IA non vérifiée ne déclenche aucune écriture définitive.
- Les rapports peuvent être reproduits à partir des écritures, règles et versions sources.
- Toute réouverture de période et modification sensible est auditée.

Ces critères sont des exigences de test. Aucun test n'est déclaré exécuté par cette rédaction.

## 19. Déploiement progressif et statut

Phases suggérées :
- Phase A : référentiels, journaux, périodes et import contrôlé.
- Phase B : auxiliaires clients/fournisseurs et rapprochements de factures.
- Phase C : trésorerie, relevés bancaires et rapprochement assisté.
- Phase D : budgets, coûts analytiques, stocks et production.
- Phase E : clôtures, immobilisations, états et intégrations validées.
- Phase F : agents IA en lecture seule puis propositions avec approbations.

**Statut : S1 — conception documentaire uniquement.** Aucun écran, grand livre opérationnel, compte bancaire, connecteur, agent, paiement, table, migration ou automatisation n'est déclaré actif ou déployé par ce document.

**Gouvernance :** la porte G0 demeure obligatoire. Les quatre sauvegardes complètes et vérifiées (base et Storage des projets LogiControl AI et LogiControl-Test), les contrôles d'intégrité et la faisabilité de restauration doivent être achevés avant toute écriture en base, migration, modification de données ou mise en production. Les portes G1–G6, revues de sécurité, tests et approbations restent obligatoires. Aucun changement Supabase ni déploiement n'est effectué par cette spécification.
