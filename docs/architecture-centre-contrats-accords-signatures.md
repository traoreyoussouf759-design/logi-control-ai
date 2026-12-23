# Architecture — Centre de gestion des contrats, accords commerciaux et signatures

Version : 1.0  
Statut : S1 — conception documentaire  
Branche : `architecture/universal-core-plan`  
Périmètre : spécification uniquement. Aucun service de signature, coffre documentaire, connecteur, modèle de contrat, workflow ou écran n'est activé.

## 1. Objectif

Centraliser la préparation, la négociation, la validation, la signature, l'exécution, le renouvellement et l'archivage des engagements de l'entreprise. Le centre doit couvrir les relations avec clients, fournisseurs, transporteurs, sous-traitants, partenaires, prestataires et collaborateurs lorsque le contexte contractuel le permet.

Il doit relier les contrats aux opérations réelles : devis, commandes, achats, livraisons, factures, paiements, assurances, documents et litiges. Il ne remplace ni un avocat, ni un notaire, ni une autorité de certification, ni une vérification juridique locale.

## 2. Principes non négociables

- Un document généré par IA est un brouillon, jamais une validation juridique.
- Aucun contrat n'est réputé signé, accepté ou en vigueur sans preuve appropriée.
- Aucun envoi pour signature, engagement, modification de clause, renouvellement ou résiliation n'est effectué sans permission et validation applicables.
- L'identité, la capacité et le pouvoir du signataire doivent être vérifiés selon le risque et le pays.
- La version présentée, la version signée et la preuve de signature doivent être liées et immuables.
- Les dates, montants, devises, parties, annexes et obligations ne sont jamais complétés par supposition.
- Les règles de validité, signature électronique, conservation et preuve varient selon le pays et le type d'acte ; elles doivent être confirmées par une source compétente.
- Isolation stricte par entreprise/espace, moindre privilège, journal d'audit et conservation maîtrisée.

## 3. Périmètre fonctionnel

### 3.1 Référentiel des contrats

Fiche contractuelle : identifiant interne, type, objet, parties, représentants, pays/juridiction déclarés, devise, valeur, dates, durée, renouvellement, statut, propriétaire interne, niveau de confidentialité, liens vers pièces, obligations et risques.

Types initiaux : contrat client, prestation de services, transport, sous-traitance, achat/approvisionnement, distribution, partenariat, confidentialité/NDA, bail ou location, maintenance, assurance, accord-cadre, avenant, protocole d'accord et autres modèles configurables.

### 3.2 Cycle de vie

États indicatifs : brouillon, en revue interne, en négociation, en validation juridique, approuvé pour signature, envoyé, partiellement signé, signé par toutes les parties, actif, suspendu, expiré, renouvellement à examiner, résilié, contesté, archivé, annulé.

Les transitions sont contrôlées par rôle et événement vérifiable. Un statut « envoyé » ne signifie pas « signé ». Une signature partielle ne doit pas activer les obligations nécessitant l'accord de toutes les parties.

### 3.3 Préparation et négociation

- Modèles approuvés et versionnés par pays, langue, activité et type de contrat.
- Champs variables strictement identifiés et validés.
- Comparaison des versions et suivi des modifications de clauses.
- Commentaires internes séparés des échanges externes.
- Registre des propositions, contre-propositions, concessions et décisions.
- Tableau des points ouverts : prix, devise, Incoterm, quantité, qualité, délais, livraison, assurance, pénalités, responsabilité, confidentialité, force majeure, règlement des différends et résiliation.
- Export de brouillon clairement marqué « projet non signé ».

L'IA peut résumer, repérer les différences, extraire les obligations et préparer des propositions. Elle doit citer la clause/page/version source, signaler les ambiguïtés et s'abstenir si le document est illisible ou incomplet.

### 3.4 Validation interne

Circuit configurable : responsable métier, achats/ventes, finance, conformité/sécurité, direction et conseil juridique selon le montant, le risque, le pays et le type d'engagement.

Séparation des tâches : le rédacteur ne peut pas s'auto-attribuer toutes les approbations. Les seuils et délégations sont configurés par entreprise. Toute dérogation exige motif, identité, date et piste d'audit.

### 3.5 Signature et preuve

Prévoir une couche d'adaptation à des prestataires de signature, sans choisir ni activer un fournisseur à ce stade.

Exigences à étudier pour chaque pays et fournisseur : identité du signataire, consentement, authentification, intégrité du document, horodatage, journal de preuve, certificat éventuel, localisation/conservation, export de la preuve, disponibilité, frais, sous-traitants et conformité locale.

Conserver séparément :
- la version exacte soumise à signature ;
- l'identité et le rôle déclarés des signataires ;
- les événements de signature et leurs horodatages ;
- le certificat ou dossier de preuve fourni ;
- le document final signé et son empreinte cryptographique ;
- les éventuels refus, expirations, annulations et révocations.

Ne pas assimiler un clic, une image de signature collée, un courriel ou un statut renvoyé par webhook à une signature juridiquement valable sans évaluation adaptée. Les webhooks doivent être authentifiés, idempotents et protégés contre le rejeu.

### 3.6 Obligations et échéances

Extraire et suivre les obligations : livrables, volumes, qualité, prix, paiement, documents à fournir, assurances, confidentialité, niveaux de service, renouvellement, préavis, garanties et pénalités.

Chaque obligation contient la clause source, responsable, échéance, fréquence, preuve attendue, statut et niveau de confiance. Les rappels sont configurables. Une extraction IA doit être confirmée avant de devenir une échéance officielle.

### 3.7 Renouvellement, avenants et résiliation

Alertes avant échéance selon préavis contractuel ; analyse des renouvellements automatiques ; préparation d'avenants liés au contrat d'origine ; historique des versions ; checklist de résiliation et clôture des obligations.

Aucun renouvellement, avenant, notification formelle ou résiliation n'est envoyé automatiquement sans validation explicite.

## 4. Contrôles métier et prévention des litiges

- Détecter les contrats sans pièce signée attendue, les signatures manquantes et les versions divergentes.
- Comparer les prix, quantités, délais et conditions aux devis, commandes et factures liés.
- Détecter les obligations échues sans preuve de réalisation.
- Signaler les clauses absentes ou incohérentes selon une checklist approuvée, sans conclure automatiquement à l'illégalité.
- Distinguer fait, alerte, interprétation IA et avis juridique confirmé.
- En cas de litige, préserver les versions, communications, preuves, événements et décisions sans altérer les originaux.

## 5. Agents IA et autorisations

Agents envisagés : préparateur de contrat, lecteur/extracteur de clauses, comparateur de versions, contrôleur des obligations, assistant de négociation, gestionnaire d'échéances et auditeur documentaire.

Niveaux :
- A0 : lecture autorisée et résumé.
- A1 : analyse et recommandations sourcées.
- A2 : préparation de brouillons et tâches à soumettre.
- A3 : exécution limitée uniquement pour des actions préalablement autorisées, non sensibles et contrôlées.

Par défaut, l'agent ne peut ni envoyer un contrat, ni accepter une clause, ni signer, ni modifier les coordonnées bancaires, ni engager financièrement l'entreprise, ni résilier un accord. Les permissions sont limitées par entreprise, utilisateur, dossier, document, action, durée et plafond. Révocation immédiate et journalisation obligatoires.

## 6. Modèle de données conceptuel

Entités à concevoir après validation : contract, contract_party, contract_contact, contract_version, contract_clause, contract_review, contract_approval, signature_request, signature_event, signature_evidence, contract_obligation, contract_milestone, contract_alert, contract_amendment, contract_dispute, contract_linked_record, contract_audit_event.

Chaque entité métier porte un workspace/tenant. Les relations inter-modules sont contrôlées côté serveur. Les documents sont conservés dans un stockage privé avec accès temporaire, contrôle d'autorisation à chaque ouverture et journalisation des téléchargements.

Aucune table ou migration n'est créée par cette spécification.

## 7. Intégrations

- CRM : clients, prospects, contacts et historique.
- Fournisseurs/achats : consultations, commandes, conditions et évaluations.
- Opportunités commerciales : accords de distribution, partenariats et offres.
- Logistique : ordres de transport, missions, preuves de livraison et réclamations.
- Finance : échéanciers, factures, rapprochements et pénalités.
- Documents : originaux, annexes, OCR, versions et preuves.
- Agents IA : préparation, analyse et suivi sous permissions.
- Supervision : incidents, échéances, intégrité, coûts et disponibilité.

## 8. Sécurité, confidentialité et conformité

RBAC et contrôle d'accès au niveau des ressources ; RLS comme défense supplémentaire ; chiffrement en transit et au repos ; secrets côté serveur ; liens de téléchargement temporaires ; journalisation sans exposer les contenus sensibles ; politique de conservation par catégorie et juridiction ; export et suppression contrôlés sous réserve des obligations de conservation.

Les données contractuelles peuvent être hautement confidentielles. Les modèles IA et fournisseurs de signature doivent être évalués sur la réutilisation des données, la résidence, les sous-traitants, les durées de conservation et les mécanismes de suppression.

## 9. Indicateurs et supervision

Contrats par statut/type/pays ; valeur contractuelle avec devise explicite ; signatures en attente ; délais de validation ; obligations à échéance ; renouvellements à examiner ; versions en conflit ; pièces manquantes ; incidents de signature ; coûts fournisseurs. Les indicateurs ne mélangent pas des devises sans conversion datée et sourcée.

## 10. Critères d'acceptation

1. Un utilisateur d'une entreprise ne peut lire ou modifier les contrats d'une autre.
2. Une version signée reste consultable et son empreinte vérifiable.
3. Une version modifiée après signature crée une nouvelle version/avenant, sans écraser l'original.
4. Une signature partielle n'est pas affichée comme contrat pleinement signé.
5. Une alerte d'échéance renvoie à la clause et à la version source.
6. Une extraction IA non confirmée reste une suggestion.
7. Un utilisateur sans droit ne peut approuver, envoyer, signer ou résilier.
8. Un événement de signature rejoué ne crée pas de doublon.
9. Un refus ou une annulation conserve son historique.
10. Les actions et consultations sensibles sont auditables.
11. Les tests couvrent les permissions, l'isolation, les erreurs de fournisseur, les événements dupliqués et la restauration.
12. Aucune intégration réelle n'est déclarée fonctionnelle avant tests dans un environnement fournisseur de test.

## 11. Livraison progressive

- Phase 1 : registre, dépôt documentaire, versions, statuts et échéances manuelles.
- Phase 2 : modèles, validation interne et comparaison des versions.
- Phase 3 : extraction assistée des clauses et obligations avec confirmation humaine.
- Phase 4 : évaluation d'un prestataire de signature par pays, puis pilote limité.
- Phase 5 : intégrations CRM/achats/finance/logistique et agents IA sous permissions.
- Phase 6 : rapports, indicateurs, audit renforcé et extension multi-pays.

Chaque phase suit conception, développement, tests réellement exécutés, validation et activation progressive.

## 12. Dépendances et blocages

Dépendances : socle multi-tenant et rôles, coffre documentaire privé, journal d'audit, moteur de permissions, notifications, supervision et politique de conservation.

La porte G0 reste obligatoire avant toute migration, écriture en base ou opération sensible : sauvegarde complète et vérifiée de la base LogiControl AI, de son Storage, de la base LogiControl-Test et de son Storage ; intégrité et faisabilité de restauration documentées.

## 13. Statut réel

**S1 — conception documentaire uniquement.** Ce fichier décrit une cible d'architecture. Aucun registre de contrats, modèle, workflow, connecteur de signature, agent, notification, table ou interface n'est déclaré implémenté ou actif. Aucun test n'est déclaré exécuté. Aucune base n'a été modifiée et aucun déploiement n'est effectué par cette livraison.
