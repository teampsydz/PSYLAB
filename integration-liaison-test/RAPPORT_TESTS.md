# PSYLAB · rapport d’intégration et de tests

Liaison Link V5.3 — intégration 0.2.0 — 27 décembre 2026.

**État au 28 décembre 2026 : code enregistré sur `liaison-central-test`, projet
Supabase gratuit distinct créé, migrations installées et configuration publique
de test raccordée. Les tests locaux passent. Le parcours connecté hébergé reste
à vérifier avec un véritable compte de test. Aucune fusion dans `main` ni
intervention sur la base de production.**

## Ce qui est livré

La plateforme complète figure dans `site/` : 181 fichiers, contre 171 dans
l’export source. Les ajouts se concentrent sur la banque collective, les
adaptateurs Arcade, la synchronisation et une carte de profil.

Le moteur original V5.3 embarqué conserve exactement les octets du fichier
fourni. Les adaptateurs ajoutent son raccordement au compte, le stockage par
utilisateur et l’insertion des missions centrales publiées, sans réécrire les
questions, choix, corrections ou références d’origine. La charte collective
est conservée dans ce contenu.

Le manifeste confirme **164 fichiers d’origine inchangés sur 171**. Les sept
fichiers existants adaptés sont les suivants :

| Fichier | Modification |
| --- | --- |
| `psylab-config.js` | Configuration du projet de test distinct, avec sa clé publique publishable |
| `profile.html` | Chargement d’une carte Liaison additive ; script de profil d’origine conservé |
| `arcade/index.html` | Entrée de la banque et raccordement au résumé personnel |
| `arcade/arcade-session.js` | Exposition du client Supabase déjà authentifié au module |
| `arcade/liaison-link/index.html` | Chargement des adaptateurs, contenu V5.3 embarqué conservé |
| `arcade/liaison-link/player.js` | Chargement central, sauvegarde, partage et conflits |
| `arcade/liaison-link/scoped-storage.js` | Isolation du stockage, pont d’exports et de catalogue |

L’accueil, `course-catalog.js`, `learning-engine.js`, `profile-v68.js`, tous les
fichiers de `courses/bipolar/`, le Vestiaire et les autres modules sont conservés
à l’octet près. Cette comparaison ne remplace pas un test de leurs services
distants dans la nouvelle base.

## Contrôles fonctionnels automatisés

Les suites ont été exécutées dans l’environnement de travail. Le total de
**86 contrôles fonctionnels** est calculé ainsi : **45 + 13 + 12 + 16**.

| Suite | Réussis | Échecs | Preuve livrée |
| --- | ---: | ---: | --- |
| Banque, progression, fonctions SQL et RLS | 45 | 0 | `tests/database-results.json` |
| Socle optionnel d’identité et premier administrateur | 13 | 0 | `tests/identity-results.json` |
| Origines de test, compte et droits retournés par le serveur | 12 | 0 | `tests/api-results.json` |
| Restauration, file de sauvegarde et conflits | 16 | 0 | `tests/sync-results.json` |

Les tests de base utilisent **PGlite 0.6.4 / PostgreSQL WASM**, avec les scripts
SQL réels de la livraison, leurs fonctions, leurs autorisations et leurs
politiques de lecture. Les identités et le schéma `auth` sont des substituts
de test. Il ne s’agit pas d’un essai du service Supabase Auth hébergé ni de son
API HTTP/PostgREST.

Les contrôles couvrent notamment :

- impossibilité pour un résident de s’accorder des droits ou de créer/publier
  une mission centrale ;
- absence d’accès des autres résidents et enseignants aux notes personnelles ;
- brouillons et anciennes révisions non publiées inaccessibles aux résidents ;
- relecture sous un compte distinct, attestation requise, publication impossible
  avant validation de la révision courante ;
- nouvelles révisions conservées, refus d’un éditeur périmé, retrait de la
  publication après modification et identifiant de jeu distinct par révision ;
- import invalide rejeté sans brouillon partiel, contrôle du format des douze
  missions de référence et journal éditorial non effaçable par l’application ;
- absence de droits enseignants implicites dans un profil « Professeur » ou
  dans les métadonnées d’inscription ;
- reprise de la version du compte, envoi différé, rejeu d’une sauvegarde déjà
  reçue, conflit entre versions et conservation d’une copie de secours ;
- fermeture de session empêchant de nouvelles opérations du contrôleur.

## Intégrité et structure

`tests/static-results.json` consigne 189 assertions de structure, dont
171 simples vérifications de présence des fichiers de l’export. Ce nombre
n’est pas ajouté au total des contrôles fonctionnels ci-dessus.

La suite vérifie la conservation des fichiers hors périmètre, l’empreinte du
jeu V5.3, ses quatre scripts, les huit scripts d’intégration, les dépendances
locales des pages concernées, les identifiants HTML et l’absence de moteur QA,
de comptes fictifs ou de bibliothèque WASM dans `site/`.

Le site de test est livré sans URL ni clé de production. Les scripts de tests
contiennent des identifiants fictifs uniquement pour reproduire les contrôles ;
ils ne sont pas chargés par la plateforme.

## Parcours observés dans le navigateur

Le relevé détaillé comporte 14 observations dans
`tests/browser-observations.json`. Il a été rédigé à partir des états affichés,
et ne doit pas être présenté comme une suite automatisée de bout en bout.

Le circuit suivant a été parcouru dans la copie locale : atelier d’origine,
partage d’un brouillon, soumission, demande de corrections par un compte
distinct, édition d’une deuxième révision, nouvelle relecture fictive,
publication par un troisième compte, puis ouverture par un résident.

Les objectifs, l’assistance IA et la contribution ont été retrouvés dans la
banque après navigation. L’historique affiche les deux révisions et les
décisions correspondantes. Les attestations de ce circuit sont exclusivement
des **fixtures informatiques fictives**, sans validation médicale réelle, et
aucune ligne de cette banque d’essai n’est exportée dans le site livré.

Le jeu conserve sa progression clinique : entrée par la demande d’avis,
investigation et pièces du dossier. Trois scènes d’observation du
compagnonnage ainsi qu’une première activité R1 et son corrigé argumenté ont
été parcourues. Le statut de synchronisation a été observé ; les trois scènes
restent indiquées après navigation par le profil et réouverture du jeu.
Un autre résident fictif conserve un indicateur distinct à 0/3.

Le profil conserve ses champs d’origine et présente la carte additive. Les
outils enseignants sont absents de l’interface résident lorsque la banque est
active. Le résident ne voit pas les corrigés dans l’aperçu de mission de la
banque ; l’équipe y garde accès pour sa relecture.

Un contrôle visuel dans une fenêtre de **390 × 844** n’a montré aucun
débordement horizontal : banque et document du jeu à 375 px de largeur utile,
lecteur à 390 px, avec des largeurs défilables identiques. Cela ne vaut pas un
test sur un appareil mobile physique ou sur toutes les tailles d’écran.

L’identifiant de jeu comprenant la révision a été vérifié dans les tests SQL
finals. Le long circuit navigateur a utilisé une banque QA persistée avant
cet ajout de suffixe ; le cycle complet n’a pas été rejoué dans une nouvelle
banque vide après ce changement. La structure d’identifiant reste compatible
avec le format `LL-…` du moteur fourni.

## Ajustements issus des vérifications

Le partage central lit maintenant les métadonnées visibles dans l’éditeur,
même si elles viennent d’être modifiées, afin d’éviter l’envoi d’anciens
objectifs ou d’une ancienne déclaration IA. Les corrections détaillées ont
été retirées de l’aperçu résident de la banque.

Le banc d’essai navigateur a également été corrigé pour attendre la
persistance du PostgreSQL local avant une navigation. Cette correction
concerne le dispositif QA, absent du site livré ; elle n’est pas présentée
comme une correction du service Supabase.

## Vérifications encore nécessaires

| Vérification | État |
| --- | --- |
| Projet Supabase distant distinct, schéma et configuration publique | Installés le 28 décembre 2026 |
| Inscription réelle, confirmation e-mail, session et rafraîchissement de jeton | À tester sur ce projet |
| Accès REST/RPC réellement exposés par Supabase et redirections de connexion | Refus anonymes HTTP 401 observés ; redirection exacte configurée ; parcours authentifié à tester |
| Reprise sur deux appareils physiques et coupures réelles du serveur | À tester |
| Schéma, RPC et Storage des autres modules dans la base de test | Non fournis par l’export frontend ; à reprendre du backend d’origine pour les tester en ligne |
| Exécution intégrale de toutes les missions et des deux scénarios R1 | Non répétée pendant cette intégration |
| Accessibilité complète, charge et retours de résidents en situation | À organiser |
| Validation scientifique et calibration pédagogique | Non effectuées par cette livraison |
| Correspondance avec le dernier commit distant GitHub | Base `402ca4e…` et copie intégrée `bcf0473…` vérifiées ; raccordement de test ensuite enregistré |

La connexion protège les interfaces et les règles SQL protègent les données
centrales. Le corpus pédagogique d’origine reste embarqué dans des fichiers
statiques ; il ne doit pas être traité comme un sujet d’examen confidentiel
protégé par le seul écran de connexion.

## Reproduire les contrôles

À la racine du dossier de livraison, installer les dépendances de test avec
`npm ci`, puis lancer `npm test`. La version de PGlite est fixée dans
`package-lock.json`. Ces commandes n’utilisent pas vos identifiants Supabase
et n’effectuent pas d’écriture dans un service distant.

Le navigateur QA utilisait une copie séparée avec authentification fictive et
PostgreSQL local. Cette copie et ses données ne sont pas dans `site/` ni dans
l’archive du code web. Le relevé manuel décrit ce qui a été observé, sans
revendiquer la reproductibilité d’un service Auth réel.

Le guide `INSTALLATION_TEST.md` décrit les étapes restantes. La documentation
de PGlite est disponible à https://pglite.dev/docs/api ; les sources officielles
Supabase et Cloudflare utilisées pour l’installation sont indiquées dans le
guide. Les preuves propres à cette livraison sont les sources, le manifeste
et les résultats de tests joints.

## Mise à jour technique du 28 décembre 2026

L’intégration a été enregistrée sur la branche GitHub `liaison-central-test`.
La copie du commit `64d287f65328c9b24352c34b43267787029d430f` a été téléchargée
et comparée au pack : les 181 fichiers de l’application correspondent et les
164 fichiers d’origine hors périmètre sont conservés. Le commit de base observé
est `402ca4ed7146d8c41cabafdd45ece50b9e3335f6`. Cette vérification lève
l’incertitude documentaire initiale sur la correspondance avec le dépôt à cet
instant. Aucun changement n’a été fusionné dans `main`.

Un défaut de portabilité a été repéré en relançant les tests depuis le dépôt :
la suite de synchronisation cherchait son script dans le dossier de préparation
`overlay/`, absent de la livraison. Les chemins des tests utilisent désormais
un résolveur commun, compatible avec le dossier `site/` de l’archive et avec
la disposition du dépôt intégré.

Les cinq suites ont ensuite été exécutées avec succès depuis ces deux
dispositions : 86 contrôles fonctionnels et 189 assertions de structure dans
chaque cas. La correction concerne les scripts de vérification ; les fichiers
de l’application et le corpus clinique V5.3 restent identiques. Le ZIP a été
mis à jour pour inclure le résolveur de chemins. La base Supabase hébergée de
test reste à configurer.

## Installation Supabase hébergée du 28 décembre 2026

Après connexion du connecteur Supabase par l’utilisatrice et confirmation de
son organisation, le projet **PSYLAB — Test** a été créé dans `teampsydz's Org`,
avec un coût de création annoncé à **0 par mois** et un plan Free. Référence :
`iaafqfoxssgyxsxidnjk`, région `eu-west-1`, statut vérifié `ACTIVE_HEALTHY`.
Le projet de production `wvtwnnxgdvvikfbgmmfk` n’a reçu aucune écriture.

La base publique vide a été inspectée avant l’installation des migrations
`psylab_test_identity` et `liaison_link_test_v02`. Une requête de contrôle a
confirmé le marqueur `test`, la version `0.2.0`, les neuf tables publiques
protégées par RLS, aucun droit d’exécution anonyme sur les RPC du module et
aucun droit direct INSERT/DELETE du rôle `authenticated` sur ces tables.
La banque, les progressions et les comptes sont encore vides à ce stade.
Aucune validation scientifique ni attribution de rôle n’a été simulée dans
ce projet hébergé. Le premier administrateur attend un véritable compte.

Trois appels HTTP ont été effectués avec la clé publique de test : paramètres
Auth accessibles (200), lecture anonyme des missions refusée (401), exécution
anonyme des capacités refusée (401). La confirmation e-mail est active et les
connexions anonymes sont désactivées. Ces appels ne prouvent pas encore une
inscription ni une synchronisation sous une session réelle.

Les réglages de retour de connexion du seul projet de test ont été enregistrés
dans le tableau de bord Supabase : site
`https://liaison-central-test.psylab.pages.dev` et URL autorisée exacte
`https://liaison-central-test.psylab.pages.dev/index.html`. Aucun joker n’a
été ajouté. La configuration du frontend utilise seulement sa clé
`sb_publishable_…`, prévue pour le navigateur.

Les conseillers Supabase signalent six avertissements concernant les RPC
SECURITY DEFINER accessibles aux utilisateurs connectés. Cet accès est
intentionnel : leurs corps vérifient la session et les rôles, leur search_path
est vide et l’exécution anonyme est révoquée ; les écritures directes sont
interdites. L’avertissement n’est pas présenté comme supprimé. Voir
[le contrôle officiel](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).
Les informations de performance portent sur cinq clés étrangères sans index
dédié et trois index encore inutilisés dans la base vide ; aucun test de
charge n’a été réalisé.

Les 86 contrôles fonctionnels et les 189 assertions de structure ont été
relancés avec la configuration de test renseignée. L’assertion de configuration
accepte désormais le modèle vide ou un projet Supabase distinct avec une clé
publique ; elle continue de refuser le projet de production connu et une clé
secrète. Le fichier `verification-supabase-test.json` distingue ces contrôles
hébergés du cycle navigateur local historique.
