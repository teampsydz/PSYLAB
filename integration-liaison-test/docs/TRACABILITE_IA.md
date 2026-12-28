# PSYLAB · traçabilité du développement assisté par IA

Livraison d’intégration 0.2.0 — 27 décembre 2026, fuseau Africa/Algiers.

## Présentation collective

PSYLAB et Liaison Link sont présentés comme un projet collectif. Cette livraison
n’invente ni composition d’équipe, ni identité de relecteur, ni attribution
individuelle de la conception. Les responsabilités scientifiques et les
qualifications des comptes habilités sont à établir par l’équipe.

Le développement de cette intégration, la préparation des scripts SQL,
les adaptations techniques et cette documentation ont bénéficié d’une
assistance de ChatGPT/Codex, OpenAI. Aucune API d’IA ni génération clinique en
temps réel n’a été ajoutée au site. Les corrections pédagogiques du jeu
restent prédéfinies dans le matériel fourni.

## Sources réellement utilisées

| Source fournie | SHA-256 |
| --- | --- |
| `PSYLAB-main (5).zip` | `10504dacdf517627db49cf014b66c2f5ed85021f5a2533e4686bb75b50ef6942` |
| `Liaison_Link_V5_3_sources (1)(1).zip` | `50347cbed9955980989a7c1c10654cbaeb0b891ce5f73049b75fc74774a5a92b` |
| `Liaison_Link_V5_3.html`, extrait de cette archive | `c014381ec130d3f8be87ab88c9dc1c32db34515d2ece80ad974ea8bbec31bb97` |

Le dernier export PSYLAB fourni comporte 171 fichiers. Le manifeste livre
leurs empreintes individuelles. Sept fichiers existants ont été adaptés et
164 sont conservés à l’octet près, notamment l’accueil, le contenu de
BipolarLab, les autres modules et le script de profil d’origine.

Le SHA du commit GitHub distant n’est pas connu : la livraison est identifiée
par son export source vérifié, et non par un numéro de commit inventé. Les
archives et sources de versions antérieures contenues dans le ZIP Liaison ne
sont pas ajoutées comme jeux parallèles à l’espace Arcade.

Le journal V5.3 et ses résultats de tests fournis sont recopiés sans modification
dans `docs/sources_fournies/`. Ce sont des pièces historiques : leurs limites de
stockage local décrivent la version autonome, et leurs tests ne remplacent pas
ceux de l’intégration présente.

## Opérations de cette livraison

- Conservation du moteur, des parcours, du contenu clinique et de la charte
  collective V5.3 dans le lecteur Arcade existant.
- Ajout d’un adaptateur au compte PSYLAB, d’une sauvegarde personnelle avec
  contrôle de version, d’un traitement explicite des conflits et de droits
  enseignants contrôlés côté serveur.
- Ajout d’une banque centrale, de révisions conservées, d’une relecture
  argumentée et d’une publication collective soumise à conditions.
- Ajout d’une carte de profil et d’un lien depuis le hub Arcade.
- Préparation d’un socle d’identité optionnel pour une nouvelle base de test
  vide, sans reconstitution des backends non fournis des autres modules.
- Contrôles automatisés et manipulations locales avec identités fictives ;
  aucun appel à une base Supabase réelle, aucun déploiement de production.

Il n’y a pas eu de nouvelle réécriture scientifique du corpus fourni. Aucun
comité de validation, évaluateur indépendant ou avis institutionnel n’a été
inventé. Les attestations utilisées dans les essais sont explicitement
fictives et ne sont pas incluses comme données dans la livraison du site.

## Traçabilité des futures missions

Chaque révision centrale conserve son contenu complet, ses objectifs, sa
déclaration d’assistance IA, sa contribution déclarée, son compte créateur et
son horodatage serveur. Les relectures associent décision, compte rendu,
attestation et compte relecteur à cette révision précise.

Le journal enregistre les créations de révision, soumissions, décisions,
publications, retraits et changements de droits. Le premier administrateur
créé manuellement par SQL est journalisé avec un acteur applicatif nul ; le
script n’attribue pas faussement l’opération à une session utilisateur.

L’application ne permet pas d’effacer ce journal. Cela ne constitue pas une
garantie d’inviolabilité contre l’administrateur technique de la base. Le
versionnage du code et les sauvegardes administratives restent complémentaires.

Pour les recherches futures, conserver avec chaque version : export du code,
empreinte de livraison, état des scripts SQL, rapport de tests, déclarations
IA et décisions humaines effectivement rendues. Le protocole d’étude et
l’organisation de la collecte restent à définir par l’équipe.

## Données des résidents

La sauvegarde personnelle du jeu sert à reprendre le parcours. Elle peut
contenir les avis simulés et notes libres du résident. Aucun accès à ces notes
par les autres résidents ou par les comptes enseignants n’est ajouté dans
l’application. La banque partagée contient uniquement les missions soumises
explicitement par les rédacteurs.

Cette livraison n’ajoute ni export des résultats pour une étude, ni recueil de
consentement à la recherche, ni suivi analytique des résidents à cette fin.
Le journal éditorial ne vaut donc pas un dispositif complet de recherche.

## Pièces de vérification

`source-manifest.json`, `tests/*-results.json`, `tests/browser-observations.json`,
`RAPPORT_TESTS.md` et les sources des tests permettent de distinguer :

1. les éléments effectivement exécutés et observés ;
2. les déclarations de validation scientifique conservées par le système ;
3. les vérifications distantes et humaines encore à réaliser.

## Raccordement hébergé — 28 décembre 2026

La base GitHub a ensuite été vérifiée (`402ca4e…`), l’intégration enregistrée
sur `liaison-central-test`, puis le projet Supabase distinct `iaafqfoxssgyxsxidnjk`
a été créé après choix de l’organisation par l’utilisatrice. Les migrations
`000` et `001` ont été exécutées via le connecteur Supabase. L’assistance
ChatGPT/Codex a préparé et appliqué ces opérations techniques et les contrôles
SQL/HTTP. Les actions navigateur ont raccordé l’URL de retour au seul aperçu
Cloudflare de test. Aucun abonnement payant ni donnée de production transférée.

Ces opérations hébergées postérieures complètent les essais locaux décrits
plus haut. Elles ne constituent pas une validation clinique ou une évaluation
de recherche. Aucun compte d’essai, droit enseignant ou avis scientifique n’a
encore été créé dans cette base distante. La création du compte personnel
requiert la saisie confidentielle du mot de passe par son titulaire.
