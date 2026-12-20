# Plan de tests — LogiControl AI (avant toute mise en production)

Ce plan est à exécuter dans un projet Supabase de test, jamais sur des données réelles au premier essai.

## 1. Préparation
- Appliquer dans l'ordre : `supabase/schema.sql`, `20261210_hardening_phase1.sql`, `20261210_document_control.sql`, `20261210_document_integrity_phase2.sql`, puis `20261220_workspace_security_hardening.sql`, puis `20261220_atomic_document_comparison.sql`.
- Créer deux comptes de test et deux espaces distincts (Espace A et Espace B).
- Ajouter un membre opérateur et un membre gestionnaire dans chaque espace.
- Ne jamais partager les clés secrètes ni les mots de passe dans un ticket ou une conversation.

## 2. Cloisonnement multi-entreprise
- Un membre de A peut lire les documents de A.
- Un membre de A ne peut ni lire ni télécharger les fichiers de B.
- Un opérateur de A ne peut pas créer un contrôle de A pointant vers un document de B.
- Un opérateur de A ne peut pas créer une anomalie de A pointant vers un document ou un contrôle de B.
- Un opérateur ne peut pas supprimer les documents ou fichiers si la politique réserve cette action aux gestionnaires.
- Un membre non connecté ne peut accéder à aucune table ni au bucket privé.
- Un utilisateur membre de plusieurs espaces ne peut pas modifier le `workspace_id` d'une ligne existante pour la transférer vers un autre espace.

Résultat attendu : toutes les tentatives inter-espaces sont refusées par RLS, les déclencheurs et les politiques Storage.

Test déjà réalisé sur le projet de test : deux comptes ne voient que leur propre espace. Une opération temporaire créée dans A est visible par A et invisible par B. Une tentative de transfert de cette opération vers B est bloquée, même lorsque l'utilisateur de A reçoit temporairement un rôle dans B. Les lignes temporaires sont annulées à la fin du test.

## 3. Dépôt de fichiers
Tester PDF, JPG, PNG, WEBP, CSV et XLSX valides, puis :
- fichier dépassant 20 Mio ;
- type MIME non autorisé ;
- chemin ne commençant pas par l'identifiant d'espace ;
- utilisateur sans rôle opérateur ;
- tentative de lecture depuis un autre espace.

Résultat attendu : seuls les formats, tailles, chemins et rôles autorisés passent. Vérifier également que le chemin de stockage et la ligne `logistics_documents.storage_path` correspondent exactement.

## 4. Contrôle des règles métier
Créer des dossiers fictifs avec valeurs connues :
- mêmes matricules, même date : doublon ;
- même camion sur deux dates différentes : pas un doublon par cette seule règle ;
- chargement le 06/11 et livraison le 07/11 : « à vérifier », jamais rejet automatique ;
- même référence d'expédition dans plusieurs pièces : cohérence possible ;
- poids, quantité ou destinataire différents : anomalie à examiner ;
- numéro de pièce identique mais types/émetteurs différents : vérifier qu'il ne s'agit pas d'une série distincte.

Résultat attendu : chaque alerte cite la pièce et le champ comparé ; aucune donnée manquante n'est inventée.

### Matrice de comparaison par type de pièce
- Deux factures commerciales : comparer devise et montant total si les deux champs sont renseignés.
- Une facture commerciale et une facture de transport : ne pas comparer leurs montants ni leurs devises entre eux.
- Une liste de colisage et une déclaration en douane : comparer les champs cargo compatibles (par exemple poids brut) lorsqu'ils sont renseignés.
- Deux numéros de document identiques mais de types différents : ne pas signaler automatiquement un doublon.
- Même numéro, même type de document et même émetteur : créer une alerte de doublon potentiel, à confirmer.
- Champ absent ou document dont le type n'est pas prévu pour ce champ : ignorer ce champ, sans inventer de valeur.

Résultat attendu : les différences entre documents de fonctions différentes ne sont pas signalées comme anomalies sans règle de comparaison explicite.

## 5. Contrôles techniques
- Vérifier qu'une comparaison échouée ne laisse pas de résultats partiels incohérents.
- Vérifier les journaux Edge Function et les erreurs RLS.
- Tester les gros fichiers et les requêtes malformées.
- Tester les accès depuis deux comptes et deux espaces.
- Vérifier qu'une absence d'anomalie signifie seulement « aucun écart détecté parmi les champs comparés », jamais « document authentique » ou « conformité douanière certifiée ».

## 6. Conditions avant lancement
Ne pas lancer de clients payants tant que :
- les tests multi-espaces et Storage ne passent pas ;
- l'interface n'affiche pas clairement les limites OCR/extraction ;
- un opérateur peut examiner et confirmer/écarter chaque alerte ;
- les sauvegardes, la suppression/rétention et les journaux sont définis ;
- les comparaisons par type de document ont été validées sur des dossiers réels anonymisés ;
- les tests de charge, sécurité et restauration n'ont pas été réalisés.

À ce stade, le moteur de comparaison ne lit pas encore le contenu des fichiers : il compare uniquement des champs déjà présents dans la base.
