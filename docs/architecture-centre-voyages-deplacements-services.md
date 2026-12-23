# Architecture — Centre de voyages, déplacements et services aux voyageurs

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`  
Périmètre : spécification uniquement. Aucun annuaire, moteur de réservation, fournisseur, paiement, carte ou connecteur n'est activé.

## 1. Vision et objectif

Créer un espace permettant à une entreprise d'organiser les déplacements professionnels de ses employés, dirigeants, clients, partenaires, invités ou équipes. Le centre doit couvrir la préparation du voyage, les transports, l'hébergement, les repas, les rendez-vous, les services de proximité, les dépenses, l'assistance et le retour de mission.

Le besoin exprimé inclut un espace dédié aux restaurants, pharmacies, hôpitaux et autres services utiles pendant un voyage. Ces services doivent être recherchables autour de la destination, de l'hôtel, du lieu de réunion ou de l'itinéraire, sans présenter une information inconnue comme vérifiée.

Le produit doit pouvoir servir aussi bien un déplacement local en Côte d'Ivoire qu'un voyage international, avec langues, devises, fuseaux horaires et règles locales.

## 2. Profils et scénarios

- Employé ou voyageur : soumet une demande, consulte son programme, ses réservations et ses consignes.
- Manager : justifie et approuve le déplacement.
- Responsable voyages/administration : organise les options, réservations et changements.
- Finance/comptabilité : contrôle le budget, les avances, justificatifs et notes de frais.
- Direction : définit la politique voyages et les plafonds.
- Prestataire : fournit une offre ou un service via un canal autorisé.
- Agent IA : recherche, compare, prépare et suit les tâches autorisées, sans engagement non approuvé.

Scénarios : mission client, visite de fournisseur, conférence, formation, déplacement d'équipe, voyage d'affaires multi-destinations, déplacement d'un invité, intervention urgente ou déplacement d'un collaborateur à l'étranger.

## 3. Demande et approbation de voyage

La demande comprend : entreprise et centre de coûts, demandeur, voyageurs, motif, destination(s), dates/flexibilité, rendez-vous, contraintes, préférences, budget estimé, documents nécessaires et niveau d'urgence.

Contrôles : politique voyages, autorisation hiérarchique, disponibilité budgétaire, exigences de visa/entrée à vérifier auprès de sources officielles, assurance, accessibilité et éventuels conflits de calendrier.

Le système conserve les décisions, motifs, approbateurs, horodatages, versions et changements. Aucun billet, hôtel ou autre service n'est acheté avant les approbations requises.

## 4. Planification et itinéraire

- Vue chronologique du voyage : trajets, vols, trains, bus, transferts, hébergements, réunions, repas et rendez-vous.
- Étapes, adresses, fuseaux horaires, temps de correspondance et marges de sécurité.
- Références de réservation et contacts de prestataires.
- Documents utiles : billets, confirmations, invitations, autorisations, assurance et pièces de voyage, stockés de manière privée.
- Gestion des changements, retards, annulations, alternatives et notifications.
- Partage de l'itinéraire selon les droits et le consentement du voyageur.

Les heures, disponibilités, tarifs, conditions d'entrée et temps de trajet doivent être datés et sourcés. Une estimation ne doit pas être présentée comme une réservation confirmée.

## 5. Catalogue de services et lieux utiles

### 5.1 Restaurants et restauration

Recherche par proximité, zone, type de cuisine, gamme de prix, horaires déclarés, accessibilité, capacité, options alimentaires et possibilité de réservation. Prévoir les repas d'équipe, réservations de groupe, repas avec clients et plafonds par personne.

Les préférences ou restrictions alimentaires sont privées et facultatives. L'entreprise ne doit pas demander de détails sensibles inutiles. Disponibilité, menu, prix et horaires doivent être confirmés auprès de la source ou du restaurant.

### 5.2 Pharmacies

Recherche de pharmacies à proximité d'une destination, d'un hôtel ou d'un itinéraire, avec adresse, horaires publiés, téléphone, services déclarés et indication de garde si la source officielle ou le service compétent la confirme.

Le système ne garantit pas la disponibilité d'un médicament, ne recommande pas de traitement et ne remplace pas un professionnel de santé. Les informations d'urgence et de garde doivent être confirmées localement. Aucun dossier médical n'est partagé à l'entreprise sans base légitime et consentement approprié.

### 5.3 Hôpitaux, cliniques et soins

Recherche d'établissements de santé, services d'urgence, cliniques, centres médicaux et établissements adaptés aux besoins déclarés. Afficher les coordonnées, adresse, distance estimée, horaires connus, services publiés et source/date de vérification.

En situation urgente, l'interface doit orienter vers les services d'urgence officiels du pays et afficher clairement que les numéros doivent être confirmés pour la zone. Le système ne fait ni diagnostic ni triage médical automatisé et ne promet pas la disponibilité d'un lit ou d'un spécialiste.

### 5.4 Autres services

Catégories extensibles :
- hôtels, résidences et hébergements ;
- aéroports, gares, ports et salons ;
- taxis, VTC, location de véhicules et chauffeurs ;
- stations-service, garages et assistance routière ;
- banques, distributeurs, bureaux de change et assurances ;
- centres d'affaires, espaces de coworking et salles de réunion ;
- centres de conférence, lieux d'événements et interprètes ;
- opérateurs télécoms, cartes SIM et accès Internet ;
- pressing, blanchisserie, commerces, alimentation et livraison ;
- services de sécurité, assistance consulaire et ambassades ;
- accessibilité, assistance aux personnes à mobilité réduite et besoins particuliers.

Les catégories doivent être activables par pays et par entreprise. Aucun prestataire n'est présenté comme partenaire officiel sans contrat ou preuve.

## 6. Recherche géographique et qualité des informations

Les résultats peuvent être filtrés par position choisie, destination, hôtel, lieu de réunion ou étape d'itinéraire. La géolocalisation du voyageur est facultative, explicite, limitée dans le temps et désactivable.

Chaque fiche conserve : nom, catégorie, adresse, coordonnées géographiques si disponibles, téléphone/site, horaires, services, source, date de collecte, date de dernière vérification, fraîcheur, statut de vérification et limites connues.

Distinguer clairement :
- source officielle ou prestataire ;
- information fournie par le voyageur ou l'entreprise ;
- annuaire tiers ;
- avis utilisateur ;
- estimation calculée ;
- information non vérifiée ou ancienne.

Prévoir signalement d'informations erronées, doublons, établissements fermés et données obsolètes. Respecter les licences, conditions d'utilisation et limites des fournisseurs cartographiques et annuaires.

## 7. Budget, achats et dépenses

Budget par voyage et par catégorie : transport, hébergement, restauration, santé/assistance, visa, assurance, transferts, communication, frais professionnels et imprévus.

Fonctions prévues : devis, comparaison, plafonds, avances, moyens de paiement autorisés, reçus, factures, notes de frais, justificatifs, rapprochement avec les réservations et rapport après mission.

Les devises sont affichées explicitement ; tout taux de conversion doit être daté et sourcé. Dépenses personnelles et professionnelles sont distinguées. Les remboursements et paiements suivent les règles du centre financier et des prestataires de paiement.

## 8. Réservations et achats de services

Prévoir des adaptateurs indépendants pour les fournisseurs de transport, hébergement, restaurants et services, mais sélectionner les partenaires un par un après vérification de leur couverture, pays, frais, annulation, remboursement, support et conditions contractuelles.

États possibles : option recherchée, devis demandé, proposition reçue, en attente d'approbation, réservation demandée, confirmée par le fournisseur, modifiée, annulée, remboursée, terminée.

Une recherche de disponibilité ne vaut pas réservation. Une confirmation doit reposer sur une réponse vérifiable du fournisseur. Toute réservation payante, annulation avec frais ou modification financière exige l'autorisation prévue. Les webhooks ou confirmations externes doivent être authentifiés, idempotents et protégés contre le rejeu.

## 9. Assistance pendant le voyage

- Fiche de contacts utiles et consignes de l'entreprise.
- Assistance en cas de retard, perte de réservation, panne, incident ou changement de programme.
- Informations sur ambassades/consulats, assureur et assistance officielle, avec source.
- Procédure de contact d'urgence définie par l'entreprise et consentie par le voyageur.
- Notifications ciblées selon la gravité et le fuseau horaire.
- Journal des incidents et actions entreprises.

Ne pas exposer publiquement l'itinéraire, l'hôtel, la position ou les coordonnées du voyageur. En cas d'incident médical ou de sécurité, l'outil facilite l'accès aux contacts et services compétents mais ne se substitue pas aux secours.

## 10. Agents IA et autonomie

Agents envisagés : organisateur de voyage, comparateur d'options, assistant d'itinéraire, chercheur de restaurants, chercheur de pharmacies et hôpitaux, assistant de dépenses, veilleur de perturbations et coordinateur d'incidents.

Autonomie :
- A0 : consulter les informations autorisées.
- A1 : recommander des options en indiquant sources, prix, disponibilité et incertitude.
- A2 : préparer itinéraire, demandes de devis, réservations et notes de frais pour approbation.
- A3 : exécuter uniquement des tâches préapprouvées, limitées, réversibles et autorisées, avec plafond et journalisation.

Par défaut, aucun agent ne réserve, n'achète, ne paie, n'annule avec frais, ne partage l'itinéraire ou ne communique des données personnelles sans autorisation explicite. Les permissions doivent être limitées au voyage, au voyageur, à la catégorie de service, au montant, à la durée et au fournisseur.

## 11. Confidentialité et sécurité

Données de voyage et de localisation potentiellement sensibles : minimisation, finalité explicite, consentement lorsque requis, accès par rôle, séparation des espaces, chiffrement, durée de conservation, export et suppression contrôlés.

Les préférences alimentaires, besoins d'accessibilité ou informations de santé ne sont recueillis que si nécessaires, facultatifs autant que possible, avec accès restreint. Les informations de santé ne sont pas utilisées pour profiler les employés ni pour des décisions RH.

Les itinéraires et réservations ne sont visibles que par le voyageur et les personnes autorisées. Les administrateurs voient les éléments nécessaires à l'organisation et à la comptabilité, pas automatiquement tous les détails personnels.

## 12. Modèle de données conceptuel

Entités à concevoir : travel_policy, travel_request, traveler, travel_approval, trip, trip_segment, itinerary_item, travel_quote, booking, booking_event, service_directory_entry, service_category, service_source, traveler_preference, travel_budget, travel_expense, travel_receipt, travel_incident, emergency_contact, travel_notification, travel_audit_event.

Chaque donnée d'entreprise est rattachée au workspace approprié. Les fiches publiques de services et les réservations privées sont séparées : les annotations et historiques d'une entreprise ne sont jamais visibles par une autre.

Aucune table ou migration n'est créée par cette spécification.

## 13. Intégrations

- CRM et agenda : réunions, clients et invités selon autorisations.
- RH : identité professionnelle, équipe, approbateur et politique, avec minimisation.
- Achats/fournisseurs : devis et contrats de prestataires.
- Finance/paiements : budgets, cartes ou moyens autorisés, reçus et remboursements.
- Documents : billets, confirmations, justificatifs et pièces de voyage.
- Cartographie et annuaires : lieux, distances, itinéraires et horaires selon licences.
- Supervision : incidents, disponibilité, erreurs de synchronisation et coûts.
- Agents IA : recherche et préparation avec permissions et audit.

## 14. Indicateurs

Demandes en attente, voyages approuvés, dépenses prévues/réelles par catégorie, écarts budgétaires, réservations confirmées/annulées, économies comparatives, justificatifs manquants, incidents, délai de traitement, fraîcheur des fiches de services et satisfaction des voyageurs.

Les indicateurs RH ou individuels doivent être limités à la finalité opérationnelle et ne pas devenir un outil de surveillance disproportionnée.

## 15. Critères d'acceptation

1. Un employé ne voit que ses voyages et ceux explicitement partagés avec lui.
2. Un gestionnaire ne peut approuver au-delà de ses délégations.
3. Une demande non approuvée ne peut déclencher un achat.
4. Une recherche de restaurant, pharmacie ou hôpital affiche source et fraîcheur.
5. Une pharmacie n'est pas déclarée de garde sans confirmation fiable.
6. Un établissement de santé n'est pas présenté comme service d'urgence disponible sans preuve.
7. Une estimation de trajet ou de prix est distinguée d'une confirmation.
8. Une réservation n'est « confirmée » qu'après preuve du fournisseur.
9. Une dépense et son reçu sont liés au bon voyage et au bon workspace.
10. Les données de localisation et d'itinéraire sont protégées et leur partage est traçable.
11. Un agent IA ne peut effectuer une action hors du périmètre autorisé.
12. Les tests couvrent isolation, permissions, fuseaux horaires, devises, annulation, doublons, indisponibilité fournisseur et données obsolètes.

## 16. Livraison progressive

- Phase 1 : demande de voyage, approbations, politique, budget et itinéraire manuel.
- Phase 2 : annuaire de services avec sources et vérification manuelle, pilote Côte d'Ivoire.
- Phase 3 : dépenses, justificatifs et rapports.
- Phase 4 : intégration cartographique et recherche de lieux sous licence.
- Phase 5 : fournisseurs de réservation et paiement, chacun avec environnement de test et validation.
- Phase 6 : agents IA de recherche et préparation, puis autonomie limitée si sécurité démontrée.
- Phase 7 : extension multi-pays, langues, devises et services.

## 17. Dépendances et blocages

Dépendances : comptes/espaces et rôles, CRM/agenda, finance, achats/fournisseurs, documents privés, notifications, cartographie/annuaire, moteur de permissions, supervision et politiques de confidentialité.

La porte G0 reste obligatoire avant toute migration, écriture en base ou opération sensible : sauvegarde complète et vérifiée de la base LogiControl AI, de son Storage, de la base LogiControl-Test et de son Storage ; intégrité et faisabilité de restauration documentées.

## 18. Statut réel

**S1 — conception documentaire uniquement.** Cette architecture ne signifie pas qu'un annuaire, moteur de recherche, carte, fournisseur de réservation, paiement, notification, agent ou interface est développé ou activé. Aucun test n'est déclaré exécuté. Aucun fournisseur n'est sélectionné. Aucune base n'a été modifiée et aucun déploiement n'est effectué par cette livraison.
