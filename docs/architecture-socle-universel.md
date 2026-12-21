# Architecture cible — socle universel LogiControl AI

**Statut :** document de conception, aucune migration SQL appliquée.  
**Branche :** `architecture/universal-core-plan`  
**Principe :** faire évoluer la fondation existante par ajouts progressifs, sans réécriture destructive.

## 1. Objectif

Faire évoluer LogiControl AI vers un ERP/SaaS modulaire multi-entreprise et multi-secteur. Une même plateforme doit pouvoir servir le transport, la logistique, le transit, le commerce, l'import-export, l'industrie, les services, la santé et la pharmacie, sans mélanger les données ni imposer les mêmes écrans à toutes les entreprises.

Le socle commun fournit les fonctions transversales. Les modules métier spécialisés s'y raccordent sans dupliquer l'authentification, les clients, les fournisseurs, les documents, les utilisateurs ou les règles d'accès.

## 2. État de départ vérifié

La base existante comprend déjà :
- `workspaces` et `workspace_members` pour les espaces et leurs membres ;
- les rôles actuels `owner`, `admin`, `manager`, `operator`, `viewer` ;
- les opérations, factures, véhicules et conducteurs ;
- les documents, contrôles, anomalies et relations documentaires ;
- un journal `audit_events` ;
- des politiques RLS activées sur les tables métier.

La branche `hardening/phase-1-core` et la PR #1 restent distinctes de la branche principale. La PR #1 est ouverte, en brouillon et non fusionnée. Les deux projets Supabase étaient actifs au dernier contrôle. Les données de test ne doivent pas être déplacées vers la base principale pendant la conception.

## 3. Architecture fonctionnelle cible

### A. Organisation
- **Workspace / entreprise** : frontière de sécurité et de facturation SaaS.
- **Établissement / agence** : site, succursale, dépôt ou point de vente rattaché à une entreprise.
- **Profil entreprise** : nom légal et commercial, identifiants légaux, secteur principal, pays, adresse, fuseau horaire, langue et devise de référence.
- Prévoir plusieurs établissements par entreprise, avec une gestion explicite des droits par établissement lorsque nécessaire.

### B. Identité et accès
- Conserver Supabase Auth comme identité de connexion.
- Conserver l'appartenance à un workspace, puis étendre les autorisations de manière explicite.
- Définir des permissions fines (ex. lire, créer, modifier, valider, exporter, administrer) regroupées dans des rôles configurables.
- Prévoir des rôles système par défaut et, plus tard, des rôles personnalisés.
- Ne jamais utiliser une simple présence dans le workspace comme autorisation suffisante pour toutes les actions.
- Les invitations, révocations, changements de rôle et changements d'établissement devront être tracés.

### C. Référentiels communs
- Clients et prospects.
- Fournisseurs et partenaires.
- Articles, services et unités de mesure.
- Catégories, taxes, devises et moyens de paiement.
- Documents et pièces jointes.
- Adresses, contacts et établissements.

Ces référentiels devront être partagés entre les modules via des identifiants stables et une propriété claire. Éviter les copies indépendantes du même client dans chaque module.

### D. Modules métier communs
- CRM et relations clients.
- Ventes, devis, commandes et facturation.
- Achats et fournisseurs.
- Stocks, entrepôts et inventaires.
- Trésorerie, dépenses, paiements et rapprochements.
- Comptabilité et rapports financiers.
- Ressources humaines et gestion des équipes.
- Documents, validation et archivage.

### E. Modules sectoriels
- Transport et logistique : flotte, chauffeurs, trajets, livraisons, transit et contrôle de plausibilité.
- Import-export : expéditions, Incoterms, formalités et dossiers documentaires.
- Commerce et distribution : points de vente, commandes et mouvements de stock.
- Industrie : nomenclatures, production, matières et contrôle qualité.
- Santé et pharmacie : catalogue réglementé, lots, péremptions, traçabilité et règles propres au pays.
- Bâtiment et services : projets, interventions, contrats et suivi des prestations.

Un module sectoriel ne doit être activé que si ses dépendances sont satisfaites.

## 4. Modèle de modules et activation

Prévoir un catalogue central de modules avec :
- identifiant technique stable ;
- nom et description ;
- version et état (en préparation, disponible, retiré) ;
- dépendances obligatoires ;
- permissions requises ;
- paramètres configurables.

L'activation doit être enregistrée par entreprise, avec historique des changements. Les menus et les API doivent vérifier les droits côté serveur : masquer un bouton dans l'interface ne constitue pas une protection.

Distinguer trois notions :
1. module disponible dans le catalogue ;
2. module activé par l'entreprise ;
3. module autorisé par l'offre commerciale ou l'abonnement.

Ne pas figer maintenant les tarifs, les paiements ou une licence à vie. Ces décisions commerciales seront définies avant la mise en œuvre de la facturation SaaS.

## 5. Internationalisation et règles locales

Prévoir dès la conception :
- pays, devise ISO 4217, langue et fuseau horaire ;
- montants en type numérique exact, jamais en flottant binaire ;
- dates stockées de façon cohérente et affichées selon le fuseau de l'entreprise ;
- formats d'adresse et identifiants légaux propres aux pays ;
- taxes, plans comptables et règles de facturation configurables par pays ;
- localisation comptable SYSCOHADA lorsque applicable, sans l'imposer à tous les pays.

Les règles légales, fiscales, médicales et comptables devront être paramétrables et validées par des spécialistes du pays concerné. L'application ne doit pas présenter une configuration générique comme une certification réglementaire.

## 6. Sécurité et isolation

- Toute donnée métier doit être rattachée à un workspace.
- Toute donnée d'établissement doit également être rattachée à son établissement lorsque le périmètre le justifie.
- RLS activée sur toutes les tables exposées et politiques basées sur l'appartenance et les permissions réelles.
- Les contrôles critiques sont appliqués côté base ou serveur, jamais uniquement dans le navigateur.
- Aucun secret `service_role` dans le code client.
- Stockage privé, URL signées à durée limitée, limites de taille et types MIME.
- Journaliser les actions sensibles sans stocker de secrets ou de données excessives.
- Prévoir sauvegarde, restauration, rétention, export et suppression contrôlée des données.

## 7. Stratégie d'évolution sans casser l'existant

1. Geler les changements sur la branche principale pendant la conception.
2. Cartographier les tables, contraintes, politiques RLS, fonctions, buckets et usages de l'interface.
3. Documenter les liens entre les tables actuelles et le futur modèle.
4. Créer les nouvelles tables de façon additive sur une branche dédiée et dans le projet Supabase de test.
5. Ajouter les index, contraintes, permissions et politiques RLS.
6. Tester avec au moins deux entreprises et plusieurs rôles, y compris les refus d'accès.
7. Faire évoluer l'interface en conservant la compatibilité avec les opérations et documents existants.
8. Prévoir une migration de données réversible ou une stratégie de retour arrière avant toute bascule.
9. Ne déployer sur le projet principal qu'après validation documentée.

Aucune table existante ne doit être supprimée, renommée ou vidée dans le cadre de la première phase du socle universel.

## 8. Découpage de réalisation proposé

### Phase 0 — Audit et conception
Inventaire complet des tables, relations, politiques RLS, fonctions, fichiers et parcours utilisateur. Établir un schéma de données cible et une matrice de permissions.

### Phase 1 — Organisation
Ajouter les profils d'entreprise et les établissements, sans remplacer `workspaces`. Définir la portée des membres et des rôles.

### Phase 2 — Permissions
Créer un modèle permissions/rôles et une stratégie de migration des cinq rôles actuels. Tester les accès positifs et négatifs.

### Phase 3 — Catalogue de modules
Créer le catalogue, les dépendances et l'activation par entreprise. Les abonnements restent une couche distincte.

### Phase 4 — Référentiels communs
Clients, fournisseurs, articles/services, unités, devises, taxes et moyens de paiement.

### Phase 5 — Modules de gestion
Ventes, achats, stocks, trésorerie, comptabilité, RH et rapports, par incréments testés.

### Phase 6 — Spécialisation sectorielle
Renforcer transport/logistique, puis ajouter les autres secteurs suivant la demande et les validations métier.

### Phase 7 — IA et automatisation
OCR, extraction de données, rapprochement documentaire, contrôles explicables, Make/n8n et rapports IA avec validation humaine.

### Phase 8 — SaaS commercial
Offres, abonnements, limites, facturation, paiements, support et gestion des licences après décision commerciale.

## 9. Points de vigilance déjà détectés

Les diagnostics Supabase du 21 décembre 2026 ont signalé :
- protection contre les mots de passe compromis désactivée sur le projet de test ;
- deux politiques RLS qui réévaluent certaines fonctions Auth par ligne ;
- des clés étrangères sans index couvrant ;
- une fonction `public.create_workspace` SECURITY DEFINER exécutable par les utilisateurs authentifiés. Cette fonction semble correspondre au parcours voulu de création d'espace ; il ne faut donc pas retirer son accès sans examiner son corps, ses contrôles, son `search_path` et ses privilèges ;
- plusieurs index encore inutilisés, ce qui peut simplement refléter le faible volume de données de test.

Ces points devront être examinés et corrigés de façon ciblée. Les avertissements d'index inutilisés ne justifient pas leur suppression à ce stade.

## 10. Critères d'acceptation du socle universel

Le socle sera considéré comme prêt pour les premiers modules lorsque :
- une entreprise peut créer plusieurs établissements ;
- un utilisateur ne voit que les entreprises et établissements autorisés ;
- les rôles et permissions sont testés par action ;
- l'activation d'un module est contrôlée côté serveur ;
- les données communes sont réutilisables entre modules ;
- les paramètres pays/devise/langue/fuseau sont cohérents ;
- les tests multi-entreprises passent ;
- les fonctions existantes de logistique et de documents continuent de fonctionner ;
- une restauration et un retour arrière sont documentés.

**Décision de sécurité :** ce document est uniquement une spécification. Il ne crée ni table, ni fonction, ni politique RLS, ni abonnement. Les changements de base feront l'objet de migrations distinctes et validées sur le projet de test.
