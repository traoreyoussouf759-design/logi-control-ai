# Déploiement de la fondation LogiControl AI

Ce dépôt contient un démonstrateur et une fondation SaaS. Cette procédure ne remplace pas une recette de sécurité ni des tests de production.

## Ordre d'installation

1. Créer le projet Supabase et conserver le mot de passe Postgres hors du dépôt.
2. Dans Supabase, ouvrir **SQL Editor**.
3. Exécuter une seule fois `supabase/schema.sql`.
4. Exécuter ensuite `supabase/migrations/20261210_hardening_phase1.sql`.
5. Exécuter ensuite `supabase/migrations/20261210_document_control.sql`.
6. Exécuter ensuite `supabase/migrations/20261210_document_integrity_phase2.sql`.
7. Exécuter ensuite `supabase/migrations/20261220_workspace_security_hardening.sql`.
8. Exécuter `supabase/migrations/20261220_atomic_document_comparison.sql` pour activer l'enregistrement transactionnel des contrôles.
9. Exécuter `supabase/migrations/20261220_authenticated_workspace_creation.sql` pour autoriser la création d'espaces par les utilisateurs connectés.
10. Vérifier dans Table Editor les tables `workspaces`, `workspace_members`, `operations`, `invoices`, `vehicles`, `drivers`, `audit_events`, `logistics_documents`, `document_checks`, `document_findings` et `document_relations`.
11. Vérifier dans Storage que les buckets `logi-invoices` et `logistics-documents` sont privés et limités aux formats/tailles prévus.
12. Exécuter le plan `docs/plan-tests-avant-production.md` avec deux comptes et deux espaces distincts avant toute donnée réelle.

La migration du 20 décembre a été validée dans le projet de test puis appliquée au projet principal. Les modifications ont été effectuées directement dans Supabase ; le dépôt conserve le script reproductible. Ne pas rejouer cette migration sur une base déjà corrigée sans vérifier son état.

## Ce que fait la migration de durcissement

- Déplace les fonctions auxiliaires SECURITY DEFINER dans le schéma non exposé `private`.
- Fixe leur `search_path`, retire l'exécution aux rôles `public` et `anon`, puis accorde uniquement les droits nécessaires à `authenticated`.
- Remplace les politiques RLS pour cibler explicitement les utilisateurs authentifiés.
- Accorde les privilèges SQL minimaux sur les tables métier.
- Ajoute les tables de flotte et un journal d'audit en lecture seule côté client.
- Crée un bucket privé pour les factures. Les chemins doivent commencer par l'UUID de l'espace : `<workspace_id>/<nom-fichier>`.

## Durcissement multi-entreprise — 20 décembre 2026

La migration `20261220_workspace_security_hardening.sql` :
- cible explicitement le rôle `authenticated` pour les politiques documentaires auparavant attribuées à `public` ;
- interdit le changement de `workspace_id` après la création d'une ligne dans les huit tables métier concernées ;
- garde le bucket `logi-invoices` privé et lui applique une limite de 20 Mio et une liste MIME autorisée ;
- retire les droits d'exécution directs de la fonction de déclenchement automatique RLS aux rôles API.

Le test d'isolation avec deux comptes et deux espaces a confirmé que chaque compte ne voit que son propre espace. Un test temporaire a également confirmé qu'un utilisateur membre des deux espaces ne peut pas déplacer une opération d'un espace à l'autre. Les lignes de test ont été annulées.

## Création d'un espace de travail

La fonction interne `private.create_workspace(text)` reste non exposée. La migration `20261220_authenticated_workspace_creation.sql` ajoute `public.create_workspace(text)`, une RPC `SECURITY DEFINER` étroitement limitée : elle vérifie `auth.uid()`, refuse les sessions anonymes, valide le nom, fixe un `search_path` vide, retire l'exécution à `PUBLIC` et `anon`, puis accorde uniquement `authenticated`. Elle crée l'espace et attribue le rôle `owner` à l'utilisateur connecté. Le test sur le projet de test a confirmé les privilèges attendus et la configuration du `search_path`; le scénario temporaire a été annulé par rollback.

## Contrôle documentaire

La migration documentaire ajoute un registre de pièces, les exécutions de contrôle, les anomalies justifiées et les liens entre documents d'une même expédition, ainsi qu'un bucket privé `logistics-documents`. Les chemins de stockage doivent commencer par l'UUID du workspace, puis l'UUID du document. Les fichiers admis sont PDF, JPEG, PNG, WEBP, CSV et tableurs Excel, dans la limite initiale de 20 Mo.

La fonction `supabase/functions/compare-logistics-documents/index.ts` fournit un moteur déterministe qui compare uniquement les champs déjà extraits et enregistrés en base. Les règles sont sensibles au type de document : les montants/devise ne sont comparés qu'entre factures du même type ; les numéros de pièces ne sont signalés comme doublons potentiels qu'à type et émetteur identiques ; les champs absents ou non applicables sont ignorés. Elle ne lit pas les fichiers et ne réalise pas encore l'OCR ni l'extraction IA.

La migration `20261220_atomic_document_comparison.sql` ajoute `public.save_document_comparison`, appelée avec le JWT de l'utilisateur et en `SECURITY INVOKER`. Les contrôles et anomalies d'une comparaison sont enregistrés dans une seule transaction : en cas d'échec, aucun résultat partiel n'est conservé. Le test de rollback a été réussi sur le projet de test. La migration SQL est installée sur les deux projets. La Edge Function `compare-logistics-documents` est déployée uniquement sur `LogiControl-Test` (JWT obligatoire) ; elle n'est pas encore déployée sur le projet principal. L'appel de bout en bout depuis une vraie session utilisateur reste à effectuer avant tout déploiement en production.

## Interface de compte et synchronisation initiale des opérations

La branche de développement ajoute une interface Supabase Auth (inscription, connexion, déconnexion), la sélection et la création d'espaces, ainsi que deux actions explicites : charger les opérations de l'espace et envoyer les nouvelles opérations locales. Le chargement remplace la liste affichée sur l'appareil après confirmation. L'envoi ajoute uniquement les opérations locales sans identifiant cloud ; il ne duplique donc pas les lignes déjà synchronisées. Les lignes chargées ou envoyées portent l'identifiant de leur espace. Le bouton Modifier met à jour la ligne Supabase correspondante ; le bouton Supprimer la supprime aussi en ligne. Les mises à jour exigent le rôle métier prévu par RLS et le créateur de la ligne ; les suppressions sont réservées aux rôles owner/admin/manager. Si une opération ancienne ne porte pas l'identifiant de son espace, l'interface demande de recharger l'espace avant toute modification/suppression. La connexion utilise le projet `LogiControl-Test` et une clé publishable, jamais une clé service_role.

Des tests SQL sous le rôle `authenticated` ont confirmé l'insertion, la modification et la suppression d'une opération dans l'espace autorisé ; toutes les transactions de test ont été annulées par rollback. Un second compte d'un autre espace n'a pas pu modifier ni supprimer une ligne hors de son espace. L'essai depuis une vraie session navigateur reste requis.

## Import Excel / CSV

Le module `import.js` ajoute l'import du premier onglet Excel ou d'un CSV, reconnaît les colonnes usuelles, limite la taille à 10 Mo et demande confirmation avant d'ajouter les lignes valides. Les lignes importées restent locales jusqu'à ce que l'utilisateur choisisse explicitement de les envoyer vers l'espace actif.

Formats de date reconnus : `JJ/MM/AAAA` et `AAAA-MM-JJ`. Colonnes minimales : `Matricule` et `Date de chargement`.

## Limites actuelles — à ne pas présenter comme actives

- L'interface de connexion/inscription, la sélection/création d'espace et la synchronisation initiale des opérations (ajout, chargement, modification et suppression) sont présentes sur la branche de développement et utilisent le projet Supabase de test. Les tests navigateur réels, les conflits d'édition simultanée et la synchronisation multi-appareils restent à valider.
- L'interface de dépôt/revue et l'OCR/extraction restent à développer ; le moteur déterministe existe en première version mais n'est pas encore déployé ni validé en production.
- Les invitations et la gestion des rôles doivent être ajoutées côté serveur.
- La carte, les données de trafic, le GPS, les notifications, les paiements et les abonnements nécessitent des fournisseurs, des clés et des tests propres à chaque marché.
- La migration SQL a été appliquée directement aux projets Supabase existants ; le script versionné dans le dépôt n'a pas été exécuté via Supabase CLI et l'historique des migrations doit encore être réconcilié avant un futur `db push`.

## Sécurité des clés

Une clé publishable Supabase peut être utilisée dans un navigateur uniquement avec RLS correctement configuré. Ne jamais mettre une clé `service_role`, une clé secrète, un mot de passe de base de données ou un secret webhook dans le navigateur, dans GitHub ou dans une capture d'écran.

Références officielles : [sécuriser les données](https://supabase.com/docs/guides/database/secure-data), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [fonctions SQL](https://supabase.com/docs/guides/database/functions).


## Interface documentaire — branche de développement
La branche `hardening/phase-1-core` contient maintenant une interface de dépôt et de gestion des documents. Elle utilise le bucket privé `logistics-documents` et la table `logistics_documents`, avec le chemin `<workspace_uuid>/<document_uuid>/<nom_fichier>`. Les rôles owner/admin/manager/operator peuvent déposer ; tous les membres de l'espace peuvent consulter et ouvrir via un lien signé valable 60 secondes ; seuls owner/admin/manager peuvent supprimer. La limite applicative et Storage est de 20 Mo. Les formats autorisés sont PDF, JPEG, PNG, WEBP, CSV, XLS et XLSX.

Le dépôt crée une fiche avec `extraction_status = 'pending'` et `extracted_fields = {}`. Aucun OCR ni extraction de contenu n'est réalisé. Les tests SQL de contrôle documentaire confirment l'activation RLS, les quatre politiques de métadonnées et les quatre politiques Storage sur le projet de test. Un test avec deux identités a confirmé qu'un utilisateur du second espace ne voit pas la fiche documentaire temporaire du premier espace ; la transaction a été annulée. Les tests réels dans le navigateur restent indispensables avant tout usage de documents réels.
