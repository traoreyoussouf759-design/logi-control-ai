# Conception des flux commerciaux, financiers et de stock

**Statut :** conception fonctionnelle — avant développement  
**Branche :** `architecture/universal-core-plan`  
**Impact base de données :** aucun. Aucune migration ni modification Supabase dans ce document.

## 1. Objectif

Définir des flux cohérents entre CRM, ventes, achats, logistique, stocks, facturation, paiements et comptabilité.

Le système doit permettre de suivre chaque opération de son origine à sa clôture, sans confondre :
- une demande commerciale et une commande confirmée ;
- une livraison et une facture ;
- une facture et un paiement ;
- une réception physique et une facture fournisseur ;
- un mouvement de stock et une écriture comptable.

Chaque document doit garder son statut, ses liens avec les documents précédents et suivants, ses validations et son historique.

## 2. Principes généraux

1. Chaque document appartient à un workspace et, si nécessaire, est rattaché à une entité juridique et à un établissement.
2. Les numéros de documents suivent des séries configurables par type, entité juridique, établissement et exercice, selon les règles applicables.
3. Un document brouillon peut être modifié selon les permissions ; un document validé suit une procédure contrôlée de correction, d'annulation ou d'avoir.
4. Les documents validés conservent un instantané des tiers, adresses, articles, quantités, prix, devises, taxes et conditions appliquées.
5. Les statuts ne doivent pas être déduits uniquement de la présence d'un document lié.
6. Les actions sensibles sont autorisées côté serveur et journalisées.
7. Les modules facultatifs peuvent être absents : par exemple, une petite entreprise peut facturer un service sans gérer de stock.
8. Les événements métier importants peuvent déclencher des automatisations, mais une automatisation ne doit pas contourner les validations et permissions.

## 3. Cycle de vente

### 3.1 Prospect et opportunité

Le CRM suit le prospect, les contacts, les échanges, les besoins et les opportunités.

États possibles d'une opportunité :
- nouvelle ;
- qualifiée ;
- en proposition ;
- en négociation ;
- gagnée ;
- perdue ;
- abandonnée.

La conversion d'une opportunité en client ou en devis doit réutiliser la fiche tiers existante lorsqu'elle existe. Le système ne doit pas créer un doublon sans avertissement.

### 3.2 Devis

Le devis contient :
- tiers destinataire ;
- contacts et adresse concernés ;
- établissement émetteur ;
- lignes d'articles ou de services ;
- quantités et unités ;
- prix unitaires et remises ;
- taxes applicables ;
- devise et conditions de paiement ;
- date d'émission et date de validité ;
- conditions et notes ;
- statut et historique.

États proposés :
- brouillon ;
- en validation ;
- envoyé ;
- accepté ;
- refusé ;
- expiré ;
- annulé ;
- converti partiellement ou totalement en commande.

Un devis envoyé ne constitue pas encore une commande ferme. L'acceptation doit être enregistrée avec sa date, son origine et, si disponible, sa preuve.

### 3.3 Commande client

Une commande peut provenir d'un devis accepté ou être créée directement si le processus l'autorise.

États proposés :
- brouillon ;
- en attente d'approbation ;
- confirmée ;
- en préparation ;
- partiellement livrée ;
- livrée ;
- partiellement facturée ;
- facturée ;
- clôturée ;
- annulée.

La commande conserve les lignes et conditions convenues. Une modification après confirmation exige une permission et une trace, et peut nécessiter un avenant ou une nouvelle version selon les règles de l'entreprise.

### 3.4 Préparation et livraison

La préparation peut réserver des quantités disponibles, sans diminuer le stock physique tant qu'aucune sortie réelle n'a été validée.

Documents possibles :
- bon de préparation ;
- bon de livraison ;
- preuve de livraison ;
- ordre de transport ou mission logistique.

Une livraison partielle est autorisée si le processus le prévoit. Chaque livraison doit préciser les lignes et quantités réellement livrées, la date, le lieu, le responsable et les preuves éventuelles.

Le stock physique est diminué lors de la validation du mouvement de sortie correspondant, pas lors de la simple création du devis ou de la commande.

Pour les prestations, l'exécution peut être attestée par un rapport de service ou un bon d'intervention plutôt que par un mouvement de stock.

### 3.5 Facture client

Une facture peut être créée :
- depuis une commande ;
- depuis une ou plusieurs livraisons ;
- directement, pour les cas autorisés ;
- selon un échéancier ou une facturation périodique, dans une évolution dédiée.

États proposés :
- brouillon ;
- en validation ;
- validée / émise ;
- partiellement réglée ;
- réglée ;
- en retard ;
- contestée ;
- annulée selon procédure ;
- soldée par avoir ou autre traitement autorisé.

La facture émise conserve un instantané immuable des éléments fiscaux et commerciaux appliqués. Une erreur ne doit pas être corrigée en modifiant silencieusement une facture validée. Selon le cadre légal applicable, la correction passe par un avoir, une facture rectificative ou une procédure documentée.

### 3.6 Avoir client

Un avoir référence la facture ou les factures concernées et détaille les montants ou quantités corrigés.

Motifs possibles :
- retour de marchandise ;
- erreur de facturation ;
- remise accordée après facturation ;
- prestation non réalisée ;
- annulation autorisée.

Un avoir ne réintègre pas automatiquement des marchandises au stock : un retour physique doit être réceptionné et contrôlé par un mouvement distinct.

## 4. Cycle d'achat

### 4.1 Demande d'achat

Une demande peut provenir d'un service, d'un établissement, d'un besoin de stock ou d'un besoin opérationnel.

Elle précise :
- demandeur et service ;
- établissement ;
- articles/services et quantités ;
- justification ;
- date de besoin ;
- budget ou centre de coût, si disponible.

États proposés : brouillon, soumise, approuvée, refusée, convertie, annulée.

### 4.2 Consultation et commande fournisseur

Le système peut comparer plusieurs offres fournisseurs, avec conservation des conditions reçues et de la décision de sélection.

La commande fournisseur contient les articles/services, quantités, prix, devise, taxes, livraison attendue, adresse, conditions et approbations.

États proposés :
- brouillon ;
- en approbation ;
- approuvée ;
- envoyée ;
- partiellement reçue ;
- reçue ;
- partiellement facturée ;
- facturée ;
- clôturée ;
- annulée.

### 4.3 Réception

La réception physique est enregistrée indépendamment de la facture fournisseur.

Elle indique :
- commande d'origine ;
- articles et quantités reçus ;
- quantités refusées ou endommagées ;
- lots, séries ou dates de péremption lorsque requis ;
- emplacement de destination ;
- date et responsable ;
- pièces justificatives.

Une réception partielle est possible. Le stock augmente uniquement à la validation du mouvement de réception, selon les règles de contrôle et de qualité configurées.

### 4.4 Facture fournisseur et rapprochement

La facture fournisseur est rapprochée, lorsque possible, avec :
- commande fournisseur ;
- réception(s) ;
- prix, quantités et taxes.

Les écarts sont signalés : quantité facturée supérieure à la quantité reçue, prix différent, doublon de facture, devise inattendue, taxe incohérente ou référence inconnue.

Le système peut appliquer une tolérance paramétrable, mais ne doit pas approuver automatiquement un écart important. Les exceptions sont envoyées à une personne habilitée.

États proposés : reçue, à contrôler, approuvée, contestée, comptabilisée, partiellement payée, payée, annulée selon procédure.

## 5. Paiements, encaissements et caisse

### 5.1 Paiement et affectation

Un paiement est un événement financier distinct de la facture.

Il peut être :
- un encaissement client ;
- un décaissement fournisseur ;
- un acompte ;
- un remboursement ;
- un transfert interne entre comptes, selon le périmètre du module financier.

Moyens possibles : espèces, virement, chèque, carte, mobile money ou autre moyen configurable.

Un paiement comporte :
- montant et devise ;
- date effective ;
- moyen de paiement ;
- compte ou caisse concerné ;
- référence externe ;
- tiers concerné ;
- justificatif ;
- auteur et validation ;
- statut.

Un paiement peut être affecté à une ou plusieurs factures, et une facture peut recevoir plusieurs paiements. Les montants non affectés restent en crédit disponible ou en avance, selon une règle explicite.

### 5.2 Paiement partiel et solde

Le solde d'une facture est calculé à partir du montant exigible, des avoirs applicables et des paiements effectivement affectés et validés.

Les paiements en attente, rejetés ou annulés ne doivent pas réduire le solde dû.

Un paiement partiel donne un statut partiellement réglé. Une facture ne devient réglée que lorsque son solde exigible est nul selon les règles d'arrondi et de devise définies.

### 5.3 Caisse et rapprochement

Le module de caisse peut suivre :
- ouverture et clôture de caisse ;
- solde initial ;
- entrées et sorties ;
- justificatifs ;
- comptage physique ;
- écarts ;
- validation du responsable.

Le rapprochement bancaire compare les mouvements enregistrés aux relevés importés ou connectés. Les correspondances automatiques sont proposées, jamais considérées comme certaines sans critères fiables.

Les transferts entre caisses ou comptes doivent produire une sortie et une entrée liées, et ne doivent pas être comptés comme une dépense ou un revenu.

## 6. Stock et valorisation

### 6.1 Types de mouvements

- réception fournisseur ;
- sortie pour livraison client ;
- retour client ;
- retour fournisseur ;
- transfert entre emplacements ;
- ajustement d'inventaire ;
- mise au rebut ;
- consommation interne ;
- entrée ou sortie initiale autorisée.

Chaque mouvement conserve :
- article ;
- quantité et unité ;
- emplacement source et destination ;
- lot ou numéro de série si requis ;
- date effective ;
- document source ;
- utilisateur et validation ;
- motif et commentaire.

### 6.2 Disponibilité et réservation

Il faut distinguer :
- stock physique ;
- stock réservé ;
- stock disponible ;
- stock en transit ;
- stock bloqué ou en quarantaine.

Formule fonctionnelle de base :
**stock disponible = stock physique − réservations − quantités bloquées**, avec adaptation pour les mouvements en transit et les règles propres à l'entreprise.

La réservation n'est pas une sortie physique. Elle peut être libérée à l'annulation d'une commande ou selon une politique de délai.

### 6.3 Inventaire et correction

Un inventaire compare le stock théorique au comptage réel. Les écarts doivent être expliqués et validés avant de produire des ajustements.

Les mouvements validés ne sont pas supprimés. Une correction passe par un mouvement inverse ou une écriture corrective liée à l'original.

### 6.4 Coût du stock

Les méthodes de valorisation (FIFO/PEPS, coût moyen pondéré ou autre méthode autorisée) dépendent du pays, du référentiel comptable et de la politique de l'entreprise. Elles doivent être choisies et documentées par entité juridique. Ne pas mélanger les méthodes dans un même calcul sans règles explicites.

## 7. Comptabilité et événements financiers

La comptabilité doit recevoir des événements contrôlés issus des modules :
- facture client ;
- avoir client ;
- facture fournisseur ;
- avoir fournisseur ;
- encaissement et décaissement ;
- mouvement de stock valorisé ;
- frais et charges ;
- opérations diverses autorisées.

Le passage en comptabilité doit suivre une chaîne traçable :
1. document métier validé ;
2. contrôles de complétude et de cohérence ;
3. détermination du journal et des comptes selon la configuration ;
4. génération d'une écriture équilibrée ;
5. validation selon les permissions ;
6. verrouillage ou clôture de période selon politique ;
7. lien bidirectionnel entre pièce d'origine et écriture.

Une écriture comptabilisée ne doit pas être modifiée directement sans procédure de contrepassation ou correction autorisée.

Le plan comptable, les journaux, les taxes et les règles de génération doivent être configurables par entité juridique et pays. SYSCOHADA est à prendre en compte pour les entités qui y sont soumises, après validation des règles applicables. Le système ne doit pas prétendre remplacer une validation professionnelle ou réglementaire.

## 8. Numérotation, dates et devises

- Les séries de numérotation sont configurables par type de document et périmètre juridique.
- Les numéros émis ne sont pas réutilisés après annulation.
- Les dates de création, d'émission, d'échéance et d'exécution sont distinctes.
- Les horodatages techniques sont conservés de façon cohérente ; l'affichage respecte le fuseau de l'établissement.
- Chaque document financier possède une devise explicite.
- Les conversions conservent le taux, la source ou méthode, la date du taux et les montants dans devise d'origine et devise fonctionnelle lorsque nécessaire.
- Les arrondis sont explicites et adaptés à la devise et aux règles fiscales.

## 9. Autorisations et séparation des tâches

Permissions fonctionnelles proposées :
- créer un devis / une commande ;
- appliquer une remise ;
- approuver une commande ;
- valider une livraison ou réception ;
- émettre une facture ;
- enregistrer un paiement ;
- approuver un paiement ;
- gérer les caisses ;
- effectuer un ajustement de stock ;
- valider une écriture comptable ;
- clôturer une période ;
- annuler ou corriger un document.

Selon le risque, la personne qui crée une opération ne doit pas forcément pouvoir l'approuver ou payer. Les seuils d'approbation peuvent dépendre du montant, du type de document, de l'établissement ou du centre de coût.

Les permissions sont vérifiées côté serveur, dans les API et les fonctions sensibles, et pas uniquement en masquant des boutons.

## 10. Automatisations et IA

Événements pouvant déclencher des automatisations :
- devis accepté ;
- commande confirmée ;
- stock sous seuil ;
- livraison en retard ;
- réception avec écart ;
- facture proche de l'échéance ;
- facture en retard ;
- paiement reçu ;
- anomalie de rapprochement ;
- clôture de période à préparer.

L'IA peut :
- extraire les données d'une facture ;
- comparer commande, réception et facture ;
- signaler un doublon probable ;
- proposer une catégorie ou un compte à vérifier ;
- résumer les retards et écarts ;
- préparer un rapport.

L'IA ne doit pas :
- inventer une preuve de livraison ou un paiement ;
- valider seule une facture ou un paiement ;
- modifier les écritures comptables ;
- supprimer un document ;
- approuver un écart financier sans autorisation humaine.

Chaque suggestion doit montrer sa source, son niveau de confiance si disponible et les champs nécessitant une vérification.

## 11. Modèle logique conceptuel

Noms indicatifs, à confronter à l'inventaire existant :
- `sales_quotes`, `sales_quote_lines` ;
- `sales_orders`, `sales_order_lines` ;
- `delivery_documents`, `delivery_lines` ;
- `purchase_requests`, `purchase_orders`, `purchase_order_lines` ;
- `goods_receipts`, `goods_receipt_lines` ;
- `invoices`, `invoice_lines`, `credit_notes` ;
- `payments`, `payment_allocations` ;
- `cash_sessions`, `cash_movements` ;
- `stock_locations`, `stock_movements`, `stock_reservations` ;
- `accounting_journals`, `accounting_entries`, `accounting_entry_lines` ;
- tables de séquences, taxes, devises, taux de change et règles d'approbation.

Ces noms ne sont pas des instructions SQL et ne signifient pas que des tables doivent être créées telles quelles. Les tables existantes, notamment `invoices`, doivent être examinées avant de décider si elles sont étendues, reliées ou remplacées progressivement.

## 12. Relations et traçabilité des documents

Un document aval référence son origine, sans effacer le document amont. Exemples :
- un devis peut donner lieu à plusieurs commandes ;
- une commande peut être livrée en plusieurs fois ;
- une livraison peut être facturée avec d'autres livraisons si les règles le permettent ;
- une commande fournisseur peut être reçue en plusieurs fois ;
- une facture peut recevoir plusieurs paiements ;
- un paiement peut être réparti sur plusieurs factures ;
- un avoir référence les factures concernées ;
- un mouvement de stock référence son document métier d'origine.

La relation doit préciser les quantités ou montants repris, afin d'empêcher les doubles facturations, les doubles réceptions ou les affectations supérieures au montant disponible.

## 13. Tests d'acceptation

### Ventes
- Un devis accepté peut être converti sans ressaisie du tiers et des lignes.
- Une commande peut être livrée partiellement.
- Une commande annulée libère ses réservations.
- Une livraison validée produit un mouvement de stock cohérent si l'article est stockable.
- Une facture issue de livraison ne facture pas deux fois la même quantité.
- Une facture validée conserve son instantané historique.
- Un avoir ne modifie pas rétroactivement la facture d'origine.

### Achats
- Une commande fournisseur peut être reçue partiellement.
- La réception et la facture fournisseur sont deux événements distincts.
- Un écart de quantité ou de prix est signalé.
- Une facture fournisseur en doublon est détectée ou signalée.

### Paiements
- Une facture peut recevoir plusieurs paiements.
- Un paiement peut être réparti sur plusieurs factures.
- Un paiement rejeté ou annulé ne réduit pas le solde.
- Un acompte non affecté reste identifiable.
- Un transfert interne n'est pas compté comme revenu ou dépense.

### Stocks et comptabilité
- Les réservations ne changent pas le stock physique.
- Un transfert conserve la traçabilité de l'emplacement source et destination.
- Un ajustement exige un motif et une autorisation.
- Une écriture générée est équilibrée avant validation.
- Une période clôturée ne peut pas recevoir de modification ordinaire.
- L'isolation entre workspaces et les permissions sont testées sur chaque action sensible.

## 14. Plan de réalisation proposé

**Phase A — cartographie :** comparer le modèle aux tables existantes et documenter les écarts.

**Phase B — flux de vente minimum :** devis, commande, livraison, facture, sans casser les opérations existantes.

**Phase C — paiements :** encaissements, décaissements, affectations et soldes.

**Phase D — achats :** demandes, commandes, réceptions et rapprochement fournisseur.

**Phase E — stocks :** emplacements, mouvements, réservations et inventaires.

**Phase F — comptabilité :** journaux, écritures, contrôles, clôtures et rapports.

Chaque phase doit être développée et testée sur le projet Supabase de test avant toute mise en production, après sauvegardes vérifiées.

## 15. Décisions à valider

1. Les documents validés sont corrigés par des documents ou événements correctifs, pas par modification silencieuse.
2. Les livraisons et réceptions peuvent être partielles.
3. Les paiements et factures sont reliés par une table d'affectation permettant le un-à-plusieurs et le plusieurs-à-un.
4. Les mouvements physiques de stock sont séparés des réservations.
5. Les écritures comptables sont générées à partir d'événements validés et suivent une procédure distincte.
6. Les automatisations IA proposent et signalent ; elles ne valident pas seules les actes financiers sensibles.

**Conclusion :** ce circuit constitue la colonne vertébrale opérationnelle de l'ERP. La prochaine étape recommandée est de définir les tableaux de bord, indicateurs et rapports transversaux, puis de rapprocher l'ensemble de ces conceptions du schéma Supabase réel après sauvegarde.
