# Architecture — Centre commercial : ventes, clients, commandes et distribution

## 1. Objectif et périmètre

Le Centre commercial couvre le cycle de vente B2B et B2C, depuis l'identification d'un prospect jusqu'au service après-vente, au rapprochement des paiements et à l'analyse des performances. Il doit fonctionner pour une entreprise unique ou plusieurs sociétés/établissements, dans plusieurs pays, devises, langues et régimes fiscaux.

Il s'agit d'une architecture cible. Ce document ne signifie pas que le module est déjà développé, connecté ou activé.

## 2. Référentiel clients et CRM

- Fiches particuliers, entreprises, administrations, distributeurs, revendeurs et partenaires.
- Identifiants légaux et fiscaux selon le pays, adresses de facturation/livraison, contacts autorisés et préférences de communication.
- Segmentation, secteurs, zones, potentiel, statut, origine du prospect et historique des interactions.
- Gestion des contacts multiples, groupes de sociétés, sites, comptes stratégiques et relations entre entités.
- Détection des doublons avec rapprochement prudent ; fusion uniquement par utilisateur habilité, avec historique et possibilité d'audit.
- Consentements, base légale, préférences de communication, durée de conservation et droits d'accès gérés selon les lois applicables.
- Historique des appels, visites, courriels, réunions, demandes, réclamations et engagements commerciaux.

## 3. Prospection et opportunités

- Pipeline configurable : prospect, qualifié, contacté, besoin confirmé, offre préparée, négociation, gagné, perdu ou suspendu.
- Attribution à un commercial, une équipe, une agence ou un distributeur.
- Suivi des objectifs, activités, prochaines actions, échéances et motifs de perte.
- Gestion des appels d'offres et demandes de prix en lien avec le Centre des opportunités commerciales internationales.
- Prévisions commerciales fondées sur des probabilités explicites et des données datées ; les prévisions restent distinctes des ventes réellement confirmées.

## 4. Catalogue, prix et conditions commerciales

- Catalogue produits et services relié aux articles, unités et lots du Centre stocks ; liaison aux produits fabriqués et nomenclatures du Centre production.
- Variantes, références, codes-barres, descriptions, médias, caractéristiques, conditionnements et unités de vente.
- Listes de prix par pays, canal, segment, client, période et devise.
- Tarifs de gros et détail, remises, promotions, paliers de quantité, contrats-cadres et prix négociés.
- Règles de marge minimale et alertes sur prix incohérents ; dérogations soumises à approbation.
- Gestion des taxes et mentions obligatoires par juridiction, sans appliquer une règle fiscale universelle.
- Historique des versions tarifaires et dates d'effet ; une offre émise conserve la version de prix qui lui est applicable.

## 5. Devis et propositions commerciales

- Création de devis à partir du catalogue, d'une demande client ou d'une opportunité.
- Lignes détaillées : article/service, quantité, unité, prix, remise, taxe, frais, devise et délai annoncé.
- Conditions de livraison, validité, incoterm lorsqu'il est pertinent, modalités de paiement et pièces jointes.
- Contrôle de disponibilité, délai d'approvisionnement et capacité de production avant toute promesse ferme.
- Versions, commentaires, approbations de remises et piste d'audit.
- Conversion en commande uniquement après acceptation et contrôles requis ; conservation du devis initial et de ses versions.

## 6. Commandes et exécution commerciale

- Commandes B2B/B2C, commandes récurrentes, commandes cadres, commandes multi-sites et commandes issues de canaux numériques.
- États configurables : brouillon, soumise, en validation, confirmée, partiellement disponible, en préparation, partiellement expédiée, expédiée, livrée, clôturée, annulée ou en litige.
- Contrôles avant confirmation : identité client, prix, conditions, limites de crédit éventuelles, disponibilité, capacité, conformité et autorisations.
- Gestion des lignes partielles, reliquats, substitutions approuvées, commandes urgentes et modifications tracées.
- Réservation de stock sans double allocation ; réservation de capacité de production si nécessaire.
- Séparation entre demande, engagement commercial, préparation logistique et preuve de livraison.
- Une commande ne devient pas « livrée » sur la seule déclaration d'un agent IA : une preuve ou confirmation selon la règle métier est exigée.

## 7. Préparation, distribution et livraison

- Préparation des commandes, picking, emballage, étiquetage, regroupement et contrôle avant expédition.
- Allocation par entrepôt, lot, date de péremption ou règle FEFO lorsque le secteur l'exige.
- Planification des tournées, choix du transporteur, affectation véhicule/chauffeur et suivi des étapes via le Centre logistique.
- Suivi des colis et expéditions, statuts horodatés, incidents, retards, preuves de remise et réserves du destinataire.
- Livraisons partielles, multi-destinations, enlèvements client, transport sous-traité et retours.
- Calcul des frais de transport et de distribution avec source, date, devise et règle de calcul.
- Les estimations d'heure d'arrivée sont indicatives, accompagnées de leur fraîcheur et de leur niveau de confiance.

## 8. Facturation, encaissements et rapprochement

- Préparation des factures et avoirs à partir des commandes, livraisons et règles applicables.
- Facturation partielle, acompte, échéancier, factures récurrentes et notes de crédit selon les règles du pays.
- Intégration prévue avec le Centre financier et les prestataires de paiement autorisés dans les pays ciblés.
- En Côte d'Ivoire, prévoir une architecture de connecteurs configurable pour les moyens effectivement disponibles et contractés localement ; aucun prestataire ni moyen n'est réputé activé avant vérification, contrat et tests.
- Confirmation de paiement fondée sur une notification serveur vérifiée, une référence unique et un rapprochement avec le prestataire ; un simple retour navigateur ou une capture d'écran ne suffit pas.
- Reçu ou facture de confirmation remis au client après validation réelle de la transaction, avec statut, date, montant, devise, référence et société émettrice.
- Gestion des paiements partiels, soldes, remboursements, rejets, litiges et rapprochements ; aucun double encaissement ni remboursement non autorisé.
- Le module ne stocke pas les numéros complets de carte, codes PIN ou secrets de paiement.

## 9. Retours, réclamations et service après-vente

- Demandes de retour et numéros d'autorisation de retour, motifs, état du produit, photos et preuves.
- Contrôle à réception, quarantaine si nécessaire, décision de remise en stock, réparation, remplacement, avoir ou rebut par personnel habilité.
- Réclamations liées à la commande, au produit, au transport, à la facturation ou au paiement.
- Gestion des garanties, interventions, échanges, remboursements et suivi des délais de résolution.
- Liaison à la généalogie des lots du Centre production et aux stocks pour les retraits/rappels éventuels.
- Les décisions de sécurité produit et rappels restent sous responsabilité humaine compétente et procédures applicables.

## 10. Commerciaux, commissions et canaux

- Gestion des équipes, territoires, portefeuilles, objectifs et affectations.
- Historique des visites, activités et dépenses de prospection.
- Calcul indicatif des commissions à partir de règles contractuelles versionnées ; validation humaine et intégration paie contrôlée.
- Canaux : vente directe, comptoir, grossiste, distributeur, revendeur, portail client, commerce électronique et partenaires.
- API et connecteurs futurs pour boutiques, marketplaces, CRM externes et systèmes de caisse, avec droits minimaux et journalisation.
- Aucun connecteur n'est réputé disponible ou autorisé avant intégration et vérification.

## 11. Tableaux de bord et indicateurs

- Chiffre d'affaires commandé, facturé, encaissé et restant dû, affichés comme métriques distinctes.
- Volumes et marges par produit, client, commercial, canal, zone, pays et période.
- Taux de conversion, panier moyen, réachat, fidélisation, retours, réclamations et délais de cycle.
- Commandes en retard, lignes en reliquat, ruptures, retards de livraison et paiements en attente.
- Prévisions séparées des résultats réels, avec hypothèses et intervalles d'incertitude si disponibles.
- Filtres par société, établissement, période, devise, canal et responsable ; exports contrôlés et traçables.

## 12. Agents IA et automatisations encadrées

Agents envisagés :
- Assistant CRM : résumer les interactions, préparer les suivis et signaler les fiches potentiellement dupliquées.
- Assistant commercial : préparer devis, réponses et propositions à partir du catalogue et des règles autorisées.
- Agent de commande : vérifier les champs, détecter les incohérences et proposer des actions de résolution.
- Agent de distribution : suggérer regroupements, priorités et options de livraison à partir des données disponibles.
- Agent de service client : classer les demandes, préparer des réponses et suivre les échéances.
- Agent d'analyse : expliquer les écarts, tendances et performances en citant les données sources.
- Agent de recouvrement : préparer des rappels courtois selon les politiques approuvées.

Niveaux d'action :
1. Lecture et analyse en lecture seule.
2. Préparation de brouillons ou propositions à faire valider.
3. Exécution limitée uniquement si le client a accordé une permission explicite, précise, révocable et contrôlée côté serveur.

Aucune IA ne peut seule fixer un prix hors politique, accorder une remise sensible, accepter un contrat, confirmer une commande à risque, débiter/rembourser, modifier un compte bancaire, libérer un stock en quarantaine, certifier une livraison contestée ou prendre une décision juridique/comptable. Les actions externes doivent être prévisualisées lorsque nécessaire, soumises aux seuils d'approbation et inscrites dans le journal d'audit.

## 13. Modèle conceptuel des données

Entités candidates, à valider avant toute migration :
- customers, customer_contacts, customer_addresses, customer_groups, customer_consents
- leads, opportunities, sales_activities, sales_territories, sales_assignments
- products, product_variants, sales_channels, price_lists, price_list_items, promotions
- quotes, quote_versions, quote_lines, quote_approvals
- sales_orders, sales_order_lines, order_status_events, order_reservations
- picking_tasks, shipments, shipment_lines, delivery_proofs
- invoices, invoice_lines, credit_notes, payment_intents, payment_events, receipts, reconciliations
- return_authorizations, returns, complaints, warranties, service_cases
- sales_targets, commission_rules, commission_calculations
- agent_proposals, approval_requests, audit_events, integration_events

Toutes les entités opérationnelles doivent être cloisonnées par organisation/espace de travail selon le modèle multi-tenant. Les relations vers stocks, logistique, finance, documents et production doivent utiliser des identifiants stables et des événements traçables. Les noms ci-dessus sont conceptuels et ne constituent pas un schéma SQL validé.

## 14. Sécurité, conformité et fiabilité

- Authentification robuste, contrôle d'accès par rôle et périmètre, RLS et vérifications côté serveur.
- Isolation stricte entre organisations, établissements, clients et utilisateurs ; tests négatifs d'accès inter-tenant requis.
- Séparation des tâches entre création, validation, facturation, encaissement, remboursement et administration.
- Journal d'audit append-only pour changements critiques, approbations, accès aux documents et appels externes.
- Idempotence pour commandes, factures, événements de paiement, webhooks et actions d'agents.
- Protection contre doublons, rejeu de webhook, fraude au changement de coordonnées, injections dans documents et instructions malveillantes.
- Chiffrement en transit et au repos selon capacités de l'infrastructure ; secrets uniquement côté serveur et jamais dans les prompts.
- Conservation, export, suppression et portabilité selon exigences légales locales ; minimisation des données personnelles.
- Gestion des erreurs, reprises contrôlées, files de traitement, limites de débit, observabilité et procédure d'incident.
- Règles fiscales, commerciales, de facturation, de protection du consommateur et de données à vérifier pays par pays avec des spécialistes compétents.

## 15. Intégrations avec les autres centres

- CRM et opportunités : prospects, appels d'offres et pipeline.
- Stocks/entrepôts : disponibilité, réservation, préparation, retours et inventaires.
- Production/qualité : disponibilité prévisionnelle, ordres, lots et conformité produit.
- Logistique/flotte : transport, tournées, suivi, preuves de livraison et incidents.
- Fournisseurs/achats : réapprovisionnement et délais d'approvisionnement.
- Finance/paiements : factures, encaissements, remboursements, trésorerie et rapprochements.
- Contrats : accords-cadres, conditions tarifaires et engagements.
- Documents : devis, bons de commande, factures, preuves et pièces justificatives.
- RH : équipes commerciales, habilitations, missions et commissions validées.
- Actualités/risques : évolutions de marché, coûts, réglementation et alertes contextualisées.
- Supervision : qualité des données, erreurs, sécurité, coûts IA et suivi des actions.

## 16. Parcours utilisateur de référence

1. Un commercial crée ou retrouve une fiche client et consigne le consentement requis.
2. Il qualifie un besoin et prépare un devis à partir d'une liste de prix versionnée.
3. Les contrôles vérifient marge, disponibilité, délais et autorisations.
4. Le client accepte ; la commande est confirmée selon le workflow.
5. Les stocks sont réservés et la préparation est lancée ; la production est sollicitée si nécessaire.
6. L'expédition est organisée et suivie ; la preuve de livraison est enregistrée.
7. La facture est émise selon les règles applicables.
8. Le paiement est confirmé par le prestataire et rapproché ; un justificatif est fourni au client.
9. Les retours, réclamations et indicateurs restent liés à la commande d'origine.

## 17. Critères d'acceptation à tester avant activation

- Un utilisateur d'une organisation ne peut ni lire ni modifier les ventes d'une autre organisation.
- Un devis conserve les prix, taxes, remises et conditions de sa version.
- Une commande ne peut réserver deux fois la même quantité disponible.
- Une commande partiellement livrée conserve clairement les quantités restantes.
- Un événement de paiement répété ne crée pas de double encaissement.
- Un retour ne réintègre pas automatiquement un article non contrôlé.
- Une facture ou un avoir suit les règles du pays configuré et les autorisations prévues.
- Toute action d'agent est liée à une identité, une permission, une approbation éventuelle et une trace.
- Les chiffres commandé, facturé, encaissé et impayé ne sont jamais confondus.
- Les exports et changements sensibles sont auditables.

Ces critères sont des exigences de test. Aucun test n'est déclaré exécuté dans le cadre de cette rédaction.

## 18. Déploiement progressif et statut

Phases suggérées :
- Phase A : CRM minimal, catalogue, listes de prix et devis.
- Phase B : commandes, réservation de stock et préparation.
- Phase C : expédition, preuve de livraison et facturation.
- Phase D : intégration de paiement, rapprochement et reçus.
- Phase E : retours, SAV, canaux externes et agents IA encadrés.
- Phase F : analyses avancées et extensions multi-pays/sectorielles.

**Statut : S1 — conception documentaire uniquement.** Aucun écran, workflow, connecteur, agent, paiement, table ou automatisation n'est déclaré actif ou déployé par ce document.

**Gouvernance :** la porte G0 demeure obligatoire. Les quatre sauvegardes vérifiées (base et Storage des projets LogiControl AI et LogiControl-Test), les contrôles d'intégrité et la faisabilité de restauration doivent être achevés avant toute écriture en base, migration, modification de données ou mise en production. Les portes G1–G6, revues de sécurité, tests et approbations restent également obligatoires. Aucun changement Supabase ni déploiement n'est effectué par cette spécification.
