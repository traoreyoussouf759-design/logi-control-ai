# Conception de l'internationalisation et de la conformité multi-pays

**Statut :** conception fonctionnelle — aucune migration SQL ni modification Supabase  
**Branche cible :** `architecture/universal-core-plan`

## 1. Objectif

Permettre à LogiControl AI d'accompagner des organisations opérant dans un ou plusieurs pays, avec plusieurs langues, devises, fuseaux horaires, règles fiscales et référentiels comptables. Le socle doit être commun, tandis que les règles locales sont configurables, versionnées et activées selon le pays, le secteur et la date d'effet.

Le logiciel fournit des outils de gestion et de contrôle; il ne garantit pas à lui seul la conformité légale. Les règles réglementaires doivent être validées par des professionnels compétents dans chaque juridiction.

## 2. Principes de conception

- Séparer les données métier universelles des paramètres propres à un pays.
- Ne jamais supposer que le pays du siège est le seul pays d'activité.
- Distinguer devise de transaction, devise fonctionnelle et devise de présentation.
- Conserver les montants originaux et les informations de conversion.
- Versionner les règles fiscales, comptables et documentaires avec leurs dates d'effet.
- Ne jamais appliquer rétroactivement une règle sans procédure de correction explicite.
- Éviter les valeurs codées en dur dans les formules et interfaces.
- Afficher clairement les hypothèses, taux et règles utilisés.

## 3. Pays, territoires et adresses

Prévoir un référentiel pays/territoires comprenant :
- code ISO 3166-1 alpha-2 et alpha-3;
- nom local et traductions;
- indicateur de disponibilité et date d'activation;
- subdivisions administratives lorsque nécessaires;
- indicatifs téléphoniques et formats d'adresse;
- devise habituelle, sans en déduire automatiquement la devise de toute transaction;
- fuseaux horaires IANA applicables.

Une entreprise peut avoir des établissements dans différents pays. L'adresse doit être structurée mais accepter les particularités locales : régions, districts, quartiers, codes postaux facultatifs et formats spécifiques.

## 4. Langues et localisation

Prévoir :
- langue d'interface par utilisateur;
- langue par défaut du workspace;
- langues de documents et communications;
- traduction des libellés de l'application;
- formats locaux de date, heure, nombre et devise;
- prise en charge Unicode et alphabets variés;
- préférence de langue distincte de la langue du document source.

Les identifiants techniques, statuts internes et valeurs stockées doivent rester stables indépendamment de la traduction affichée.

## 5. Devises et taux de change

Le référentiel devise s'appuie sur ISO 4217 :
- code devise;
- nom et symbole;
- nombre de décimales applicable;
- dates de validité et statut.

Pour chaque opération multidevise, conserver :
- montant et devise d'origine;
- montant converti et devise cible;
- taux appliqué;
- source du taux;
- date et heure de référence;
- règle d'arrondi;
- utilisateur ou processus ayant validé la conversion.

Distinguer :
- devise de transaction;
- devise fonctionnelle de l'entité;
- devise de consolidation ou de présentation.

Ne jamais additionner des montants de devises différentes sans conversion explicite. Ne jamais inventer un taux de change. Les taux peuvent provenir d'une source configurée ou être saisis et approuvés selon les droits.

## 6. Fiscalité et taxes

Créer un modèle de règles fiscales configurables par juridiction, catégorie de produit/service et date d'effet :
- type de taxe;
- taux ou montant;
- inclus/exclus du prix;
- assiette et ordre de calcul;
- exonérations et motifs;
- retenues et taxes additionnelles;
- règles d'arrondi;
- identifiants fiscaux requis;
- mentions documentaires.

Une règle fiscale doit être versionnée, approuvée et datée. Une facture validée conserve les paramètres appliqués au moment de son émission. Les modifications futures ne changent pas silencieusement les factures historiques.

Ne pas présumer que tous les pays utilisent la TVA, les mêmes taux, les mêmes seuils ou les mêmes règles d'exonération.

## 7. Comptabilité et référentiels

Prévoir un cadre de référentiels comptables sélectionnables par entité :
- SYSCOHADA révisé pour les entités auxquelles il s'applique;
- autres plans comptables nationaux ou sectoriels;
- référentiels internationaux si requis et validés.

Le paramétrage doit inclure :
- plan de comptes et versions;
- journaux;
- périodes et exercices;
- règles de numérotation;
- correspondances entre comptes;
- règles de clôture;
- états et rapports autorisés.

Ne pas mélanger les comptes de plusieurs référentiels sans table de correspondance validée. Les états réglementaires doivent être contrôlés par une personne qualifiée avant diffusion officielle.

## 8. Documents, numérotation et signature

Les modèles documentaires doivent pouvoir varier selon :
- pays et entité juridique;
- type de document;
- langue;
- devise;
- mentions fiscales;
- séquence de numérotation;
- format et date d'effet.

Prévoir des séquences uniques dans le périmètre défini par la règle locale, avec gestion de concurrence et journal d'audit. Les numéros émis ne doivent pas être réutilisés silencieusement.

La signature électronique, l'horodatage et la valeur probante doivent dépendre d'un prestataire et d'un cadre juridique validés. Une simple image de signature ne doit pas être présentée comme une signature électronique qualifiée.

## 9. Dates, heures et fuseaux horaires

- Stocker les instants techniques en UTC.
- Conserver le fuseau IANA de l'établissement ou de l'événement lorsque le contexte local est important.
- Afficher les dates et heures selon les préférences utilisateur et règles métier.
- Distinguer date comptable, date du document, date de livraison et horodatage technique.
- Tester les changements d'heure et les heures locales ambiguës.
- Ne pas convertir une date métier sans tenir compte du fuseau et du type de champ.

## 10. Commerce international et logistique

Prévoir des référentiels pour :
- pays d'origine, provenance, destination et pays de vente;
- ports, aéroports, frontières et lieux logistiques;
- modes de transport;
- unités, poids et dimensions;
- Incoterms et versions correspondantes;
- codes douaniers et nomenclatures, avec pays et version;
- documents d'import/export et contrôles associés.

Les codes douaniers, droits et restrictions sont sensibles à la date et au pays. Ils doivent provenir de sources officielles ou professionnelles actualisées, être référencés et validés. Le système ne doit pas produire de déclaration douanière définitive sans contrôle humain compétent.

## 11. Unités et conversions

Le référentiel d'unités doit distinguer les dimensions (masse, volume, longueur, quantité, temps) et les unités. Les conversions sont autorisées uniquement entre unités compatibles et doivent conserver l'unité originale, la valeur convertie et la règle utilisée.

Les conversions dépendant d'un produit (par exemple masse/volume selon densité) exigent un paramètre documenté. Ne pas appliquer de conversion universelle arbitraire.

## 12. Conformité et protection des données

Prévoir un registre de conformité par pays et secteur :
- catégories de données personnelles traitées;
- finalités et base juridique à valider;
- durée de conservation;
- droits des personnes et procédure de réponse;
- localisation et transferts internationaux de données;
- sous-traitants et prestataires;
- gestion des incidents et notifications;
- règles sectorielles spécifiques.

L'accès aux données personnelles doit être limité au besoin métier. Les demandes d'accès, rectification, export ou suppression doivent tenir compte des obligations de conservation et de l'audit. Les politiques doivent être validées juridiquement pour chaque marché.

## 13. Architecture technique proposée

Composants logiques à étudier :
- référentiels pays, langues, devises, unités et fuseaux horaires;
- profils de localisation par entité et établissement;
- règles fiscales et comptables versionnées;
- services de formatage et conversion;
- séquences documentaires par périmètre;
- adaptateurs de fournisseurs externes;
- registre des versions et dates d'effet.

Les tables de référence partagées doivent être administrées avec soin. Les paramètres propres à une organisation doivent être isolés dans son workspace et modifiables uniquement par les rôles autorisés.

## 14. Tests d'acceptation

- Une entité peut opérer avec des établissements de plusieurs pays.
- La langue utilisateur ne modifie pas les valeurs métier stockées.
- Les montants d'origine restent disponibles après conversion.
- Les taux de change sont traçables et datés.
- Les règles fiscales historiques ne changent pas après une mise à jour.
- Les arrondis sont cohérents avec la règle configurée.
- Les numéros de documents sont uniques dans leur périmètre.
- Les dates UTC et locales sont correctement restituées.
- Les rapports multi-devises ne font pas de sommes invalides.
- Les utilisateurs ne voient que les données personnelles autorisées.
- Les référentiels comptables ne sont pas mélangés sans correspondance validée.
- Les règles locales expirées ou non vérifiées sont signalées.

## 15. Déploiement progressif

1. Définir les pays et marchés du lancement initial.
2. Valider devise, langue, fuseau et règles fiscales de chaque entité pilote.
3. Définir le référentiel comptable applicable avec un professionnel compétent.
4. Créer les référentiels communs et les paramètres versionnés.
5. Tester les scénarios multi-pays et multi-devises sur l'environnement de test.
6. Vérifier factures, rapports, numérotation, conversions et exports.
7. Étendre pays et secteurs après validation.

## 16. Décisions à valider

- Pays du lancement initial et ordre d'expansion.
- Langues initiales de l'interface et des documents.
- Devises fonctionnelles par entité.
- Sources et fréquence de mise à jour des taux.
- Référentiels comptables requis.
- Règles de conservation et transferts de données.
- Besoins de signature électronique et de facturation électronique.

---
**Règle de protection :** ce document décrit une cible fonctionnelle. Il ne constitue pas une autorisation de modifier Supabase. Toute migration devra être précédée de sauvegardes vérifiées de la base et des objets Storage, puis testée sur l'environnement de test.
