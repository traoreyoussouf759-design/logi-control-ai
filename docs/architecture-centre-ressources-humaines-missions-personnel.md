# Architecture — Centre de gestion des ressources humaines et des missions du personnel

- **Produit :** LogiControl AI
- **Statut :** S1 — conception documentaire uniquement
- **Périmètre initial :** Côte d'Ivoire et Afrique de l'Ouest, extensible à plusieurs pays.
- **Principe :** dossiers RH fiables, responsabilités claires, missions traçables et décisions humaines contrôlées.

## 1. Objectif

Centraliser les informations et processus nécessaires à la gestion du personnel : intégration, organisation, contrats, temps de travail, absences, affectations, missions, compétences, formations et départs. Les règles sont paramétrables selon le pays, le secteur, les obligations légales et les politiques internes validées.

## 2. Modules fonctionnels

### 2.1 Référentiel des collaborateurs
- Fiche professionnelle : identifiant interne, fonction, service, établissement, responsable, statut et dates utiles.
- Coordonnées professionnelles et contacts d'urgence, avec accès limité et finalité définie.
- Documents RH : contrats, avenants, attestations, autorisations, certificats et pièces pertinentes.
- Historique des affectations, changements de fonction, formations et habilitations.
- Statuts configurables : candidat, onboarding, actif, absence, suspension administrative, départ, archive.
- Distinction entre données obligatoires, facultatives et sensibles ; alertes de dossier incomplet sans conclure automatiquement à une non-conformité.

### 2.2 Organisation et effectifs
- Organigramme par entreprise, établissement, département, service et équipe.
- Postes, fiches de fonction, responsabilités, rattachements et remplacements.
- Effectifs prévus/réels, postes vacants et besoins de recrutement.
- Gestion des équipes terrain, transport, bureau et équipes temporaires.
- Historique daté des changements ; aucune modification passée ne doit être écrasée silencieusement.

### 2.3 Contrats et dossiers administratifs
- Référencement des contrats, dates, type déclaré, statut et documents associés.
- Alertes configurables pour échéances, renouvellements, périodes d'essai et pièces à actualiser, selon le droit applicable.
- Liaison avec le Centre contrats et signatures pour versions, validations et preuves.
- Contrôle de cohérence entre dossier, contrat et affectation ; divergences soumises à revue humaine.
- Aucune conclusion juridique automatique sans règles pays validées et source à jour.

### 2.4 Temps, présence et absences
- Calendriers, horaires, rotations, équipes, jours fériés et règles locales configurables.
- Saisie ou import des présences par des moyens autorisés.
- Demandes d'absence : congés, permissions, maladie déclarée, formation, mission et autres catégories configurées.
- Circuits de validation, soldes éventuels, justificatifs et historique des décisions.
- Corrections avec motif, auteur, date et valeur précédente.
- Aucun suivi clandestin, biométrique ou géographique par défaut. Tout dispositif doit être légal, proportionné, transparent et validé.

### 2.5 Missions et affectations
- Création d'une mission : objectif, client/projet, lieu, dates, responsable, participants et livrables.
- Affectation selon fonction, compétences documentées, disponibilité, habilitations, charge et contraintes déclarées.
- Ordres de mission, validations hiérarchiques, budget prévisionnel et centre de coût.
- Liaison avec le Centre voyages : transport, hébergement, restauration, services, itinéraires, réservations et justificatifs.
- Suivi des étapes, incidents, changements, dépenses et rapport de mission.
- Alertes sur chevauchements, indisponibilités, habilitations expirées ou dépassements budgétaires ; l'alerte ne remplace pas la décision du responsable.
- Frais et avances soumis aux règles financières et validations de l'entreprise.

### 2.6 Compétences, habilitations et formations
- Référentiel de compétences par métier et poste.
- Compétences déclarées, évaluées ou documentées, avec source et date.
- Habilitations, permis, autorisations de conduite et certifications avec échéances.
- Plans de formation, demandes, approbations, sessions, présence, coûts et attestations.
- Matrice des compétences requises par mission ; signalement des écarts avant affectation.
- L'IA peut suggérer une formation ou une correspondance, mais ne certifie jamais une qualification.

### 2.7 Recrutement et intégration
- Besoin, fiche de poste, approbation et préparation d'une publication.
- Suivi des candidatures, étapes, entretiens et évaluations structurées.
- Critères liés au poste, traçabilité et revue humaine ; pas de décision automatique fondée sur des attributs sensibles ou des proxys injustifiés.
- Parcours d'intégration : documents, accès, matériel, formation sécurité, responsable et échéances.
- Conservation limitée des candidatures non retenues selon les règles applicables.

### 2.8 Évaluation et développement
- Objectifs professionnels, entretiens, retours et plans de progression.
- Indicateurs contextualisés et vérifiables ; accès et contestation selon les règles applicables.
- Pas de classement opaque, de notation punitive automatique ni de décision disciplinaire générée par IA.
- Séparation entre faits vérifiés, appréciations, commentaires et décisions.

### 2.9 Paie et avantages — intégration contrôlée
- Préparation des éléments variables validés : présences, absences, primes, indemnités, heures supplémentaires et frais.
- Export contrôlé vers un logiciel de paie ou prestataire autorisé.
- Rapprochement des totaux et détection d'anomalies avant transmission.
- Paie, cotisations, retenues et déclarations selon le droit du pays, avec validation professionnelle.
- Aucun virement, paiement de salaire ou changement bancaire sur la seule base d'une extraction IA.

## 3. Workflows et séparation des responsabilités

Workflows configurables avec initiateur, approbateur, exécutant et contrôleur distincts lorsque le risque le justifie :
1. Création ou modification d'un dossier.
2. Recrutement et intégration.
3. Demande et approbation de congé ou absence.
4. Création, budget et approbation d'une mission.
5. Affectation à une mission.
6. Demande de déplacement et réservation via le Centre voyages.
7. Déclaration et validation des frais.
8. Renouvellement de contrat ou habilitation.
9. Formation et validation des acquis.
10. Départ, restitution des équipements et révocation des accès.

Un utilisateur ne peut approuver sa propre demande lorsque la séparation des tâches est exigée. Les délégations sont limitées dans le temps, journalisées et révocables.

## 4. Assistants et agents IA

Agents envisagés :
- **Assistant RH :** recherche dans les procédures autorisées et préparation de réponses.
- **Agent dossiers :** contrôle de complétude, classement et extraction avec provenance et confiance.
- **Agent planning :** détection des conflits d'horaires, absences et affectations.
- **Agent missions :** préparation d'ordres de mission et coordination avec le Centre voyages.
- **Agent compétences :** comparaison entre compétences documentées et exigences.
- **Agent formation :** suggestions de parcours et suivi des échéances.
- **Agent conformité :** veille documentaire avec pays, date et source.
- **Agent reporting :** synthèses autorisées sur effectifs, absences, formations, missions et coûts.

### Limites obligatoires
- L'IA ne recrute pas, ne licencie pas, ne sanctionne pas et ne décide pas seule d'une rémunération ou d'une évolution de carrière.
- Elle ne transmet pas la paie, ne verse pas de salaire et ne modifie pas les coordonnées bancaires sans contrôles indépendants.
- Elle ne contacte pas un candidat, un salarié ou un organisme externe sans autorisation applicable.
- Elle distingue données confirmées, déclarées, estimées et manquantes, avec source et date.
- Les permissions suivent la matrice universelle : identité, entreprise/espace, ressource, action, champ, autonomie, risque, limites, durée et contexte.
- Les accès agents sont limités, révocables, journalisés et vérifiés côté serveur. Aucun mot de passe n'est communiqué au modèle.

## 5. Confidentialité, sécurité et droits des personnes

- Cloisonnement multi-entreprise et multi-établissement, avec RLS et contrôles serveur.
- Rôles et périmètres : collaborateur, manager, RH, paie, direction, auditeur, administrateur technique.
- Accès au strict nécessaire : un manager ne voit pas automatiquement les données médicales, bancaires ou confidentielles.
- Chiffrement en transit et au repos, gestion sécurisée des secrets, masquage des journaux et limitation des exports.
- Journal d'audit append-only pour consultations sensibles, exports, modifications, validations et décisions.
- Conservation, archivage, rectification, export et suppression selon obligations applicables et litiges.
- Données de santé, handicap, biométrie, religion, opinions et autres données sensibles non collectées par défaut. Toute nécessité doit être encadrée juridiquement et techniquement.
- Pas d'utilisation des données personnelles pour entraîner un modèle externe sans base juridique, information et autorisation appropriées.
- Exports soumis au rôle, à la finalité et à la minimisation.

## 6. Tableaux de bord et indicateurs

- Effectif actif par établissement, service et fonction.
- Entrées, sorties, postes vacants et intégrations.
- Absences et congés, avec règles de confidentialité.
- Missions prévues, en cours, terminées et en retard.
- Conflits d'affectation et disponibilités.
- Habilitations et contrats à échéance.
- Formations planifiées et compétences à développer.
- Dépenses de mission et frais en attente.
- Qualité et complétude des dossiers.

Les indicateurs ne doivent pas servir à surveiller abusivement les personnes ni à tirer des conclusions individuelles sans contexte.

## 7. Intégrations

- Centre voyages et services aux voyageurs.
- Centre contrats, accords et signatures.
- Identités, rôles et accès.
- Projets, CRM, ventes, opérations et logistique.
- Achats, flotte, stocks et équipements.
- Finance, trésorerie, notes de frais et paiements.
- Documents, OCR, notifications et calendrier.
- Outils de paie/SIRH externes via connecteurs autorisés.
- Supervision, audit, sécurité et gestion des incidents.

Chaque connecteur doit être isolé, documenté, limité par scopes et testé. Aucune intégration n'est active par sa seule mention ici.

## 8. Modèle conceptuel — sans migration

Entités candidates à valider :
- employees, employee_contacts, employee_documents
- departments, positions, teams, employee_assignments
- employment_contract_references
- work_schedules, attendance_records, leave_requests
- missions, mission_participants, mission_approvals
- skills, employee_skills, certifications, training_records
- recruitment_requests, candidates, application_stages
- performance_cycles, professional_objectives
- expense_claims, payroll_export_batches
- hr_workflow_events, hr_audit_events

Ce sont des noms conceptuels, pas des tables existantes. Les clés incluront le périmètre de l'entreprise et, si nécessaire, l'établissement. Les accès et la conservation seront définis avant toute migration.

## 9. Paramétrage multi-pays

- Pays, devise, langue, fuseau horaire et calendrier des jours fériés.
- Types de contrats, congés, temps de travail, indemnités et documents selon règles locales.
- Sources juridiques officielles, date d'effet, date de consultation et version.
- Règles OHADA/SYSCOHADA uniquement dans les domaines pertinents ; ne pas les confondre avec le droit du travail national.
- Validation locale par un professionnel compétent avant activation des règles de paie, contrats, temps de travail et conservation.

## 10. Tests d'acceptation à prévoir

- Un utilisateur ne lit ni ne modifie aucun dossier d'une autre entreprise.
- Un manager ne voit que les informations nécessaires à son périmètre.
- Une demande sensible ne peut être auto-approuvée si la séparation des tâches est requise.
- Toute modification conserve auteur, date, motif et valeur précédente.
- Un conflit d'horaire ou une habilitation expirée génère une alerte explicable, sans décision automatique.
- Une mission approuvée transmet uniquement les données nécessaires au Centre voyages.
- Un agent ne peut agir hors scope ou après révocation.
- Les exports masquent les champs non autorisés.
- Les règles de conservation sont respectées.
- Les éléments de paie sont rapprochés et approuvés avant transmission.
- Les décisions de recrutement, sanction, rémunération et départ restent humaines et traçables.

Aucun de ces tests n'est déclaré exécuté à la création de ce document.

## 11. Déploiement progressif proposé

- **Phase A — cadrage :** pays pilote, obligations, rôles, données minimales et processus prioritaires.
- **Phase B — dossiers et organisation :** référentiel, organigramme, documents et audit.
- **Phase C — congés, temps et missions :** workflows et liaison au Centre voyages.
- **Phase D — compétences et formations :** habilitations et échéances.
- **Phase E — recrutement et reporting :** après revue des risques de biais et de confidentialité.
- **Phase F — intégrations paie/SIRH :** après validation juridique, sécurité, rapprochement et tests.
- Activation par entreprise et module avec feature flags, formation, support, retour arrière et désactivation.

## 12. Portes de sécurité et statut

- **G0 — sauvegardes obligatoires :** aucune écriture en base, migration, déploiement ou changement sensible avant sauvegarde complète et vérifiée des deux bases Supabase et des deux espaces Storage, contrôles d'intégrité et faisabilité de restauration documentée.
- **G1–G6 :** conception, développement, tests, validation, activation progressive et supervision selon la gouvernance universelle.
- **Statut actuel : S1 — conception documentaire uniquement.** Aucun écran RH, table, migration, connecteur, agent, workflow, automatisation ou traitement de données personnelles n'est activé.
- Aucun test applicatif ou de sécurité n'est déclaré exécuté.
- Cette architecture n'est pas un avis juridique ni une validation de conformité. Les règles applicables doivent être vérifiées pays par pays avant toute collecte ou activation.

## 13. Décisions restant à prendre

1. Choisir le pays et le type d'entreprise du pilote.
2. Définir le premier périmètre : dossiers RH, congés ou missions.
3. Définir les rôles et circuits d'approbation.
4. Identifier les logiciels RH/paie existants à intégrer.
5. Faire valider les règles locales de protection des données et de droit du travail.
