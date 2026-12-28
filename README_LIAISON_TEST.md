# PSYLAB — Liaison Link V5.3, intégration de test 0.2.0

Ce dossier contient la plateforme complète issue du dernier ZIP PSYLAB fourni,
avec l’intégration centralisée de Liaison Link dans Psy Arcade.

Le 28 décembre 2026, la branche `liaison-central-test` a été raccordée au projet
Supabase gratuit **PSYLAB — Test** (`iaafqfoxssgyxsxidnjk`), distinct de la production.
Les migrations `000` et `001` sont installées. La clé présente dans
`psylab-config.js` est une clé publique publishable. Ne pas remettre ici la
configuration de production. Les comptes de test restent à créer ; ils ne
reprennent pas les comptes de production.

Aperçu : https://liaison-central-test.psylab.pages.dev/

État détaillé : `integration-liaison-test/verification-supabase-test.json`.

Les anciens README ont été conservés pour ne pas modifier les autres modules.
Leurs consignes de déploiement et de conservation de l’ancien fichier de
configuration concernent leurs versions historiques. Pour cette livraison,
suivre `INSTALLATION_TEST.md` à la racine de l’archive.

Points d’entrée après configuration et connexion :

- `index.html` : accueil et bureau PSYLAB existants.
- `arcade/index.html` : Psy Arcade.
- `arcade/liaison-link/index.html` : le jeu V5.3 et ses parcours d’origine.
- `arcade/bank.html` : la banque partagée et le circuit éditorial.
- `profile.html` : profil existant, complété par une carte Liaison Link.

Aucune migration ne publie automatiquement les missions. Le contrôle du format
n’est pas une validation scientifique. Le jeu conserve sa charte collective.
