# Contrôle documentaire intelligent — guide fonctionnel

## But
Le contrôle documentaire est un module central de LogiControl AI. Il traite les pièces de toute une opération logistique, pas uniquement les matricules ni les factures.

## Formats acceptés dans la cible
- PDF (documents numériques ou scans)
- Images JPG, PNG et WEBP
- Tableurs XLSX, XLS et CSV
- Autres formats : à ajouter seulement après contrôle de sécurité et prise en charge réelle.

Limite initiale de stockage : 20 Mo par fichier. Toute extension doit être décidée en fonction du coût, des performances et des besoins clients.

## Types de documents
Facture commerciale, facture de transport, facture fournisseur, pro forma, connaissement maritime (Bill of Lading / BL), Sea Waybill, lettre de voiture/CMR lorsque applicable, bon de livraison, preuve de livraison, packing list, bon de commande, booking confirmation, manifeste, déclaration douanière, document de transit, certificat d'origine, bon de chargement/déchargement, reçu d'entrepôt, fiche de stock, quittance, reçu, contrat, carte grise, assurance, visite technique, permis, autorisation et document personnalisé.

## Contrôles par document
1. Classifier le document (ou demander à l'utilisateur de confirmer le type).
2. Extraire uniquement les informations visibles : numéro, dates, expéditeur, destinataire, transporteur, références, ports/lieux, marchandises, colis, poids, quantités, devise, montants, véhicule, chauffeur et échéances selon le type.
3. Conserver la provenance : fichier source, page, champ et extrait lisible.
4. Détecter champs manquants, valeurs illisibles, dates impossibles, montants incohérents et doublons exacts ou probables.
5. Ne jamais remplir une valeur manquante par supposition.

## Contrôles croisés d'un dossier
Relier explicitement les pièces d'une même expédition. Comparer uniquement les champs disponibles et comparables, par exemple :
- facture commerciale ↔ packing list : références, marchandises, quantités, poids, devise et montants si présents ;
- packing list ↔ BL : colis, poids, marques, marchandises et références ;
- BL ↔ déclaration douanière : références transport, parties, marchandises, poids et quantités ;
- bon de livraison ↔ opération : destinataire, date, destination, véhicule et preuve de réception ;
- facture transport ↔ mission : trajet, véhicule, service, devise, montant et référence.
Une différence n'est pas automatiquement une fraude ou une erreur : afficher la valeur des deux côtés, la règle appliquée et demander une revue.

## Statuts de résultat
- Conforme : contrôles définis exécutés et aucune anomalie détectée.
- À vérifier : divergence, doublon possible ou règle nécessitant un jugement.
- Incomplet : champ ou pièce attendue absent.
- Illisible : qualité du fichier insuffisante.
- Doublon suspect : pièce identique ou très similaire déjà présente.

Un statut « Conforme » ne certifie ni l'authenticité juridique ni la conformité douanière générale. La validation finale reste humaine.

## Modèle de données préparé
La migration `supabase/migrations/20261210_document_control.sql` ajoute :
- `logistics_documents` : métadonnées et champs extraits ;
- `document_checks` : exécutions de contrôle ;
- `document_findings` : anomalies avec preuve, page, confiance et revue ;
- `document_relations` : liens entre pièces d'un même dossier ;
- un bucket privé Supabase Storage et des politiques d'accès par espace de travail.

## Interface de dépôt disponible sur la branche de développement
L'interface actuelle permet aux utilisateurs connectés de déposer un fichier dans le bucket privé `logistics-documents`, d'enregistrer ses métadonnées dans `logistics_documents`, de consulter la liste et d'ouvrir le fichier via un lien signé temporaire. Les rôles owner/admin/manager peuvent supprimer la fiche et le fichier ; les rôles operator peuvent déposer et consulter. Le chemin du fichier suit `<workspace_uuid>/<document_uuid>/<nom_fichier>`. La taille est limitée à 20 Mo et les formats sont PDF, JPG/JPEG, PNG, WEBP, CSV, XLS et XLSX.

Le dépôt ne lance pas encore d'OCR, d'extraction IA ni de comparaison. Le statut initial reste `pending` et les champs extraits sont vides. Si l'enregistrement des métadonnées échoue après l'envoi du fichier, l'interface tente de supprimer le fichier envoyé.

## Ce qui reste nécessaire avant usage réel
- Effectuer les tests depuis un navigateur avec de vraies sessions connectées (dépôt, ouverture, suppression).
- Vérifier les rôles et l'isolation entre deux espaces au niveau du stockage et des métadonnées.
- Construire une Edge Function sécurisée pour OCR/extraction et contrôles.
- Choisir et configurer un fournisseur OCR/IA, avec coût et confidentialité évalués.
- Créer des jeux de test anonymisés et vérifier les faux positifs/négatifs.
- Tester l'isolation avec deux espaces et plusieurs rôles.
- Ajouter les règles légales par pays uniquement après validation par un professionnel compétent.

Aucune analyse OCR/IA n'est déclarée opérationnelle par cette migration seule.
