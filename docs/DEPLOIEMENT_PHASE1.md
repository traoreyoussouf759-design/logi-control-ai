# Déploiement de la fondation LogiControl AI

Ce dépôt contient un démonstrateur et une fondation SaaS. Cette procédure ne remplace pas une recette de sécurité ni des tests de production.

## Ordre d'installation

1. Créer le projet Supabase et conserver le mot de passe Postgres hors du dépôt.
2. Dans Supabase, ouvrir **SQL Editor**.
3. Exécuter une seule fois `supabase/schema.sql`.
4. Exécuter ensuite `supabase/migrations/20261210_hardening_phase1.sql`.
5. Vérifier dans Table Editor les tables `workspaces`, `workspace_members`, `operations`, `invoices`, `vehicles`, `drivers` et `audit_events`.
6. Vérifier dans Storage que le bucket `logi-invoices` est privé.
7. Tester avec deux comptes et deux espaces distincts avant toute donnée réelle.

## Ce que fait la migration de durcissement

- Déplace les fonctions auxiliaires SECURITY DEFINER dans le schéma non exposé `private`.
- Fixe leur `search_path`, retire l'exécution aux rôles `public` et `anon`, puis accorde uniquement les droits nécessaires à `authenticated`.
- Remplace les politiques RLS pour cibler explicitement les utilisateurs authentifiés.
- Accorde les privilèges SQL minimaux sur les tables métier.
- Ajoute les tables de flotte et un journal d'audit en lecture seule côté client.
- Crée un bucket privé pour les factures. Les chemins doivent commencer par l'UUID de l'espace : `<workspace_id>/<nom-fichier>`.

## Création d'un espace de travail

La fonction `private.create_workspace(text)` est créée pour initialiser un espace et son propriétaire. Le schéma `private` doit rester non exposé dans les paramètres Data API. Elle ne sera donc pas directement appelable depuis le navigateur par RPC.

Pour l'utiliser dans l'application, il faudra créer une Edge Function authentifiée qui vérifie l'utilisateur connecté puis appelle cette fonction côté serveur. Ne jamais placer une clé `service_role` dans le navigateur.

## Import Excel / CSV

Le module `import.js` ajoute l'import du premier onglet Excel ou d'un CSV, reconnaît les colonnes usuelles, limite la taille à 10 Mo et demande confirmation avant d'ajouter les lignes valides. L'import du démonstrateur stocke encore les données dans le navigateur (`localStorage`) : il ne les synchronise pas avec Supabase.

Formats de date reconnus : `JJ/MM/AAAA` et `AAAA-MM-JJ`. Colonnes minimales : `Matricule` et `Date de chargement`.

## Limites actuelles — à ne pas présenter comme actives

- L'authentification et la synchronisation de l'interface avec Supabase restent à intégrer.
- Les invitations et la gestion des rôles doivent être ajoutées côté serveur.
- La carte, les données de trafic, le GPS, les notifications, les paiements et les abonnements nécessitent des fournisseurs, des clés et des tests propres à chaque marché.
- La migration SQL n'a pas été exécutée sur le projet Supabase de l'utilisateur depuis ce dépôt et n'a pas encore passé de tests automatisés sur une instance réelle.

## Sécurité des clés

Une clé publishable Supabase peut être utilisée dans un navigateur uniquement avec RLS correctement configuré. Ne jamais mettre une clé `service_role`, une clé secrète, un mot de passe de base de données ou un secret webhook dans le navigateur, dans GitHub ou dans une capture d'écran.

Références officielles : [sécuriser les données](https://supabase.com/docs/guides/database/secure-data), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [fonctions SQL](https://supabase.com/docs/guides/database/functions).
