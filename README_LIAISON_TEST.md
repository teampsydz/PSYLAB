# PSYLAB — Liaison Link V5.3, intégration de test 0.2.0

Ce dossier contient la plateforme complète issue du dernier ZIP PSYLAB fourni,
avec l’intégration centralisée de Liaison Link dans Psy Arcade.

La configuration de connexion est volontairement vide. Renseigner un projet
Supabase **de test distinct** dans `psylab-config.js`, puis installer les migrations
de l’archive de livraison selon son guide d’installation. Ne pas remettre ici la
configuration de production.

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
