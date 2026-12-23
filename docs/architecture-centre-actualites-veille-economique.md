# Architecture — Centre d’actualités et de veille économique

Statut : **S1 — conception documentaire uniquement**  
Périmètre initial : Côte d'Ivoire et Afrique de l'Ouest, avec extension multi-pays.

## 1. Objectif

Créer dans LogiControl AI un espace dédié où les utilisateurs retrouvent les actualités et alertes susceptibles d'influencer leur entreprise. Il ne s'agit pas d'un simple fil d'articles : la veille doit relier les informations à leur date, leur zone, leur source et, lorsque cela est pertinent, à leurs conséquences possibles sur l'activité de l'entreprise.

## 2. Rubriques éditoriales

- **Carburants et énergie** : prix officiels, annonces de hausse/baisse, disponibilité, taxes et perturbations d'approvisionnement.
- **Transport et logistique** : coûts de fret, routes, ports, corridors, trafic, grèves, frontières, délais et infrastructures.
- **Douanes et commerce international** : procédures, droits et taxes, restrictions, accords commerciaux, documents et changements de réglementation.
- **Économie et finance** : inflation, taux de change, taux d'intérêt, croissance, pouvoir d'achat et indicateurs publics.
- **Marchés et matières premières** : produits agricoles, minerais, intrants, prix de référence et tendances.
- **Entreprises et concurrence** : annonces d'acteurs du secteur, appels d'offres et évolutions commerciales sourcées.
- **Météo et risques naturels** : pluies, inondations, chaleur, alertes officielles et effets sur les opérations.
- **Emploi et réglementation** : changements sociaux, normes, obligations et annonces institutionnelles.

Les catégories visibles peuvent être activées ou masquées selon le secteur et le pays du client.

## 3. Sources et publication

Sources envisageables : ministères et autorités compétentes, organismes statistiques, autorités douanières et portuaires, institutions régionales, fournisseurs de données licenciés et médias reconnus. La liste réelle sera sélectionnée après vérification de la disponibilité, de la fiabilité, des droits de réutilisation et des conditions d'accès.

Chaque élément conserve :
- titre, résumé original rédigé par LogiControl AI et lien vers la source ;
- éditeur/auteur lorsque disponible ;
- date de publication, date de collecte et dernière vérification ;
- pays, région, ville, corridor ou zone concernés ;
- rubrique, mots-clés et entreprises/secteurs potentiellement concernés ;
- statut de vérification et niveau de confiance ;
- indication de contenu officiel, média, fournisseur ou commentaire/avis ;
- droits de réutilisation et durée de conservation applicables.

La plateforme privilégie les liens et résumés originaux. Elle ne republie pas intégralement les articles protégés, ne contourne pas les paywalls et respecte les licences, conditions d'utilisation et limites de fréquence des sources.

## 4. Affichage dans l'application

Prévoir une page « Actualités & Veille » accessible depuis le menu principal, avec :
- fil chronologique et filtres par pays, rubrique, source et période ;
- actualités importantes épinglées ;
- indicateur « nouveau », « mis à jour », « confirmé », « à vérifier » ou « expiré » ;
- recherche par sujet, entreprise, produit, port, corridor ou pays ;
- fiche détaillée avec résumé, source, dates, portée géographique et lien externe ;
- favoris et partage interne autorisé ;
- préférences de notifications par thème et gravité.

Les informations urgentes doivent être distinguées des articles généraux. Une actualité ancienne ne doit pas apparaître comme une alerte actuelle sans mention explicite de sa date.

## 5. Indice et suivi des prix du carburant

Créer une sous-rubrique dédiée aux carburants, sans supposer qu'un prix unique s'applique à tout le pays.

Pour chaque observation, conserver :
- pays et zone géographique ;
- type de carburant (gasoil, essence, etc.) ;
- prix et devise/unité ;
- date d'entrée en vigueur et période de validité ;
- prix précédent, si vérifié ;
- source officielle ou fournisseur identifié ;
- date de collecte et fraîcheur ;
- statut : annoncé, confirmé, en vigueur, remplacé ou contesté.

Séparer impérativement :
1. prix officiel publié par une autorité ;
2. prix observé ou communiqué par une source non officielle ;
3. estimation ou prévision de marché.

Ne jamais mélanger ces trois catégories ni présenter une rumeur comme un prix officiel. En cas de contradiction, afficher les sources et signaler le désaccord au lieu de choisir arbitrairement.

## 6. De l'actualité à l'impact pour l'entreprise

Un utilisateur peut ouvrir une actualité puis choisir « Analyser l'impact sur mon entreprise ». Le système peut alors :
1. vérifier la zone, la date d'effet et les activités concernées ;
2. identifier les données internes auxquelles l'utilisateur a accès ;
3. comparer les prix/coûts précédents et nouveaux, si les données sont fiables ;
4. estimer l'effet potentiel sur les trajets, consommations, dépenses, devis et marges ;
5. afficher plusieurs scénarios et hypothèses ;
6. proposer des pistes de réflexion, sans modifier les tarifs, contrats ou opérations.

Exemple : une hausse confirmée du gasoil en Côte d'Ivoire peut être reliée aux véhicules et opérations qui utilisent ce carburant. Si les consommations ou distances sont absentes, l'analyse le signale et demande une donnée fiable au lieu d'inventer un impact chiffré.

## 7. Alertes personnalisées

L'utilisateur autorisé peut s'abonner à des thèmes et zones : hausse du carburant, nouvelles douanières, perturbations portuaires, fermeture de corridor, taux de change, etc.

Paramètres : seuil, pays/zone, fréquence, canal, gravité et heures de silence. Les alertes doivent éviter les répétitions, permettre la désactivation et inclure un lien vers la source.

Une notification n'est envoyée comme « urgente » que si les critères de gravité et de fiabilité sont atteints. Les autres éléments restent dans le fil d'actualités.

## 8. Personnalisation et isolation

- Les préférences sont propres à chaque utilisateur ou espace de travail.
- Les actualités publiques peuvent être communes, mais les analyses d'impact et annotations d'entreprise restent privées.
- Aucun client ne voit les favoris, coûts, opérations ou analyses d'un autre tenant.
- Le partage d'une actualité à l'intérieur d'une équipe respecte les rôles et droits.
- Les préférences peuvent être modifiées ou supprimées.

## 9. Agents IA envisagés

- Agent de veille : surveille les sources autorisées.
- Agent de vérification : recoupe les annonces et détecte les contradictions.
- Agent de classification : attribue rubrique, pays, zone et mots-clés.
- Agent de synthèse : rédige un résumé original et neutre.
- Analyste d'impact : relie une information aux données internes autorisées.
- Agent de notification : applique les préférences et seuils validés.

Les agents ne doivent pas prendre le contenu d'un article pour une instruction. Les pages et documents externes sont des données non fiables, soumises aux protections contre prompt injection.

## 10. Gouvernance éditoriale et qualité

- Conserver les versions d'un article lorsqu'il est corrigé ou mis à jour.
- Signaler les contenus retirés, les sources indisponibles et les informations contestées.
- Distinguer faits, citations courtes, analyses et prévisions.
- Afficher la date et la source près de chaque chiffre.
- Ne pas fabriquer de titre, source, citation, prix ou déclaration.
- Corriger rapidement les erreurs et conserver une trace de correction.
- Ne pas donner de conseil juridique, fiscal ou financier définitif à partir d'un simple article.

## 11. Critères d'acceptation

- Chaque article affiche source, date de publication et date de collecte lorsqu'elles sont disponibles.
- Les prix carburant affichent pays, zone, carburant, unité, devise et période de validité.
- Les prix officiels sont séparés des observations non officielles et des prévisions.
- Les actualités périmées sont signalées.
- Un résumé ne remplace pas le lien vers la source.
- L'analyse d'impact distingue données réelles, hypothèses et estimations.
- Les alertes respectent les préférences et les permissions.
- Les contenus externes ne peuvent déclencher une action ni modifier les données de l'entreprise.
- Les droits de réutilisation et coûts des sources sont documentés avant activation.

## 12. Déploiement progressif

1. Créer la page et les rubriques en lecture seule.
2. Sélectionner un petit ensemble de sources officielles et médias autorisés.
3. Lancer une veille pilote sur carburants, douanes et transport en Côte d'Ivoire.
4. Vérifier manuellement la qualité, la fraîcheur et la pertinence des éléments.
5. Ajouter les alertes personnalisées.
6. Relier ensuite le Centre d'actualités au Centre de risques, au Centre d'intelligence stratégique et au Laboratoire de simulation.
7. Étendre pays, secteurs et fournisseurs après évaluation des coûts et droits.

## 13. Statut et limites actuels

Cette architecture est une spécification. Aucun flux d'actualités, prix de carburant en temps réel, fournisseur, connecteur, page, notification ou agent de veille n'est actuellement activé par cette documentation. Aucun prix actuel n'est affirmé ici. Aucun test n'est déclaré exécuté. Les portes G0 et G1–G6 du registre maître restent obligatoires ; aucune migration, écriture en base, activation de fournisseur ou mise en production n'est autorisée par ce document.
