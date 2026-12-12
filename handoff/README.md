# Passation — realwheelpicker.com, branche de travail site/v21 (état au 12 déc. 2026, 14 h, La Réunion)

Ce dossier ne fait pas partie du site (rien ici n'est construit ni publié). Il sert à reprendre le travail
dans une nouvelle conversation. À supprimer avant de fusionner quoi que ce soit dans main.

## État exact
- main = PR #35 fusionnée (commit 5baeb1d). Production à jour avec tout ce qui précède.
- Rien de la vague « UI v21 » n'est fusionné ni en ligne. Le travail commencé est dans handoff/patches/ :
  chaque fichier est un `git diff --binary` par rapport à main (5baeb1d), à appliquer avec `git apply`.
  - layout.patch  (4 fichiers)  : calage de la roue au centre de la zone sous la barre, FAIT pour l'accueil
    seulement ; restent pondérée, oui/non, pages outils, action ou vérité, pile ou face, pro, etc.
  - nav.patch     (4 fichiers)  : barre du haut + menu « Plus d'outils » : commencé, non vérifié.
  - weighted.patch(3 fichiers)  : roue avec pourcentage : commencé (dont src/lib/weightedDraw.ts), non vérifié.
  - santa.patch   (17 fichiers) : Secret Santa : habillage de roue de Noël, polices dorées (OFL), début de
    décor ; non vérifié, non terminé.
  - oui/non : rien d'écrit.
  Aucun de ces lots n'a passé les contrôles : les relire avant de s'appuyer dessus.
- briefs/ : CHARTER.md (charte UI v2, 23 règles sourcées), GUIDE.md (méthode de travail des agents),
  RESEARCH.md (recherche UI, 328 lignes), MARKET.md (étude de marché, 351 lignes : titres et descriptions
  par langue, idées classées), SANTA_NEED.md (ce que les gens cherchent à Noël), santa-reference.png
  (image de référence donnée par Noé pour la direction artistique), et une fiche par chantier :
  TASK_layout, TASK_nav, TASK_weighted, TASK_santa, TASK_yesno, TASK_panel, TASK_bands, TASK_coin,
  TASK_names, TASK_giveaway. Les chemins /home/claude/... cités dedans sont ceux de l'ancienne session :
  les adapter.
- tools/ : scripts de contrôle hors ligne (typecheck.sh, check_astro_tags.py, final_qa.py, build_island.mjs,
  build_tw.mjs), scripts de mesure du centrage (center.mjs, disc.mjs), kit de rendu (harness-kit/).
  Ils supposaient esbuild et Playwright déjà installés dans l'ancienne session ; vérifier ce qui existe.

## Mesures de départ (site réel, 10 déc., 1440×900, 159 pages à roue)
- Largeur : roue centrée partout sauf /tirage-au-sort-professionnel et /wheel-spinner-for-presentations
  (248 px à gauche), /random-country-picker, /random-state-picker, /random-word-generator,
  /templates/number-wheel-1-10, /templates/science-topic-wheel (112 px à gauche).
- Hauteur : centre de la roue à 23 hauteurs différentes selon la page (500 à 589 px ; cible 478 px, milieu de
  la zone sous la barre de 56 px).
- Search Console, 28 jours : 231 clics, 5 130 impressions. /tirage-au-sort-pondere 144 clics (« roue de la
  chance avec pourcentage » position 2,6). /yes-no-wheel 1 021 impressions, 18 clics. Concours ≈ 1 000
  impressions. /wheel-of-names 128 impressions, 0 clic. /coin-flip 356 et /pile-ou-face 122, 0 clic.
