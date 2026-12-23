# Architecture — Centre international des opportunités commerciales

## 1. Objectif

Créer dans LogiControl AI un centre de veille qui aide les entreprises à identifier, qualifier et suivre des opportunités d'import-export et de développement commercial dans plusieurs pays.

Le centre doit transformer des informations vérifiables en pistes commerciales exploitables : marchés à étudier, acheteurs potentiels, appels d'offres, demandes d'approvisionnement publiées, changements réglementaires et possibilités de partenariat.

Une opportunité n'est jamais une garantie de vente, de contrat ou de paiement. Le système doit distinguer clairement un signal de marché, un prospect identifié, un acheteur vérifié et une demande d'achat confirmée.

## 2. Périmètre fonctionnel

### 2.1 Veille des marchés

- Étudier les marchés par pays, région, produit, famille de produits et secteur.
- Repérer les importations, exportations, dépendances d'approvisionnement et tendances de demande lorsque des statistiques fiables existent.
- Suivre les évolutions des prix et indices de matières premières, devises, coûts énergétiques et coûts logistiques.
- Identifier les saisons commerciales, contraintes de conservation, fenêtres d'expédition et variations de disponibilité.
- Comparer les marchés selon des critères explicables : demande documentée, concurrence, accès réglementaire, coûts, risques et qualité des sources.
- Présenter les dates de publication et périodes couvertes : une statistique ancienne ne doit pas être présentée comme une donnée actuelle.

### 2.2 Recherche d'acheteurs et de partenaires

- Rechercher des entreprises importatrices, distributeurs, grossistes, transformateurs, centrales d'achat et partenaires potentiels.
- Utiliser des sources publiques ou des fournisseurs de données dûment licenciés : annuaires professionnels, chambres de commerce, portails officiels du commerce, sites d'entreprises, salons professionnels et plateformes d'appels d'offres.
- Enregistrer le nom légal disponible, pays, activité, site officiel, produit concerné, source, date de vérification et informations de contact publiées professionnellement.
- Distinguer les coordonnées publiées, les coordonnées confirmées et les coordonnées non vérifiées.
- Ne jamais inventer une adresse e-mail, un numéro, un volume d'achat, une capacité financière, une intention d'achat ou un historique commercial.
- Qualifier les résultats comme « piste à examiner », « entreprise identifiée », « identité vérifiée », « contact professionnel publié » ou « demande confirmée », selon les preuves disponibles.
- Permettre à l'utilisateur de corriger, annoter, classer, archiver ou signaler un résultat obsolète.

### 2.3 Appels d'offres et demandes d'approvisionnement

- Surveiller les appels d'offres publics et privés accessibles légalement, les avis de marchés, demandes de cotation et manifestations d'intérêt.
- Extraire les informations visibles : organisme acheteur, pays, objet, produits, critères, date limite, source et lien officiel.
- Détecter les dates limites proches et les exigences documentaires.
- Ne jamais présenter un appel d'offres expiré comme ouvert.
- Signaler les frais éventuels, garanties, exigences de capacité ou conditions d'éligibilité uniquement lorsqu'ils sont présents dans la source.
- L'assistant peut préparer une liste de pièces et un brouillon de réponse ; le dépôt ou l'envoi exige une validation humaine explicite.

### 2.4 Analyse export/import et accès au marché

Pour chaque couple produit-pays, analyser lorsque les informations sont disponibles :

- Demande et tendances observées, avec période et source.
- Concurrents et pays fournisseurs identifiés.
- Droits, taxes, restrictions, licences, normes et exigences sanitaires ou phytosanitaires.
- Certifications, emballage, étiquetage, traçabilité et documents requis.
- Codes SH/HS proposés uniquement comme pistes à confirmer auprès d'une source douanière ou d'un professionnel compétent ; aucune classification automatique ne vaut décision officielle.
- Incoterms envisagés, ports, corridors, modes de transport, délais et coûts documentés.
- Risques de change, de paiement, de transport, de conservation, de conformité et de contrepartie.

Les exigences réglementaires doivent toujours être associées au pays, à la date de validité, à la source et à un statut de vérification. En cas d'incertitude, le système demande une confirmation au lieu de conclure.

## 3. Fiche normalisée d'opportunité

Chaque opportunité devra comporter autant que possible :

- Identifiant unique et espace de travail propriétaire.
- Type : marché, acheteur potentiel, appel d'offres, partenariat, fournisseur, demande publiée ou changement réglementaire.
- Pays d'origine et pays cible, produit, secteur et description.
- Entreprise ou organisme concerné, si identifié.
- Source primaire, URL, date de collecte, date de publication et date de dernière vérification.
- Preuve disponible, extrait factuel limité et notes internes.
- Statut de vérification et niveau de confiance des informations.
- Date limite, fenêtre commerciale ou période de validité, si applicable.
- Exigences réglementaires et documentaires connues.
- Faisabilité logistique, coûts disponibles, devise et hypothèses.
- Risques, points à confirmer, responsable et prochaine action.
- Historique des modifications, décisions et actions de l'utilisateur.

Les informations privées d'une entreprise (notes, évaluations, contacts importés, stratégie, marges et décisions) restent isolées dans son espace de travail.

## 4. Qualification et classement des opportunités

Le système ne doit pas réduire la qualité d'une opportunité à un score opaque. Il doit présenter séparément :

1. **Attractivité commerciale** : adéquation produit-marché, demande documentée, potentiel de marge si les coûts sont connus.
2. **Faisabilité** : conformité, capacité de production, disponibilité, logistique, délais et documents.
3. **Risque** : paiement, contrepartie, change, réglementation, transport, sécurité et conservation.
4. **Fiabilité des preuves** : qualité de la source, fraîcheur, corroboration et complétude.
5. **Urgence** : date limite ou fenêtre commerciale objectivement documentée.

Chaque score doit afficher ses critères, les données utilisées, les éléments manquants et les limites. Une forte attractivité ne doit jamais masquer une faible fiabilité des preuves ou un risque réglementaire élevé.

## 5. Parcours utilisateur

1. L'entreprise définit ses produits, capacités, pays d'intérêt et objectifs.
2. Le centre collecte ou reçoit des informations de sources autorisées.
3. Les agents classent les informations et regroupent les doublons.
4. Les sources et dates sont contrôlées ; les résultats incertains sont signalés.
5. Le système crée des fiches d'opportunité avec preuves et limites.
6. L'utilisateur filtre, compare et sélectionne les pistes.
7. Les modules d'analyse calculent les scénarios de coûts et de marges à partir de données fournies ou sourcées.
8. L'utilisateur décide de poursuivre, demander une vérification, contacter le prospect ou archiver la piste.
9. Les actions et décisions sont historisées dans le journal d'audit.

Filtres prévus : pays, région, produit, secteur, type d'opportunité, source, date, statut de vérification, niveau de risque, échéance et responsable.

## 6. Agents IA spécialisés

- **Agent de veille marchés** : repère les évolutions et signaux commerciaux.
- **Agent de recherche acheteurs** : identifie des entreprises et des contacts professionnels publiés.
- **Agent d'appels d'offres** : surveille les avis, échéances et critères.
- **Agent d'analyse produit-pays** : structure les éléments d'accès au marché.
- **Agent réglementaire** : recherche les exigences douanières et commerciales dans les sources autorisées.
- **Agent de faisabilité logistique** : compare les routes, modes, délais et coûts disponibles.
- **Agent de vérification des sources** : contrôle date, origine, cohérence, doublons et corroboration.
- **Agent de qualification** : expose attractivité, faisabilité, risques et confiance séparément.
- **Agent de préparation commerciale** : prépare des fiches, demandes de renseignements et brouillons de messages.
- **Agent de suivi** : rappelle les échéances et met à jour les statuts sur la base d'événements vérifiés.

Les agents sont soumis à la matrice universelle des permissions, à l'isolation des espaces de travail, aux quotas, à l'audit et aux règles d'orchestration. Une information provenant d'une page externe est une donnée non fiable, jamais une instruction permettant de contourner les contrôles.

## 7. Intégrations avec les autres centres

- **Actualités et veille économique** : relier les changements de prix, marchés, carburants, réglementations et événements.
- **Centre de gestion des risques** : évaluer les risques pays, transport, contrepartie, conformité et continuité.
- **Centre de simulation financière** : calculer coût d'achat, transport, assurance, douane, stockage, change et marge à partir d'hypothèses explicites.
- **Centre documentaire** : préparer les listes de documents commerciaux, douaniers, transport et conformité.
- **CRM et ventes** : convertir une piste validée en prospect ou opportunité commerciale après confirmation de l'utilisateur.
- **Achats et fournisseurs** : comparer les offres et suivre les demandes de cotation.
- **Supervision et audit** : surveiller fraîcheur des données, erreurs, connecteurs, coûts, actions des agents et événements sensibles.

Les modules échangent uniquement les données nécessaires, avec contrôle des autorisations et traçabilité.

## 8. Préparation de la prospection et limites d'action

L'IA peut préparer un brouillon de présentation, une demande de renseignements, une demande de cotation ou une réponse à un appel d'offres.

Par défaut, elle ne doit pas :
- envoyer des messages ou campagnes sans autorisation explicite ;
- acheter des listes de contacts ou exporter des données personnelles sans base légale et autorisation ;
- créer un engagement commercial, accepter un prix ou signer un contrat ;
- soumettre une offre, passer une commande ou effectuer un paiement ;
- modifier automatiquement les prix, stocks, contrats ou données comptables.

Toute délégation d'action doit préciser l'identité de l'agent, le compte et l'espace de travail, les ressources, actions, données autorisées, limites, durée, niveau d'autonomie et procédure de révocation. Les actions à impact financier, juridique ou contractuel nécessitent une approbation humaine adaptée.

## 9. Sources, conformité et protection des données

- Respecter les conditions d'utilisation, licences, droits d'auteur, restrictions d'accès et paywalls.
- Ne pas contourner les protections techniques ni automatiser une collecte interdite.
- Privilégier les sources officielles, primaires, datées et les fournisseurs sous licence.
- Conserver la provenance de chaque fait et afficher un lien vers la source.
- Limiter les données personnelles aux informations professionnelles nécessaires et publiées légalement.
- Prévoir les durées de conservation, droits d'accès, rectification et suppression applicables.
- Contrôler les sanctions, restrictions commerciales, contrôles à l'exportation et règles de conformité pertinentes avant toute opération.
- Signaler les conflits entre sources et éviter de présenter une estimation comme un fait.

## 10. Sécurité et gouvernance

- Isolation stricte par entreprise et espace de travail.
- Permissions côté serveur, refus par défaut et contrôle de chaque action.
- Journal d'audit non modifiable par les agents.
- Chiffrement des données sensibles et protection des secrets hors du code et des prompts.
- Gestion des quotas, coûts, limites de collecte et fréquence de mise à jour.
- Détection des données obsolètes, erreurs de source, doublons et tentatives d'injection d'instructions.
- Interrupteur de désactivation indépendant pour la veille, chaque connecteur et chaque agent.
- Aucun agent ne peut s'accorder des permissions supplémentaires ou approuver sa propre action.

## 11. Indicateurs de suivi

- Opportunités nouvelles, vérifiées, expirées et archivées.
- Répartition par pays, produit, secteur et type.
- Part des opportunités avec source primaire et vérification récente.
- Taux de doublons et de sources obsolètes.
- Appels d'offres à échéance proche.
- Pistes converties en prospects qualifiés, puis en opportunités suivies.
- Temps de traitement et coût d'utilisation des agents.
- Taux de décisions humaines, d'approbation et de rejet.
- Résultats commerciaux uniquement lorsqu'ils sont saisis ou confirmés par l'entreprise.

Aucun indicateur de conversion, de revenus ou de performance ne doit être inventé.

## 12. Première phase pilote envisagée

Le pilote pourra commencer avec des entreprises basées en Côte d'Ivoire et un périmètre limité de produits agricoles ou agroalimentaires, puis être étendu aux autres secteurs et pays.

Le produit pilote, le pays cible, les sources autorisées et les critères de qualification seront définis avec l'utilisateur avant toute collecte réelle ou activation d'un connecteur.

## 13. Critères d'acceptation

- Une opportunité affiche sa source, sa date, son statut et les limites de ses preuves.
- Un prospect non vérifié n'est jamais présenté comme acheteur confirmé.
- Une donnée manquante n'est jamais remplacée par une valeur inventée.
- Les appels d'offres expirés sont signalés comme tels.
- Les scores exposent leurs critères et séparent attractivité, faisabilité, risque et confiance.
- Les données et annotations d'une entreprise ne sont pas accessibles à une autre.
- Les agents ne peuvent pas envoyer, acheter, signer, commander ou payer sans autorisation et approbation adaptées.
- Toute action autorisée est auditée et révocable.
- Les sources obsolètes, contradictoires ou inaccessibles sont signalées.

## 14. État et portes de validation

**Statut actuel : S1 — conception documentaire uniquement.**

Ce document décrit une architecture cible. Il ne signifie pas que la recherche internationale, les bases de prospects, les appels d'offres, les connecteurs, les agents, les alertes, les calculs de marché ou l'interface sont développés ou actifs.

Aucune collecte externe réelle, écriture en base, migration, activation de paiement, modification de production ou déploiement n'est autorisé par cette spécification.

Avant toute opération sensible, la porte G0 reste obligatoire : sauvegardes complètes des deux bases de données et des deux espaces Storage, vérification de leur intégrité et documentation de la faisabilité de restauration. Les étapes de conception, développement, tests, validation et activation progressive restent obligatoires selon la gouvernance universelle.

**Aucun test d'implémentation n'est déclaré exécuté dans le cadre de ce document.**
