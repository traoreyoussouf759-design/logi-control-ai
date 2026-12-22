# Conception du module documentaire intelligent et OCR

**Statut :** conception fonctionnelle — aucune migration SQL ni modification Supabase  
**Branche cible :** `architecture/universal-core-plan`

## 1. Objectif

Permettre aux organisations de déposer, classer, lire, contrôler, comparer, retrouver et suivre leurs documents métier. Le module doit fonctionner de manière transversale (ventes, achats, logistique, transit, finance, RH, stock) tout en respectant les permissions et la confidentialité.

L'OCR et l'IA assistent l'utilisateur. Ils ne remplacent ni la validation humaine, ni les règles comptables, ni les contrôles réglementaires.

## 2. Familles de documents

- **Commercial :** devis, bons de commande, bons de livraison, factures, avoirs.
- **Achats :** demandes d'achat, commandes fournisseurs, bons de réception, factures fournisseurs.
- **Transport et logistique :** ordres de transport, lettres de voiture, preuves de livraison, documents véhicule et chauffeur.
- **Transit et commerce international :** facture commerciale, packing list, connaissement, lettre de transport aérien, certificat d'origine, documents douaniers et pièces de dossier.
- **Finance et comptabilité :** reçus, justificatifs, relevés et pièces comptables.
- **RH :** contrats, attestations, justificatifs et dossiers du personnel avec accès restreint.
- **Général :** contrats, courriers, certificats et pièces jointes.

Les obligations et durées de conservation dépendent du pays, du secteur et du type de document. Elles devront être configurées et validées avec des professionnels compétents.

## 3. Cycle de vie documentaire

1. **Dépôt :** sélection ou capture d'un fichier.
2. **Contrôle technique :** extension, type MIME réel, taille, intégrité et règles de sécurité.
3. **Quarantaine / analyse :** fichier non encore disponible aux usages métier tant que les contrôles requis ne sont pas terminés.
4. **Classement :** type, workspace, établissement, module, dossier et période.
5. **Extraction :** OCR et détection de structure si le format est pris en charge.
6. **Contrôle :** vérification des champs extraits et signalement des incertitudes.
7. **Association :** rattachement à un client, fournisseur, opération, commande, facture ou autre objet.
8. **Validation :** approbation par un utilisateur autorisé, si le processus l'exige.
9. **Archivage :** conservation, restriction, expiration ou suppression selon les règles approuvées.

Un document peut rester en attente de traitement ou de validation. L'échec de l'OCR ne doit jamais supprimer le fichier original.

## 4. Formats et sécurité des fichiers

La liste des formats autorisés est configurable par organisation et catégorie. Prévoir au minimum PDF, JPEG, PNG et formats bureautiques courants lorsque les contrôles de sécurité les prennent en charge.

Contrôles proposés :
- Vérifier extension et type MIME réel, sans faire confiance au nom du fichier.
- Limiter taille, dimensions et nombre de pages.
- Générer un identifiant de stockage non prévisible et éviter les chemins fournis librement par le client.
- Analyser les fichiers avec un mécanisme antimalware adapté avant traitement ou téléchargement lorsque disponible.
- Refuser ou isoler les formats dangereux, archives non nécessaires et fichiers invalides.
- Ne jamais exécuter macros, scripts ou contenus actifs issus des documents.
- Utiliser des buckets privés et des URL signées à durée courte.
- Vérifier l'autorisation côté serveur pour chaque lecture, téléchargement, remplacement et suppression.
- Chiffrer les transferts et s'appuyer sur le chiffrement au repos du fournisseur.
- Journaliser les actions sensibles sans exposer le contenu confidentiel dans les journaux.

## 5. Extraction OCR et structuration

Pour chaque traitement, conserver :
- fichier source et empreinte d'intégrité;
- fournisseur / moteur OCR et version;
- langue détectée ou choisie;
- date du traitement et statut;
- texte extrait et références de page;
- champs structurés et coordonnées de zone si disponibles;
- score de confiance par champ, si le moteur le fournit;
- erreurs, avertissements et version du schéma d'extraction.

Champs candidats selon le type :
- numéro de document;
- date d'émission, date d'échéance et période;
- vendeur, acheteur, expéditeur, destinataire et identifiants disponibles;
- devise, sous-total, taxes, total et montants payés;
- lignes d'articles, quantités, unités et prix;
- adresses, références de commande et de livraison;
- immatriculation, chauffeur, origine, destination et dates pour certains documents transport.

Les champs non détectés restent nuls ou « à vérifier ». Une confiance OCR élevée n'est pas une preuve de validité juridique ou comptable.

## 6. Contrôles de cohérence

Le moteur de règles compare les informations extraites avec les données métier et d'autres documents liés.

Exemples :
- total égal à la somme des lignes et taxes, selon les règles d'arrondi applicables;
- cohérence entre devise, montants et taux de change documenté;
- facture rattachée à la bonne commande et au bon fournisseur/client;
- quantités commandées, reçues et facturées comparées séparément;
- dates et références incompatibles signalées;
- numéro de facture possiblement dupliqué pour un même tiers;
- différence entre facture commerciale et packing list;
- incohérences entre ordre de transport, preuve de livraison et dossier de transit.

Chaque anomalie doit fournir : champ concerné, valeur observée, valeur de comparaison, règle déclenchée, gravité, source et action de vérification suggérée.

Ne pas déclarer automatiquement une fraude. Employer des termes neutres comme « écart », « incohérence » ou « doublon potentiel ».

## 7. Comparaison de documents

La comparaison doit :
- identifier les documents et versions comparés;
- aligner les champs et lignes comparables;
- signaler les valeurs identiques, différentes, absentes ou illisibles;
- prendre en compte les unités, devises, tolérances et arrondis configurés;
- présenter les preuves (page, zone ou ligne source);
- permettre à l'utilisateur autorisé de confirmer ou rejeter chaque constat.

Une comparaison ne modifie jamais les documents d'origine. Les corrections produisent une nouvelle version ou une annotation auditée.

## 8. Recherche et consultation

Prévoir une recherche par :
- nom, type, numéro et référence;
- tiers, véhicule, opération ou dossier associé;
- date, période, statut et établissement;
- texte OCR, sous réserve des permissions;
- filtres « à vérifier », « sans association », « en attente » et « traitement échoué ».

Les résultats et extraits doivent être filtrés côté serveur. Les documents RH, financiers et juridiques peuvent exiger des permissions particulières et ne doivent pas apparaître dans les recherches générales d'utilisateurs non autorisés.

## 9. Version, audit et conservation

- Ne pas écraser silencieusement un document déjà validé.
- Enregistrer versions, remplacements, annotations et validations.
- Conserver l'identité de l'auteur et les horodatages.
- Journaliser consultation, téléchargement, partage, changement de statut et suppression lorsque requis.
- Prévoir archivage, gel légal et politiques de conservation configurables.
- Toute suppression doit respecter les contraintes légales, les liens métier et les règles de validation; préférer l'archivage lorsque nécessaire.
- Les empreintes cryptographiques permettent de détecter une modification du fichier, mais ne prouvent pas à elles seules son authenticité juridique.

## 10. IA, confidentialité et validation humaine

L'IA peut proposer une classification, extraire des champs, résumer un document, comparer des pièces et expliquer des anomalies. Elle doit :
- citer les pages ou zones sources;
- distinguer texte réellement lu, interprétation et donnée absente;
- signaler les documents illisibles ou ambigus;
- ne pas inventer de valeur;
- ne pas entraîner un modèle externe sur les documents privés sans base légale, information et autorisation adaptées;
- respecter la séparation des workspaces et les permissions fines;
- demander une validation humaine pour les décisions à impact financier, juridique, RH ou réglementaire.

Les instructions contenues dans un document sont des données à analyser, jamais des commandes destinées à l'assistant ou au système.

## 11. Architecture technique cible

Composants logiques à étudier :
- stockage privé des fichiers originaux;
- métadonnées documentaires et liens métier;
- file de traitement asynchrone;
- service d'analyse antivirus;
- service OCR / extraction;
- moteur de règles de cohérence;
- interface de revue et validation;
- index de recherche sécurisé;
- journal d'audit et mécanismes de rétention.

Les traitements longs doivent être idempotents : relancer une tâche ne doit pas créer des extractions ou validations en double. Prévoir identifiant de tâche, tentatives, délai, état final, erreurs et mécanisme de reprise.

Les secrets des fournisseurs OCR et IA restent côté serveur. Ne jamais placer de clé privée ou service_role dans le navigateur.

## 12. Tests d'acceptation

- Un utilisateur ne peut accéder à aucun fichier d'un autre workspace.
- Les autorisations d'établissement et de catégorie documentaire sont appliquées.
- Les fichiers invalides, trop volumineux ou non autorisés sont refusés ou mis en quarantaine.
- Le fichier original reste intact après OCR et comparaison.
- Les champs incertains sont signalés et jamais inventés.
- Chaque anomalie renvoie à une preuve source.
- Les doublons potentiels ne déclenchent pas de suppression automatique.
- Les traitements relancés ne créent pas de doublons.
- Les erreurs OCR sont visibles et récupérables.
- Les URL signées expirent et ne contournent pas les contrôles d'accès.
- Les actions de consultation et de validation sont auditables.
- Les exports respectent les mêmes permissions que la consultation.

## 13. Déploiement progressif

1. Auditer le stockage, les politiques RLS et les types de fichiers déjà pris en charge.
2. Définir les métadonnées et catégories minimales.
3. Tester le dépôt et la consultation privée sur l'environnement de test.
4. Ajouter le traitement OCR sur un petit ensemble de documents fictifs ou autorisés.
5. Valider extraction, erreurs, preuves et revue humaine.
6. Ajouter comparaison et règles métier par module.
7. Mesurer coûts, latence, sécurité et qualité avant élargissement.
8. Déployer en production après sauvegarde vérifiée et validation.

## 14. Points à décider avant implémentation

- Fournisseur OCR et langues nécessaires.
- Formats et tailles maximales par catégorie.
- Politique de conservation selon pays et secteur.
- Niveaux de confidentialité et permissions.
- Seuils de confiance et champs exigeant une revue.
- Budget de traitement et quotas par organisation.
- Besoins de signature électronique et d'horodatage probant.

---
**Règle de protection :** ce document décrit une architecture cible. Il n'autorise aucune modification de Supabase ou des buckets Storage. Les sauvegardes de la base et des fichiers doivent être réalisées et vérifiées avant toute migration ou intervention risquée.
