# Architecture — Centre d'intelligence financière et de simulation commerciale

## 1. Objectif

Créer un centre de simulation qui aide une entreprise à comprendre le coût complet, les besoins de trésorerie, les marges et les risques financiers d'une opération avant de prendre un engagement commercial.

Le centre doit couvrir les opérations d'importation, d'exportation, de transport, d'approvisionnement, de distribution et, à terme, les autres activités prises en charge par LogiControl AI.

Il s'agit d'un outil d'aide à la décision. Les résultats sont des calculs fondés sur des données, hypothèses et sources explicitement affichées ; ils ne constituent ni une garantie de rentabilité, ni un conseil fiscal, juridique, comptable ou financier personnalisé.

## 2. Principes fondamentaux

- Ne jamais inventer un prix, un taux de change, un droit de douane, une taxe, un tarif de transport, un délai ou une marge.
- Distinguer les données saisies par l'entreprise, les données issues d'une source officielle, les offres fournisseurs, les estimations et les hypothèses de simulation.
- Conserver la devise, l'unité, la période, le pays, la date d'effet, la source et le statut de vérification de chaque donnée financière.
- Afficher les formules et permettre à l'utilisateur de comprendre et reproduire chaque résultat.
- Séparer montant HT, taxes, montant TTC, coûts récupérables ou non récupérables selon les règles applicables, sans supposer automatiquement qu'une taxe est récupérable.
- Ne pas assimiler chiffre d'affaires, marge, bénéfice comptable et trésorerie disponible.
- Arrondir uniquement à l'affichage ; conserver une précision interne adaptée aux calculs monétaires.
- Signaler les données manquantes, incohérentes, expirées ou non vérifiées avant de présenter une simulation comme exploitable.

## 3. Périmètre des simulations

### 3.1 Importation

Construire une simulation par expédition ou dossier comprenant, selon les données disponibles :

- Prix d'achat des marchandises et devise de facturation.
- Quantités, unités, poids, volume, emballage et valeur déclarée.
- Transport intérieur au pays fournisseur.
- Frais d'origine, manutention, formalités et chargement.
- Fret maritime, aérien ou routier.
- Assurance et frais liés à la couverture.
- Frais portuaires, aéroportuaires, terminaux, manutention et stockage.
- Droits de douane, taxes, prélèvements et frais réglementaires applicables.
- Honoraires de transit, inspection, certification et documentation.
- Transport au pays de destination, livraison et déchargement.
- Frais bancaires, commissions de paiement, change et financement.
- Coûts de retard, surestaries, détention et immobilisation uniquement si les données sont disponibles.
- Pertes, casse, avaries ou provisions clairement identifiées comme hypothèses.

Le système doit afficher les postes inclus, exclus, inconnus et estimés. Les bases taxables et taux dépendent du pays, du régime, de la classification et des règles en vigueur : ils doivent être sourcés et validés, jamais généralisés à tous les dossiers.

### 3.2 Exportation

Prévoir les postes pertinents :

- Coût d'achat ou de production.
- Préparation, tri, transformation, emballage et étiquetage.
- Contrôles qualité, certificats et formalités.
- Transport intérieur jusqu'au point d'embarquement.
- Manutention, stockage, fret et assurance selon l'Incoterm.
- Commission d'intermédiaire, frais bancaires et coûts de paiement.
- Coûts de financement et de trésorerie.
- Transport et obligations restant à la charge du vendeur selon l'Incoterm convenu.
- Coûts de conformité, inspection et documentation.
- Risques de change, de retard, de perte ou de non-paiement.

Le système doit rappeler que l'Incoterm, son édition et le lieu nommé influencent la répartition des coûts, risques et obligations. Il ne doit pas déduire un Incoterm d'une simple route ou d'un pays.

### 3.3 Transport et logistique

- Coût par mission, camion, trajet, tonne, palette, conteneur, kilomètre ou unité définie.
- Carburant, péages, chauffeur, entretien, pneus, assurance, frais de route, manutention et sous-traitance.
- Coûts fixes et variables clairement séparés.
- Taux de remplissage, kilomètres à vide et trajets retour lorsque les données existent.
- Coût réel comparé au budget, au devis et au coût historique comparable.
- Calcul des écarts et identification des postes responsables.

### 3.4 Distribution et commerce

- Prix d'achat et coût d'approvisionnement.
- Coûts d'entrée, stockage, manutention et livraison.
- Remises, commissions, retours, pertes et frais de vente.
- Prix de vente HT/TTC selon les règles validées.
- Marge brute, contribution et seuil de rentabilité selon les définitions affichées.
- Rentabilité par produit, client, commande, canal ou période.

## 4. Moteur de calcul et conventions

Le moteur doit être déterministe, testé et indépendant de l'interface.

Chaque simulation conserve :
- devise de base et devises des transactions ;
- taux de conversion, source, date/heure, sens de cotation et éventuels frais ;
- unités et conversions utilisées ;
- formules et version du moteur ;
- données d'entrée, hypothèses et pièces justificatives ;
- résultat, arrondis, avertissements et auteur ;
- version du scénario et historique des modifications.

Exemples de formules conceptuelles, à adapter aux règles et données du dossier :

- Coût total estimé = somme des postes de coûts retenus, après conversion documentée dans la devise de référence.
- Coût unitaire rendu = coût total affecté / quantité exploitable retenue.
- Marge brute estimée = chiffre d'affaires net estimé − coût des marchandises vendues retenu.
- Taux de marge = marge brute / coût de revient × 100, si le coût de revient est positif.
- Taux de marque = marge brute / chiffre d'affaires net × 100, si le chiffre d'affaires net est positif.
- Besoin de trésorerie = décaissements à financer − encaissements effectivement disponibles sur la période considérée.
- Seuil de rentabilité simplifié = coûts fixes / taux de marge sur coûts variables, uniquement si les hypothèses du modèle sont adaptées.

L'application doit définir précisément les coûts inclus dans chaque indicateur. Elle ne doit pas mélanger taux de marge et taux de marque.

## 5. Incoterms, douane et fiscalité

- Enregistrer l'Incoterm, l'édition et le lieu nommé fournis par les parties.
- Afficher une répartition indicative des responsabilités et postes de coûts, avec avertissement de validation contractuelle.
- Relier les calculs douaniers au pays, à la date, au régime, à l'origine, à la destination et à la classification tarifaire validée.
- Un code SH/HS suggéré par l'IA reste une proposition à confirmer ; il ne vaut pas classement officiel.
- Les taux de droits et taxes doivent provenir d'une source officielle ou d'un fournisseur fiable autorisé, avec date de validité.
- Distinguer les taxes collectées, dues, éventuellement récupérables et non récupérables uniquement lorsque le traitement est confirmé pour l'entreprise et l'opération.
- Prévoir une validation par un déclarant en douane, transitaire, comptable ou professionnel compétent lorsque le traitement dépend d'une interprétation réglementaire.
- Ne jamais calculer une obligation fiscale à partir d'un taux générique sans preuve de son applicabilité.

## 6. Comparaison de scénarios

Permettre de dupliquer un scénario de référence puis de comparer des variantes, par exemple :

- fournisseur A contre fournisseur B ;
- transport maritime contre transport routier ou aérien ;
- plusieurs ports, corridors ou prestataires ;
- différents Incoterms proposés ;
- hausse ou baisse du carburant ;
- variation du taux de change ;
- changement du prix d'achat ou du prix de vente ;
- hausse de fret, frais portuaires ou délais ;
- variation des quantités, du taux de remplissage ou des pertes ;
- paiement comptant, acompte ou délai fournisseur, selon les conditions réelles.

Pour chaque variante, afficher les modifications apportées, leur source, les indicateurs recalculés et l'écart par rapport au scénario de référence. Les scénarios hypothétiques doivent rester visiblement marqués comme tels.

## 7. Analyse de sensibilité et risques

- Mesurer l'effet d'une variation d'un paramètre sur le coût unitaire, la marge, le besoin de trésorerie et le seuil de rentabilité.
- Identifier les variables qui influencent le plus le résultat.
- Proposer des scénarios prudent, central et favorable uniquement si leurs hypothèses sont explicites et modifiables.
- Afficher les seuils à partir desquels une opération devient déficitaire ou dépasse un budget.
- Relier les risques de retard, de change, de prix, de paiement, de conformité et de transport au Centre de gestion des risques.
- Ne pas présenter une probabilité ou une prévision comme certaine sans méthode et données suffisantes.

## 8. Trésorerie et calendrier des flux

Prévoir une chronologie des encaissements et décaissements :

- acomptes fournisseurs ;
- paiements à l'expédition ou à la livraison ;
- frais avant arrivée et frais à destination ;
- droits et taxes à régler ;
- délais de dédouanement et de stockage ;
- délais clients et conditions de règlement ;
- commissions et frais bancaires ;
- remboursements ou avoirs confirmés.

Calculer les besoins de financement par période, les pics de trésorerie et les décalages entre paiement et encaissement. Distinguer une facture émise d'un encaissement reçu et vérifié.

Les prévisions de trésorerie sont des scénarios, pas des soldes bancaires réels. Les soldes réels ne peuvent être affichés que depuis une source connectée et autorisée, avec date de synchronisation.

## 9. Tableau de bord financier

Vues prévues :
- coût estimé et coût réel ;
- coût total et coût unitaire ;
- prix de vente, chiffre d'affaires et marge ;
- taux de marge et taux de marque ;
- taxes et frais par catégorie ;
- écarts budget/réel ;
- besoin de trésorerie et calendrier des flux ;
- exposition au change ;
- rentabilité par produit, client, fournisseur, mission, corridor et période ;
- scénarios comparés et hypothèses sensibles.

Chaque indicateur doit afficher sa définition, sa période, sa devise et les données utilisées. Les vues doivent permettre de filtrer par société, établissement, dossier, client, fournisseur, pays, produit, véhicule et période lorsque ces dimensions existent.

## 10. Documents et preuves

Associer aux simulations :
- devis fournisseurs et transporteurs ;
- factures pro forma et commerciales ;
- packing lists ;
- contrats et commandes ;
- documents de transport ;
- déclarations et quittances douanières ;
- attestations d'assurance ;
- certificats et frais de conformité ;
- justificatifs de paiement et relevés importés par une source autorisée.

L'extraction par IA doit conserver le lien vers le document, les pages ou zones sources, la confiance et les corrections humaines. Une valeur extraite n'est pas réputée exacte tant qu'elle n'est pas validée selon le niveau de risque.

## 11. Agents IA spécialisés

- **Agent de préparation de simulation** : collecte les données autorisées et identifie les champs manquants.
- **Agent de contrôle des coûts** : repère les postes absents, doublons et incohérences.
- **Agent de change** : compare les devises et taux datés issus de sources autorisées.
- **Agent douane/fiscalité documentaire** : recherche les sources et exigences, sans rendre de décision officielle.
- **Agent de comparaison fournisseurs** : compare les devis sur une base homogène.
- **Agent de sensibilité** : construit des variantes explicites et calcule leurs effets.
- **Agent de trésorerie** : prépare un calendrier de flux à partir d'échéances vérifiées.
- **Agent de vérification** : contrôle les unités, formules, sources, dates et cohérence arithmétique.
- **Agent de rapport** : prépare un rapport lisible avec hypothèses, limites et pièces justificatives.

Les agents ne peuvent pas modifier un contrat, accepter un devis, fixer un prix, ordonner un paiement ou effectuer une opération bancaire sans délégation spécifique et approbation requise.

## 12. Intégrations avec les autres modules

- **Opportunités commerciales internationales** : convertir une piste en simulation de faisabilité.
- **Actualités et veille économique** : intégrer les changements de carburant, fret, prix, devises et réglementation avec source et date.
- **Gestion des risques** : partager les facteurs de risque et les alertes.
- **Documents intelligents** : récupérer les données validées de devis, factures, contrats et justificatifs.
- **Achats et fournisseurs** : comparer les propositions et suivre les coûts contractuels.
- **Opérations logistiques et flotte** : récupérer les kilomètres, consommations, missions et coûts réellement constatés.
- **Facturation et paiements** : rapprocher les factures, paiements confirmés et échéances, avec autorisations.
- **Supervision globale** : suivre les erreurs de calcul, versions, coûts IA, fraîcheur des données et événements sensibles.

Les échanges restent soumis à l'isolation des espaces de travail, au principe du moindre privilège et à la traçabilité.

## 13. Gouvernance, validation et sécurité

- Calculs monétaires exécutés côté serveur ou dans un moteur contrôlé, avec tests automatisés.
- Versionner les formules et conserver la version utilisée par chaque simulation.
- Journaliser les entrées, corrections, validations, exports et changements de scénario.
- Séparer les rôles de création, validation et approbation selon les règles de l'entreprise.
- Les hypothèses IA doivent être identifiées et validées par l'utilisateur avant leur utilisation comme données confirmées.
- Contrôler les droits d'accès aux données financières, documents, devis et marges.
- Ne jamais exposer les données financières d'une entreprise à une autre.
- Protéger les connecteurs et secrets ; ne jamais demander de mot de passe bancaire dans un prompt.
- Prévoir export, archivage, suppression et conservation selon les règles applicables.
- Toute action financière réelle reste soumise à une autorisation explicite, des limites et une confirmation humaine.

## 14. Critères d'acceptation

- Toute simulation peut être reproduite à partir de ses données, hypothèses et version de moteur.
- Chaque donnée externe affiche sa source, sa date et son statut de vérification.
- Les données manquantes sont signalées et ne sont pas remplacées par des chiffres inventés.
- Les montants multi-devises sont convertis avec un taux, un sens de cotation et une date identifiables.
- Les unités incompatibles ou conversions ambiguës bloquent ou avertissent le calcul.
- Les taxes ne sont pas considérées récupérables sans validation applicable.
- Les coûts inclus et exclus sont visibles.
- Les taux de marge et de marque sont calculés et nommés correctement.
- Les scénarios affichent les seules hypothèses qui changent et leurs effets.
- Les résultats restent isolés par entreprise et chaque modification est auditée.
- Aucun paiement, engagement, ordre bancaire ou changement contractuel n'est exécuté par une simple simulation.

## 15. Déploiement conceptuel par phases

- **Phase 1 — Modèle manuel contrôlé** : saisie des coûts, devises, quantités, hypothèses, formules simples et rapports explicables.
- **Phase 2 — Documents** : extraction assistée des factures, devis et pièces, avec validation humaine.
- **Phase 3 — Scénarios avancés** : comparaison, sensibilité, coûts logistiques et calendrier de trésorerie.
- **Phase 4 — Sources externes** : connecteurs officiels/licenciés pour taux, tarifs et données réglementaires, après étude de qualité, coût et licence.
- **Phase 5 — Intégration opérationnelle** : rapprochement budget/réel avec achats, flotte, facturation et comptabilité.
- **Phase 6 — Assistance IA déléguée** : préparation d'actions sous permissions explicites, avec approbation adaptée.

Chaque phase suit la gouvernance obligatoire : conception, développement, tests, validation et activation progressive.

## 16. État et portes de validation

**Statut actuel : S1 — conception documentaire uniquement.**

Ce document décrit l'architecture cible. Il ne signifie pas que le moteur de calcul, les tableaux de bord, les taux de change, les tarifs douaniers, les connecteurs bancaires, les flux de trésorerie, les agents ou les interfaces sont développés ou actifs.

Aucune donnée financière réelle n'est collectée par ce document. Aucune écriture en base, migration, connexion bancaire, paiement, modification de production ou déploiement n'est autorisé.

Avant toute opération sensible, la porte G0 reste obligatoire : sauvegardes complètes des deux bases de données et des deux espaces Storage, vérification de leur intégrité et documentation de la faisabilité de restauration.

**Aucun test d'implémentation n'est déclaré exécuté dans le cadre de ce document.**
