// Teams, order of passage, numbers: the texts of each page, in English, French,
// Spanish, Portuguese (Brazil), German and Italian (components/DrawToolPage.astro;
// the tool is components/DrawToolsIsland.tsx).
//
// Written from what the tool does (lib/groupDraw.ts): a Fisher–Yates shuffle
// driven by crypto.getRandomValues, team sizes that differ by one at most,
// numbers drawn without modulo bias, a share link that holds the result itself.
// The names of the buttons quoted here are the ones the tool shows in that
// language. Each page is written for its own readers (their sports, their
// school words, their lottery), not translated line by line.
//
// Addresses: the name competing tools give each draw in that language
// ("generador de equipos aleatorios", "orden aleatorio", "generador de
// números aleatorios"; "sorteador de times", "embaralhar lista", "sorteador
// de números"; "Gruppen einteilen", "Liste mischen", "Zufallszahlengenerator";
// "generatore di squadre casuali", "ordine casuale", "generatore di numeri
// casuali").

import type { DrawTool } from '@/components/DrawToolsIsland';

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface Link { href: string; title: string; desc: string }

/** The languages these pages exist in; the first one is the default of each hreflang cluster. */
export const DRAW_LANGS = ['en', 'fr', 'es', 'pt', 'de', 'it', 'ru', 'pl', 'tr', 'nl', 'ja', 'ko', 'vi', 'id'] as const;
export type DrawLang = (typeof DRAW_LANGS)[number];

export interface DrawPage {
  lang: DrawLang;
  tool: DrawTool;
  path: string;
  locale: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  homeLabel: string;
  crumb: string;
  stepsTitle: string;
  steps: Item[];
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  usesTitle: string;
  uses: Item[];
  textTitle: string;
  text: string[];
  faqTitle: string;
  faq: QA[];
  linksTitle: string;
  links: Link[];
}

export type DrawSlug =
  | 'tirage-au-sort-equipes'
  | 'ordre-de-passage-aleatoire'
  | 'tirage-au-sort-nombres'
  | 'random-team-generator'
  | 'list-randomizer'
  | 'random-number-generator'
  | 'generador-de-equipos-aleatorios'
  | 'orden-aleatorio'
  | 'generador-de-numeros-aleatorios'
  | 'sorteador-de-times'
  | 'embaralhar-lista'
  | 'sorteador-de-numeros'
  | 'gruppen-einteilen'
  | 'liste-mischen'
  | 'zufallszahlengenerator'
  | 'generatore-di-squadre-casuali'
  | 'ordine-casuale'
  | 'generatore-di-numeri-casuali'
  // Added languages: each one's slugs, and below each one's pages, stay
  // between that language's two markers.
  // <draw-lang ru> Russian
  // </draw-lang ru>
  // <draw-lang pl> Polish
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  // </draw-lang ja>
  // <draw-lang ko> Korean
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  | 'chia-nhom-ngau-nhien'
  | 'sap-xep-ngau-nhien'
  | 'quay-so-ngau-nhien'
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  | 'bagi-kelompok'
  | 'acak-urutan'
  | 'angka-acak'
  // </draw-lang id>
  ;

export const DRAW_PAGES: Record<DrawSlug, DrawPage> = {
  "tirage-au-sort-equipes": {
    "lang": "fr",
    "tool": "teams",
    "path": "/tirage-au-sort-equipes",
    "locale": "fr_FR",
    "title": "Tirage au sort d'équipes\u202F: générateur d'équipes aléatoires",
    "description": "Collez vos noms, choisissez le nombre d'équipes ou de personnes par équipe\u202F: des équipes de taille égale, tirées au hasard. Gratuit, sans inscription.",
    "h1": "Tirage au sort d'équipes",
    "sub": "Des équipes de taille égale, formées au hasard",
    "homeLabel": "Accueil",
    "crumb": "Tirage au sort d'équipes",
    "stepsTitle": "Comment faire des équipes au hasard",
    "steps": [
      {
        "title": "Collez vos noms",
        "text": "Un nom par ligne, ou importez un fichier Excel, CSV ou texte. La liste accepte jusqu'à 500 noms."
      },
      {
        "title": "Choisissez la répartition",
        "text": "Un nombre d'équipes, ou un nombre de personnes par équipe. La ligne au-dessus des équipes annonce le résultat avant le tirage\u202F: «\u202F13 noms · 4 équipes (4, 3, 3, 3)\u202F»."
      },
      {
        "title": "Formez les équipes",
        "text": "Les noms sont mélangés puis distribués un par un, comme des cartes. «\u202FRefaire les équipes\u202F» relance un tirage complet."
      },
      {
        "title": "Gardez le résultat",
        "text": "«\u202FCopier\u202F» donne le texte des équipes, «\u202FCopier le lien\u202F» une adresse qui rouvre ce résultat, et «\u202FImprimer\u202F» les sort sur papier."
      }
    ],
    "factsTitle": "Comment les équipes sont tirées",
    "factsLede": "Ce que l'outil fait quand vous appuyez sur le bouton.",
    "facts": [
      {
        "title": "Un mélange, puis une distribution",
        "text": "La liste est mélangée en entier par le générateur cryptographique de votre navigateur, <code>crypto.getRandomValues()</code>, puis les noms sont distribués à tour de rôle. Chaque personne a la même chance de tomber dans chaque équipe."
      },
      {
        "title": "Des équipes de taille égale",
        "text": "Les tailles ne diffèrent jamais de plus d'une personne. Avec un nombre de personnes par équipe, personne ne reste seul\u202F: 13 personnes par deux donnent cinq binômes et un trinôme."
      },
      {
        "title": "Le hasard, pas le niveau",
        "text": "L'outil ne connaît ni l'âge ni le niveau des joueurs\u202F: il tire au sort, il n'équilibre pas les forces. Plus bas, une méthode pour répartir les plus forts."
      },
      {
        "title": "Vos noms restent chez vous",
        "text": "La liste est enregistrée dans votre navigateur et n'est jamais envoyée. Le lien de partage contient le résultat après le signe #, une partie de l'adresse que le navigateur ne transmet pas au serveur."
      }
    ],
    "usesTitle": "À quoi sert un tirage au sort d'équipes",
    "uses": [
      {
        "title": "EPS et sport en club",
        "text": "Des équipes faites en dix secondes, sans le moment où l'on choisit ses coéquipiers et où quelqu'un reste le dernier."
      },
      {
        "title": "Travaux de groupe",
        "text": "Binômes, trinômes ou groupes de quatre pour un exposé ou un TP. Le tirage bouscule les habitudes de la classe."
      },
      {
        "title": "Tournois entre amis",
        "text": "Pétanque, baby-foot, jeux de société, e-sport\u202F: collez les prénoms, fixez le nombre d'équipes, affichez le résultat sur l'écran."
      },
      {
        "title": "Séminaires et ateliers",
        "text": "Des tables de taille égale pour un atelier ou un brise-glace, avec des personnes qui ne travaillent pas ensemble d'habitude."
      }
    ],
    "textTitle": "Répartir les plus forts\u202F: la méthode des chapeaux",
    "text": [
      "Un tirage au sort pur peut réunir les trois meilleurs joueurs dans la même équipe. Si le niveau compte, faites comme les tirages de compétitions\u202F: un chapeau par niveau. Tirez d'abord les têtes de série, une par équipe, puis le reste du groupe.",
      "Avec cet outil\u202F: collez seulement les joueurs les plus forts, autant que d'équipes, et formez les équipes\u202F: chacune en reçoit un. Notez le résultat, puis recommencez avec les autres joueurs et le même nombre d'équipes, et réunissez les deux tirages. Chaque équipe a son joueur fort, et tout le reste est dû au hasard."
    ],
    "faqTitle": "Questions sur le tirage au sort d'équipes",
    "faq": [
      {
        "q": "Comment faire des équipes au hasard\u202F?",
        "a": "Collez un nom par ligne, choisissez un nombre d'équipes ou de personnes par équipe, puis appuyez sur «\u202FFormer les équipes\u202F». La liste est mélangée et les noms sont distribués un par un. C'est gratuit et sans inscription."
      },
      {
        "q": "Que se passe-t-il si le compte ne tombe pas juste\u202F?",
        "a": "Les tailles diffèrent d'une personne au plus. Avec un nombre de personnes par équipe, les personnes en trop rejoignent une équipe, ou forment une équipe de plus quand elles sont assez nombreuses\u202F: personne ne reste seul. La ligne au-dessus des équipes indique les tailles avant le tirage."
      },
      {
        "q": "Les équipes sont-elles équilibrées en niveau\u202F?",
        "a": "Non. Le tirage est entièrement dû au hasard et ne tient compte ni du niveau ni de l'âge. Pour répartir les plus forts, tirez-les d'abord à part, un par équipe, puis tirez le reste du groupe."
      },
      {
        "q": "Peut-on désigner des capitaines\u202F?",
        "a": "Oui\u202F: activez «\u202FDésigner un capitaine par équipe\u202F». Le premier nom distribué à chaque équipe est marqué capitaine. Comme la liste est mélangée avant la distribution, chaque personne a la même chance de l'être."
      },
      {
        "q": "Comment garder ou partager le résultat\u202F?",
        "a": "«\u202FCopier\u202F» place le texte des équipes dans le presse-papiers, prêt à coller dans un message. «\u202FCopier le lien\u202F» donne une adresse qui rouvre ce résultat avec sa date. «\u202FImprimer\u202F» n'imprime que les équipes."
      },
      {
        "q": "Le lien prouve-t-il que le tirage est honnête\u202F?",
        "a": "Non\u202F: le lien contient le résultat, il ne dit pas combien de tirages ont été faits avant. Pour un tirage à enjeu, faites-le devant les participants, ou utilisez le <a class=\"link-ink\" href=\"/tirage-au-sort-professionnel\">tirage au sort professionnel</a>, qui affiche une empreinte du résultat avant de tourner."
      },
      {
        "q": "Mes noms sont-ils enregistrés\u202F?",
        "a": "Dans votre navigateur seulement, pour les retrouver à votre prochaine visite et dans les autres outils de tirage. Rien n'est envoyé à un serveur\u202F; «\u202FEffacer\u202F» vide la liste."
      }
    ],
    "linksTitle": "D'autres tirages au sort",
    "links": [
      {
        "href": "/tirage-au-sort",
        "title": "Tirage au sort en ligne",
        "desc": "La roue\u202F: un gagnant tiré au hasard dans votre liste."
      },
      {
        "href": "/ordre-de-passage-aleatoire",
        "title": "Ordre de passage aléatoire",
        "desc": "La même liste, mélangée et numérotée."
      },
      {
        "href": "/tirage-au-sort-nombres",
        "title": "Tirage au sort de nombres",
        "desc": "Un ou plusieurs nombres entre deux bornes."
      },
      {
        "href": "/roue-des-noms",
        "title": "Roue des noms",
        "desc": "Tirez un prénom à la fois, devant la classe."
      },
      {
        "href": "/comment-faire-un-tirage-au-sort",
        "title": "Comment faire un tirage au sort",
        "desc": "La méthode en cinq étapes\u202F: règle, liste, tirage, témoins, trace."
      },
      {
        "href": "/tirage-au-sort-professionnel",
        "title": "Tirage au sort professionnel",
        "desc": "Plein écran et tirage vérifiable, pour un événement."
      }
    ]
  },
  "ordre-de-passage-aleatoire": {
    "lang": "fr",
    "tool": "order",
    "path": "/ordre-de-passage-aleatoire",
    "locale": "fr_FR",
    "title": "Ordre de passage aléatoire\u202F: tirage au sort d'une liste",
    "description": "Collez vos noms et tirez un ordre de passage au hasard\u202F: liste numérotée, à copier, partager ou imprimer. Pour les oraux, exposés et tournois. Gratuit.",
    "h1": "Ordre de passage aléatoire",
    "sub": "Mélangez une liste, obtenez un ordre numéroté",
    "homeLabel": "Accueil",
    "crumb": "Ordre de passage aléatoire",
    "stepsTitle": "Comment tirer au sort un ordre de passage",
    "steps": [
      {
        "title": "Collez votre liste",
        "text": "Un nom par ligne\u202F: élèves, candidats, équipes, sujets. Vous pouvez aussi importer un fichier Excel, CSV ou texte."
      },
      {
        "title": "Tirez l'ordre",
        "text": "Appuyez sur «\u202FTirer l'ordre de passage\u202F». La liste entière est mélangée et chaque nom reçoit son rang."
      },
      {
        "title": "Affichez, copiez, imprimez",
        "text": "L'ordre est lisible sur un vidéoprojecteur. «\u202FCopier\u202F» donne la liste numérotée, «\u202FCopier le lien\u202F» une adresse qui rouvre ce résultat, «\u202FImprimer\u202F» une feuille à afficher."
      }
    ],
    "factsTitle": "Comment l'ordre est tiré",
    "factsLede": "Un mélange complet, pas une suite de tirages.",
    "facts": [
      {
        "title": "Un mélange de Fisher-Yates",
        "text": "L'outil applique le mélange de Fisher-Yates avec le générateur cryptographique du navigateur, <code>crypto.getRandomValues()</code>. Tous les ordres possibles ont la même probabilité\u202F: 120 pour 5 noms, plus de 3,6 millions pour 10."
      },
      {
        "title": "Chaque nom, une seule fois",
        "text": "C'est un tirage sans remise\u202F: personne ne passe deux fois, personne n'est oublié. Deux lignes identiques comptent pour deux personnes\u202F; quand un nom est répété, un bouton propose de retirer les doublons."
      },
      {
        "title": "Aucune place n'est favorisée",
        "text": "Être en haut ou en bas de votre liste ne change rien\u202F: chaque personne a la même chance d'obtenir chaque rang, le premier comme le dernier."
      },
      {
        "title": "Vos noms restent chez vous",
        "text": "La liste est enregistrée dans votre navigateur et n'est jamais envoyée. Le lien de partage contient le résultat après le signe #, une partie de l'adresse que le navigateur ne transmet pas au serveur."
      }
    ],
    "usesTitle": "Quand tirer un ordre de passage",
    "uses": [
      {
        "title": "Oraux et soutenances",
        "text": "L'ordre des candidats tiré devant la classe\u202F: plus de discussion sur qui passe en premier."
      },
      {
        "title": "Exposés et récitations",
        "text": "Un ordre pour la séance, imprimé ou affiché au tableau, que tout le monde a vu tirer."
      },
      {
        "title": "Tournois et concours",
        "text": "L'ordre de jeu, l'ordre de service ou l'attribution des couloirs, sans passer par des papiers pliés."
      },
      {
        "title": "Réunions",
        "text": "L'ordre des prises de parole d'un tour de table, pour que ce ne soit pas toujours la même personne qui commence."
      }
    ],
    "textTitle": "Tout l'ordre d'un coup, ou un nom à la fois\u202F?",
    "text": [
      "Deux façons de tirer donnent le même hasard. Tirer tout l'ordre d'un coup convient quand il faut l'annoncer ou l'afficher à l'avance\u202F: chacun sait quand il passe. Tirer un nom à la fois, avec la <a class=\"link-ink\" href=\"/roue-des-noms\">roue des noms</a> et son bouton «\u202FRetirer le gagnant et relancer\u202F», garde le suspense\u202F: personne ne sait qui sera le suivant.",
      "Mathématiquement, c'est le même tirage sans remise\u202F: dans les deux cas, chaque ordre complet a la même probabilité. Choisissez selon l'ambiance que vous voulez, pas selon l'équité."
    ],
    "faqTitle": "Questions sur l'ordre de passage",
    "faq": [
      {
        "q": "Comment tirer au sort un ordre de passage\u202F?",
        "a": "Collez un nom par ligne et appuyez sur «\u202FTirer l'ordre de passage\u202F». La liste est mélangée en entier et numérotée. C'est gratuit, sans inscription, et la liste reste dans votre navigateur."
      },
      {
        "q": "L'ordre est-il vraiment aléatoire\u202F?",
        "a": "Oui. Le mélange utilise crypto.getRandomValues(), le générateur cryptographique du navigateur, avec la méthode de Fisher-Yates\u202F: tous les ordres possibles ont exactement la même probabilité."
      },
      {
        "q": "Peut-on tirer l'ordre de plusieurs groupes\u202F?",
        "a": "Oui, un groupe à la fois\u202F: collez la liste du premier groupe, tirez, copiez ou imprimez le résultat, puis recommencez avec le suivant. Pour répartir d'abord les personnes en groupes, utilisez le <a class=\"link-ink\" href=\"/tirage-au-sort-equipes\">tirage au sort d'équipes</a>."
      },
      {
        "q": "Peut-on attribuer des sujets au hasard\u202F?",
        "a": "Oui\u202F: tirez l'ordre des élèves, puis l'ordre des sujets, et associez les deux listes rang par rang. Le premier élève reçoit le premier sujet, et ainsi de suite."
      },
      {
        "q": "Comment afficher l'ordre au vidéoprojecteur ou l'imprimer\u202F?",
        "a": "Le résultat s'affiche sur une feuille numérotée, en deux colonnes quand la liste est longue. «\u202FImprimer\u202F» n'imprime que cette feuille, sans le reste de la page."
      },
      {
        "q": "Comment prouver que l'ordre n'a été tiré qu'une fois\u202F?",
        "a": "Tirez-le devant les personnes concernées\u202F: c'est la seule preuve qui vaille. Le lien de partage rouvre le résultat avec sa date, mais il ne dit pas combien de tirages l'ont précédé."
      }
    ],
    "linksTitle": "D'autres tirages au sort",
    "links": [
      {
        "href": "/tirage-au-sort-equipes",
        "title": "Tirage au sort d'équipes",
        "desc": "La même liste, répartie en équipes de taille égale."
      },
      {
        "href": "/roue-des-noms",
        "title": "Roue des noms",
        "desc": "Un nom à la fois, pour garder le suspense."
      },
      {
        "href": "/tirage-au-sort",
        "title": "Tirage au sort en ligne",
        "desc": "La roue\u202F: un gagnant tiré au hasard dans votre liste."
      },
      {
        "href": "/tirage-au-sort-nombres",
        "title": "Tirage au sort de nombres",
        "desc": "Un ou plusieurs nombres entre deux bornes."
      },
      {
        "href": "/tirage-aleatoire",
        "title": "Tirage aléatoire",
        "desc": "Une liste, un nom, en un clic."
      },
      {
        "href": "/comment-faire-un-tirage-au-sort",
        "title": "Comment faire un tirage au sort",
        "desc": "La méthode en cinq étapes\u202F: règle, liste, tirage, témoins, trace."
      }
    ]
  },
  "tirage-au-sort-nombres": {
    "lang": "fr",
    "tool": "numbers",
    "path": "/tirage-au-sort-nombres",
    "locale": "fr_FR",
    "title": "Tirage au sort de nombres\u202F: générateur aléatoire",
    "description": "Tirez un ou plusieurs nombres au hasard entre deux bornes, avec ou sans doublon\u202F: numéros de tombola, numéro gagnant, dé. Gratuit, sans inscription.",
    "h1": "Tirage au sort de nombres",
    "sub": "Un ou plusieurs nombres, entre deux bornes",
    "homeLabel": "Accueil",
    "crumb": "Tirage au sort de nombres",
    "stepsTitle": "Comment tirer des nombres au hasard",
    "steps": [
      {
        "title": "Fixez l'intervalle",
        "text": "Le plus petit et le plus grand nombre possibles, tous deux compris\u202F: de 1 à 100, de 1 à 6 pour un dé, de 1 au nombre de billets vendus pour une tombola."
      },
      {
        "title": "Choisissez combien de nombres",
        "text": "De 1 à 100 par tirage. «\u202FSans doublon\u202F» garantit que le même nombre ne sort pas deux fois."
      },
      {
        "title": "Tirez",
        "text": "Les boules sortent une à une. «\u202FTrier du plus petit au plus grand\u202F» les range\u202F; «\u202FCopier\u202F» donne la liste, «\u202FCopier le lien\u202F» une adresse qui rouvre ce résultat."
      }
    ],
    "factsTitle": "Comment les nombres sont tirés",
    "factsLede": "Ce qui donne à chaque nombre la même chance.",
    "facts": [
      {
        "title": "Un générateur cryptographique",
        "text": "Chaque nombre vient de <code>crypto.getRandomValues()</code>, le générateur cryptographique du navigateur, et non d'une formule prévisible."
      },
      {
        "title": "Aucun nombre favorisé",
        "text": "L'outil écarte les valeurs qui déséquilibreraient le tirage (le «\u202Fbiais du modulo\u202F»)\u202F: chaque nombre de l'intervalle a exactement la même probabilité."
      },
      {
        "title": "Avec ou sans remise",
        "text": "«\u202FSans doublon\u202F» est un tirage sans remise\u202F: un nombre sorti ne peut plus sortir. Désactivez-le pour un tirage avec remise, comme plusieurs lancers d'un dé."
      },
      {
        "title": "Rien n'est envoyé",
        "text": "Le tirage se fait dans votre navigateur. Vos réglages y sont gardés pour votre prochaine visite."
      }
    ],
    "usesTitle": "À quoi sert un tirage de nombres",
    "uses": [
      {
        "title": "Tombola et loterie d'association",
        "text": "Numérotez les billets, fixez l'intervalle de 1 au dernier billet vendu, tirez autant de numéros qu'il y a de lots."
      },
      {
        "title": "Gagnant d'un concours",
        "text": "Numérotez les participations dans l'ordre d'arrivée, puis tirez un nombre\u202F: le rang tiré désigne le gagnant."
      },
      {
        "title": "Dés et jeux",
        "text": "Un dé à 6, 20 ou 100 faces\u202F: fixez l'intervalle et désactivez «\u202FSans doublon\u202F» pour lancer plusieurs dés."
      },
      {
        "title": "Exercices et échantillons",
        "text": "Un numéro de question, une page au hasard, un échantillon de lignes dans un tableau."
      }
    ],
    "textTitle": "Avec remise ou sans remise\u202F: lequel choisir\u202F?",
    "text": [
      "Dans un tirage sans remise, chaque nombre ne peut sortir qu'une fois\u202F: c'est le cas d'une tombola, où un billet ne gagne qu'un lot. Dans un tirage avec remise, le nombre tiré redevient disponible\u202F: c'est un dé qu'on relance, où le 6 peut sortir trois fois de suite.",
      "La différence change les probabilités. Tirer 5 nombres sans remise entre 1 et 49 donne 1 906 884 combinaisons possibles, toutes aussi probables. Avec remise, chaque tirage est indépendant du précédent\u202F: un nombre déjà sorti a autant de chances de ressortir que les autres."
    ],
    "faqTitle": "Questions sur le tirage de nombres",
    "faq": [
      {
        "q": "Comment tirer un nombre au hasard\u202F?",
        "a": "Indiquez le plus petit et le plus grand nombre, laissez «\u202FCombien\u202F» sur 1 et appuyez sur «\u202FTirer les nombres\u202F». Les deux bornes font partie du tirage."
      },
      {
        "q": "Le tirage est-il vraiment aléatoire\u202F?",
        "a": "Oui. Les nombres viennent de crypto.getRandomValues(), le générateur cryptographique du navigateur, et l'outil corrige le biais du modulo\u202F: chaque nombre de l'intervalle a exactement la même probabilité."
      },
      {
        "q": "Peut-on tirer plusieurs nombres sans doublon\u202F?",
        "a": "Oui, jusqu'à 100 par tirage. Avec «\u202FSans doublon\u202F», un nombre ne sort qu'une fois\u202F; il faut donc que l'intervalle contienne au moins autant de nombres que vous en demandez."
      },
      {
        "q": "Peut-on utiliser des nombres négatifs ou très grands\u202F?",
        "a": "Oui\u202F: des nombres entiers, négatifs compris, sur un intervalle d'un milliard de valeurs au plus. Les nombres à virgule ne sont pas pris en charge."
      },
      {
        "q": "Comment désigner le gagnant d'un concours avec un nombre\u202F?",
        "a": "Numérotez les participants dans un ordre que tout le monde peut vérifier, par exemple l'ordre des commentaires, annoncez la règle à l'avance, puis tirez un nombre entre 1 et le nombre de participants. Pour tirer directement parmi des noms, utilisez la <a class=\"link-ink\" href=\"/tirage-au-sort\">roue de tirage au sort</a>."
      },
      {
        "q": "Cet outil peut-il prédire les numéros du loto\u202F?",
        "a": "Non. Il tire des nombres au hasard\u202F: aucun outil ne peut prévoir un tirage à venir, et un nombre déjà sorti n'est ni plus ni moins probable au tirage suivant."
      }
    ],
    "linksTitle": "D'autres tirages au sort",
    "links": [
      {
        "href": "/tirage-au-sort",
        "title": "Tirage au sort en ligne",
        "desc": "La roue\u202F: un gagnant tiré au hasard dans votre liste."
      },
      {
        "href": "/tirage-au-sort-equipes",
        "title": "Tirage au sort d'équipes",
        "desc": "Une liste répartie en équipes de taille égale."
      },
      {
        "href": "/ordre-de-passage-aleatoire",
        "title": "Ordre de passage aléatoire",
        "desc": "Une liste mélangée et numérotée."
      },
      {
        "href": "/pile-ou-face",
        "title": "Pile ou face",
        "desc": "Une pièce qui tourne en l'air, exactement 50/50."
      },
      {
        "href": "/comment-faire-un-tirage-au-sort",
        "title": "Comment faire un tirage au sort",
        "desc": "La méthode en cinq étapes\u202F: règle, liste, tirage, témoins, trace."
      },
      {
        "href": "/roue-oui-ou-non",
        "title": "Roue oui ou non",
        "desc": "Une question, une réponse au hasard."
      }
    ]
  },
  "random-team-generator": {
    "lang": "en",
    "tool": "teams",
    "path": "/random-team-generator",
    "locale": "en_US",
    "title": "Random Team Generator: Split a List into Even Teams",
    "description": "Paste your names, choose the number of teams or people per team, and get even teams picked at random. Copy, share or print the result. Free, no sign-up.",
    "h1": "Random Team Generator",
    "sub": "Even teams, picked by chance",
    "homeLabel": "Home",
    "crumb": "Random Team Generator",
    "stepsTitle": "How to make random teams",
    "steps": [
      {
        "title": "Paste your names",
        "text": "One name per line, or import an Excel, CSV or text file. The list takes up to 500 names."
      },
      {
        "title": "Choose how to split",
        "text": "A number of teams, or a number of people per team. The line above the teams gives the result before the draw: \"13 names · 4 teams (4, 3, 3, 3)\"."
      },
      {
        "title": "Make the teams",
        "text": "The names are shuffled, then dealt one at a time like cards. \"Make new teams\" runs a whole new draw."
      },
      {
        "title": "Keep the result",
        "text": "\"Copy\" gives the teams as text, \"Copy link\" an address that reopens this result, and \"Print\" puts them on paper."
      }
    ],
    "factsTitle": "How the teams are drawn",
    "factsLede": "What the tool does when you press the button.",
    "facts": [
      {
        "title": "A shuffle, then a deal",
        "text": "The whole list is shuffled by your browser's cryptographic generator, <code>crypto.getRandomValues()</code>, then the names are dealt to each team in turn. Every person has the same chance of landing in every team."
      },
      {
        "title": "Teams of even size",
        "text": "Sizes never differ by more than one person. With a number of people per team, nobody is left alone: 13 people in pairs make five pairs and one group of three."
      },
      {
        "title": "Chance, not skill",
        "text": "The tool knows nothing about age or skill: it draws at random, it does not balance strength. Further down, a way to spread your strongest players."
      },
      {
        "title": "Your names stay with you",
        "text": "The list is saved in your browser and never sent. The share link holds the result after the # sign, a part of the address browsers do not send to the server."
      }
    ],
    "usesTitle": "When to draw teams at random",
    "uses": [
      {
        "title": "PE class and club sport",
        "text": "Teams made in ten seconds, without the moment when captains pick and someone is left until last."
      },
      {
        "title": "Group work",
        "text": "Pairs, threes or groups of four for a project or a lab. The draw breaks up the usual groups."
      },
      {
        "title": "Game nights and tournaments",
        "text": "Board games, five-a-side, esports: paste the names, set the number of teams, put the result on the screen."
      },
      {
        "title": "Workshops and offsites",
        "text": "Tables of even size for a workshop or an icebreaker, with people who do not usually work together."
      }
    ],
    "textTitle": "Spreading the strongest players: draw in pots",
    "text": [
      "A pure random draw can put your three best players on the same team. When skill matters, do what competition draws do: one pot per level. Draw the seeded players first, one per team, then the rest of the group.",
      "With this tool: paste only the strongest players, as many as there are teams, and make the teams: each team gets one. Note the result, then do it again with the other players and the same number of teams, and put the two draws together. Each team has its strong player, and everything else is down to chance."
    ],
    "faqTitle": "Questions about the team generator",
    "faq": [
      {
        "q": "How do I make random teams?",
        "a": "Paste one name per line, choose a number of teams or of people per team, then press \"Make the teams\". The list is shuffled and the names are dealt one at a time. It is free and needs no account."
      },
      {
        "q": "What happens when the numbers don't divide evenly?",
        "a": "Team sizes differ by one person at most. With a number of people per team, the people left over join a team, or form one more team when there are enough of them: nobody is left alone. The line above the teams gives the sizes before the draw."
      },
      {
        "q": "Are the teams balanced by skill?",
        "a": "No. The draw is pure chance and takes no account of skill or age. To spread your strongest players, draw them first on their own, one per team, then draw the rest of the group."
      },
      {
        "q": "Can it pick team captains?",
        "a": "Yes: turn on \"Name a captain for each team\". The first name dealt to each team is marked as captain. Because the list is shuffled before the deal, everyone has the same chance of being one."
      },
      {
        "q": "How do I keep or share the result?",
        "a": "\"Copy\" puts the teams on the clipboard as text, ready to paste in a message. \"Copy link\" gives an address that reopens this result with its date. \"Print\" prints the teams only."
      },
      {
        "q": "Does the link prove the draw was fair?",
        "a": "No: the link holds the result; it does not say how many draws were made before it. For a draw with stakes, make it in front of the people concerned."
      },
      {
        "q": "Are my names stored?",
        "a": "In your browser only, so you find them on your next visit and in the other draw tools. Nothing is sent to a server; \"Clear\" empties the list."
      }
    ],
    "linksTitle": "Other ways to draw",
    "links": [
      {
        "href": "/list-randomizer",
        "title": "List Randomizer",
        "desc": "The same list, shuffled into a numbered order."
      },
      {
        "href": "/random-number-generator",
        "title": "Random Number Generator",
        "desc": "One number or several, between two bounds."
      },
      {
        "href": "/",
        "title": "Wheel Picker",
        "desc": "The wheel: one winner picked at random from your list."
      },
      {
        "href": "/classroom-picker",
        "title": "Classroom Picker",
        "desc": "Call on one student at a time, nobody twice."
      },
      {
        "href": "/wheel-of-names",
        "title": "Wheel of Names",
        "desc": "A name picked on a spinning wheel."
      },
      {
        "href": "/weighted-random-picker",
        "title": "Weighted Wheel",
        "desc": "When one entry should have better odds than another."
      }
    ]
  },
  "list-randomizer": {
    "lang": "en",
    "tool": "order",
    "path": "/list-randomizer",
    "locale": "en_US",
    "title": "List Randomizer: Shuffle Names into a Random Order",
    "description": "Paste a list and shuffle it into a random, numbered order: speaking order, turn order, running order. Copy, share or print the result. Free, no sign-up.",
    "h1": "List Randomizer",
    "sub": "Shuffle a list, get a numbered order",
    "homeLabel": "Home",
    "crumb": "List Randomizer",
    "stepsTitle": "How to put a list in random order",
    "steps": [
      {
        "title": "Paste your list",
        "text": "One entry per line: students, speakers, teams, topics. You can also import an Excel, CSV or text file."
      },
      {
        "title": "Shuffle it",
        "text": "Press \"Shuffle the list\". The whole list is shuffled and every entry gets its rank."
      },
      {
        "title": "Show, copy, print",
        "text": "The order reads well on a projector. \"Copy\" gives the numbered list, \"Copy link\" an address that reopens this result, and \"Print\" a sheet to pin up."
      }
    ],
    "factsTitle": "How the order is drawn",
    "factsLede": "One full shuffle, not a series of picks.",
    "facts": [
      {
        "title": "A Fisher–Yates shuffle",
        "text": "The tool runs a Fisher–Yates shuffle with the browser's cryptographic generator, <code>crypto.getRandomValues()</code>. Every possible order is equally likely: 120 of them for 5 names, more than 3.6 million for 10."
      },
      {
        "title": "Every entry, exactly once",
        "text": "It is a draw without replacement: nobody goes twice, nobody is left out. Two identical lines count as two people; when a name is repeated, a button offers to remove the duplicates."
      },
      {
        "title": "No position is favoured",
        "text": "Being at the top or the bottom of your list changes nothing: every entry has the same chance of every rank, first or last."
      },
      {
        "title": "Your names stay with you",
        "text": "The list is saved in your browser and never sent. The share link holds the result after the # sign, a part of the address browsers do not send to the server."
      }
    ],
    "usesTitle": "When to shuffle a list",
    "uses": [
      {
        "title": "Presentations and oral exams",
        "text": "The speaking order drawn in front of the class: no more arguing about who goes first."
      },
      {
        "title": "Turn order for games",
        "text": "Who plays first, who serves, who gets which lane, without folded slips of paper."
      },
      {
        "title": "Meetings and stand-ups",
        "text": "The order of a round-table, so it is not always the same person who starts."
      },
      {
        "title": "Assigning topics",
        "text": "Shuffle the people, shuffle the topics, then pair the two lists rank by rank."
      }
    ],
    "textTitle": "A whole order, or one name at a time?",
    "text": [
      "Two ways of drawing give the same randomness. Drawing the whole order at once suits a schedule you announce or pin up: everyone knows when their turn comes. Drawing one name at a time with the <a class=\"link-ink\" href=\"/random-picker-no-repeat\">no-repeat picker</a> keeps the suspense: nobody knows who is next.",
      "Mathematically it is the same draw without replacement: either way, every complete order is equally likely. Choose for the mood you want, not for fairness."
    ],
    "faqTitle": "Questions about the list randomizer",
    "faq": [
      {
        "q": "How do I put a list in random order?",
        "a": "Paste one entry per line and press \"Shuffle the list\". The whole list is shuffled and numbered. It is free, needs no account, and the list stays in your browser."
      },
      {
        "q": "Is the order really random?",
        "a": "Yes. The shuffle uses crypto.getRandomValues(), the browser's cryptographic generator, with the Fisher–Yates method: every possible order has exactly the same probability."
      },
      {
        "q": "Can I shuffle several groups?",
        "a": "Yes, one group at a time: paste the first group, shuffle, copy or print the result, then do the next. To split people into groups first, use the <a class=\"link-ink\" href=\"/random-team-generator\">random team generator</a>."
      },
      {
        "q": "Can I assign topics at random?",
        "a": "Yes: shuffle the people, then shuffle the topics, and pair the two lists rank by rank. The first person gets the first topic, and so on."
      },
      {
        "q": "How do I show or print the order?",
        "a": "The result is a numbered sheet, in two columns when the list is long. \"Print\" prints that sheet only, without the rest of the page."
      },
      {
        "q": "How can I show the list was shuffled only once?",
        "a": "Shuffle it in front of the people concerned: that is the only real proof. The share link reopens the result with its date, but it does not say how many shuffles came before it."
      }
    ],
    "linksTitle": "Other ways to draw",
    "links": [
      {
        "href": "/random-team-generator",
        "title": "Random Team Generator",
        "desc": "The same list, split into teams of even size."
      },
      {
        "href": "/random-picker-no-repeat",
        "title": "No-Repeat Picker",
        "desc": "One name at a time, to keep the suspense."
      },
      {
        "href": "/",
        "title": "Wheel Picker",
        "desc": "The wheel: one winner picked at random from your list."
      },
      {
        "href": "/random-number-generator",
        "title": "Random Number Generator",
        "desc": "One number or several, between two bounds."
      },
      {
        "href": "/classroom-picker",
        "title": "Classroom Picker",
        "desc": "Call on one student at a time, nobody twice."
      },
      {
        "href": "/secret-santa-generator",
        "title": "Secret Santa Generator",
        "desc": "Who gives to whom: one private link per person."
      }
    ]
  },
  "random-number-generator": {
    "lang": "en",
    "tool": "numbers",
    "path": "/random-number-generator",
    "locale": "en_US",
    "title": "Random Number Generator: Pick Numbers in Any Range",
    "description": "Draw one or several random numbers between two bounds, with or without repeats: raffle numbers, a winning number, a die. Free, no sign-up.",
    "h1": "Random Number Generator",
    "sub": "One number or several, between two bounds",
    "homeLabel": "Home",
    "crumb": "Random Number Generator",
    "stepsTitle": "How to draw random numbers",
    "steps": [
      {
        "title": "Set the range",
        "text": "The lowest and the highest possible number, both included: 1 to 100, 1 to 6 for a die, 1 to the number of tickets sold for a raffle."
      },
      {
        "title": "Choose how many",
        "text": "From 1 to 100 numbers per draw. \"No repeats\" makes sure the same number cannot come out twice."
      },
      {
        "title": "Draw",
        "text": "The balls come out one by one. \"Sort from lowest to highest\" puts them in order; \"Copy\" gives the list, \"Copy link\" an address that reopens this result."
      }
    ],
    "factsTitle": "How the numbers are drawn",
    "factsLede": "What makes every number equally likely.",
    "facts": [
      {
        "title": "A cryptographic generator",
        "text": "Every number comes from <code>crypto.getRandomValues()</code>, the browser's cryptographic generator, not from a predictable formula."
      },
      {
        "title": "No number is favoured",
        "text": "The tool sets aside the values that would tilt the draw (the \"modulo bias\"): every number in the range has exactly the same probability."
      },
      {
        "title": "With or without replacement",
        "text": "\"No repeats\" is a draw without replacement: a number that has come out cannot come out again. Turn it off for a draw with replacement, like several rolls of a die."
      },
      {
        "title": "Nothing is sent",
        "text": "The draw happens in your browser. Your settings are kept there for your next visit."
      }
    ],
    "usesTitle": "What a number draw is for",
    "uses": [
      {
        "title": "Raffles",
        "text": "Number the tickets, set the range from 1 to the last ticket sold, draw as many numbers as there are prizes."
      },
      {
        "title": "A contest winner",
        "text": "Number the entries in the order they arrived, then draw one number: its rank names the winner."
      },
      {
        "title": "Dice and games",
        "text": "A 6-, 20- or 100-sided die: set the range and turn off \"No repeats\" to roll several dice."
      },
      {
        "title": "Exercises and samples",
        "text": "A question number, a random page, a sample of rows in a table."
      }
    ],
    "textTitle": "With or without replacement: which one?",
    "text": [
      "In a draw without replacement, each number can come out only once: a raffle, where a ticket wins one prize. In a draw with replacement, the number drawn goes back in: a die you roll again, where a 6 can come up three times in a row.",
      "The difference changes the odds. Drawing 5 numbers without replacement between 1 and 49 gives 1,906,884 possible combinations, all equally likely. With replacement, each draw is independent of the one before: a number that has just come out is as likely as any other to come out again."
    ],
    "faqTitle": "Questions about the number generator",
    "faq": [
      {
        "q": "How do I pick a random number?",
        "a": "Enter the lowest and the highest number, leave \"How many\" on 1 and press \"Draw the numbers\". Both bounds are part of the draw."
      },
      {
        "q": "Is it really random?",
        "a": "Yes. The numbers come from crypto.getRandomValues(), the browser's cryptographic generator, and the tool corrects the modulo bias: every number in the range has exactly the same probability."
      },
      {
        "q": "Can I draw several numbers with no repeats?",
        "a": "Yes, up to 100 per draw. With \"No repeats\", a number comes out only once, so the range must hold at least as many numbers as you ask for."
      },
      {
        "q": "Can I use negative or very large numbers?",
        "a": "Yes: whole numbers, negatives included, over a range of one billion values at most. Decimals are not supported."
      },
      {
        "q": "How do I pick a contest winner with a number?",
        "a": "Number the entrants in an order everyone can check, such as the order of the comments, announce the rule beforehand, then draw a number between 1 and the number of entrants. To draw straight from names, use the <a class=\"link-ink\" href=\"/\">wheel picker</a>."
      },
      {
        "q": "What is the difference with the number wheel?",
        "a": "The <a class=\"link-ink\" href=\"/random-number-picker\">random number wheel</a> puts a short range on a spinning wheel, one slice per number. This generator handles wide ranges and several numbers at once."
      },
      {
        "q": "Can it predict lottery numbers?",
        "a": "No. It draws numbers at random: no tool can foresee a future draw, and a number that has already come out is neither more nor less likely next time."
      }
    ],
    "linksTitle": "Other ways to draw",
    "links": [
      {
        "href": "/random-number-picker",
        "title": "Random Number Wheel",
        "desc": "A short range on a spinning wheel, one slice per number."
      },
      {
        "href": "/random-team-generator",
        "title": "Random Team Generator",
        "desc": "A list split into teams of even size."
      },
      {
        "href": "/list-randomizer",
        "title": "List Randomizer",
        "desc": "A list shuffled into a numbered order."
      },
      {
        "href": "/",
        "title": "Wheel Picker",
        "desc": "The wheel: one winner picked at random from your list."
      },
      {
        "href": "/coin-flip",
        "title": "Coin Flip",
        "desc": "Heads or tails, exactly 50/50."
      },
      {
        "href": "/yes-no-wheel",
        "title": "Yes or No Wheel",
        "desc": "A question, an answer picked by chance."
      }
    ]
  },
  "generador-de-equipos-aleatorios": {
    "lang": "es",
    "tool": "teams",
    "path": "/generador-de-equipos-aleatorios",
    "locale": "es_ES",
    "title": "Generador de equipos aleatorios: sorteo de equipos gratis",
    "description": "Pega los nombres, elige cuántos equipos o cuántas personas por equipo y sortea: equipos del mismo tamaño, hechos al azar. Gratis y sin registro.",
    "h1": "Generador de equipos aleatorios",
    "sub": "Equipos del mismo tamaño, hechos al azar",
    "homeLabel": "Inicio",
    "crumb": "Generador de equipos aleatorios",
    "stepsTitle": "Cómo hacer equipos al azar",
    "steps": [
      {
        "title": "Pega los nombres",
        "text": "Un nombre por línea, o importa un archivo de Excel, CSV o texto. La lista admite hasta 500 nombres."
      },
      {
        "title": "Elige el reparto",
        "text": "«Número de equipos» o «Personas por equipo». La línea que hay sobre los equipos anuncia el resultado antes del sorteo: «13 nombres · 4 equipos (4, 3, 3, 3)»."
      },
      {
        "title": "Forma los equipos",
        "text": "Pulsa «Formar los equipos»: los nombres se barajan y se reparten de uno en uno, como las cartas. «Formar otros equipos» repite el sorteo entero."
      },
      {
        "title": "Guarda el resultado",
        "text": "«Copiar» te da los equipos en texto, listos para pegar en el grupo de WhatsApp; «Copiar enlace», una dirección que vuelve a abrir este resultado; «Imprimir» los saca en papel."
      }
    ],
    "factsTitle": "Cómo se sortean los equipos",
    "factsLede": "Lo que hace la herramienta cuando pulsas el botón.",
    "facts": [
      {
        "title": "Se baraja y se reparte",
        "text": "La lista entera se baraja con el generador criptográfico de tu navegador, <code>crypto.getRandomValues()</code>, y después los nombres se reparten por turno entre los equipos. Cada persona tiene la misma probabilidad de caer en cualquiera de ellos."
      },
      {
        "title": "Equipos del mismo tamaño",
        "text": "Los tamaños nunca difieren en más de una persona. Si eliges personas por equipo, nadie se queda solo: 13 personas de dos en dos dan cinco parejas y un trío."
      },
      {
        "title": "Azar, no nivel",
        "text": "La herramienta no sabe quién juega mejor ni qué edad tiene cada uno: sortea, no equilibra fuerzas. Más abajo tienes un método para repartir a los mejores."
      },
      {
        "title": "Tus nombres se quedan contigo",
        "text": "La lista se guarda en tu navegador y no se envía a ningún sitio. El enlace para compartir lleva el resultado después del signo #, una parte de la dirección que el navegador no transmite al servidor."
      }
    ],
    "usesTitle": "Para qué sirve sortear los equipos",
    "uses": [
      {
        "title": "Educación Física y deporte",
        "text": "Equipos hechos en diez segundos, sin el mal trago de ir eligiendo uno a uno hasta que alguien se queda el último."
      },
      {
        "title": "Trabajos en grupo",
        "text": "Parejas, tríos o grupos de cuatro para un trabajo o una práctica de laboratorio. El sorteo rompe los grupitos de siempre."
      },
      {
        "title": "Pachangas y torneos",
        "text": "Fútbol sala, pádel, futbolín, juegos de mesa: pega los nombres del grupo, fija el número de equipos y enseña el resultado en pantalla."
      },
      {
        "title": "Talleres y dinámicas de grupo",
        "text": "Mesas del mismo tamaño para un taller o una actividad para romper el hielo, con gente que no suele trabajar junta."
      }
    ],
    "textTitle": "Repartir a los mejores: el método de los bombos",
    "text": [
      "Un sorteo puro puede juntar a los tres mejores jugadores en el mismo equipo. Si el nivel importa, haz como en los sorteos de las competiciones: un bombo por nivel. Primero se sortean los cabezas de serie, uno por equipo, y después el resto del grupo.",
      "Con esta herramienta, pega solo a los jugadores más fuertes, tantos como equipos, y forma los equipos: a cada equipo le toca uno. Apunta el resultado, repite el sorteo con los demás jugadores y el mismo número de equipos, y junta los dos repartos. Cada equipo tiene su jugador fuerte, y todo lo demás lo ha decidido el azar."
    ],
    "faqTitle": "Preguntas sobre el generador de equipos",
    "faq": [
      {
        "q": "¿Cómo hago equipos al azar?",
        "a": "Pega un nombre por línea, elige un número de equipos o de personas por equipo y pulsa «Formar los equipos». La lista se baraja y los nombres se reparten de uno en uno. Es gratis y no hace falta registrarse."
      },
      {
        "q": "¿Qué pasa si las cuentas no salen exactas?",
        "a": "Los tamaños difieren como mucho en una persona. Si eliges personas por equipo, quienes sobran se suman a un equipo, o forman uno más cuando son suficientes: nadie se queda solo. La línea que hay sobre los equipos indica los tamaños antes del sorteo."
      },
      {
        "q": "¿Puedo sortear parejas?",
        "a": "Sí: elige «Personas por equipo» y pon 2. Con un número impar de personas, una de las parejas será un trío. Sirve para los dobles de un torneo de pádel o para repartir tareas de dos en dos."
      },
      {
        "q": "¿Los equipos quedan igualados por nivel?",
        "a": "No. El sorteo es puro azar y no tiene en cuenta el nivel ni la edad. Para repartir a los mejores, sortéalos primero aparte, uno por equipo, y después sortea al resto del grupo."
      },
      {
        "q": "¿Se pueden elegir capitanes?",
        "a": "Sí: activa «Elegir un capitán por equipo». El primer nombre repartido a cada equipo queda marcado como capitán. Como la lista se baraja antes del reparto, todos tienen la misma probabilidad de serlo."
      },
      {
        "q": "¿Cómo guardo o comparto el resultado?",
        "a": "«Copiar» lleva los equipos al portapapeles, listos para pegar en un mensaje. «Copiar enlace» da una dirección que vuelve a abrir este resultado, con su fecha. «Imprimir» imprime solo los equipos."
      },
      {
        "q": "¿El enlace demuestra que el sorteo fue limpio?",
        "a": "No: el enlace contiene el resultado, pero no dice cuántos sorteos se hicieron antes. Si hay algo en juego, haz el sorteo delante de los participantes."
      },
      {
        "q": "¿Se guardan mis nombres?",
        "a": "Solo en tu navegador, para que los encuentres en tu próxima visita y en las otras herramientas de sorteo. No se envía nada a un servidor; «Borrar» vacía la lista."
      }
    ],
    "linksTitle": "Otros sorteos",
    "links": [
      {
        "href": "/orden-aleatorio",
        "title": "Orden aleatorio",
        "desc": "La misma lista, barajada y numerada."
      },
      {
        "href": "/generador-de-numeros-aleatorios",
        "title": "Generador de números aleatorios",
        "desc": "Uno o varios números entre dos límites."
      },
      {
        "href": "/sorteo-online",
        "title": "Sorteo online",
        "desc": "La ruleta: un ganador al azar de tu lista."
      },
      {
        "href": "/rueda-de-la-suerte",
        "title": "Ruleta de nombres",
        "desc": "Un nombre cada vez, delante de la clase."
      },
      {
        "href": "/ruleta-con-porcentajes",
        "title": "Ruleta con porcentajes",
        "desc": "Cuando una opción debe tener más probabilidades que otra."
      },
      {
        "href": "/amigo-invisible",
        "title": "Amigo invisible",
        "desc": "Quién regala a quién: un enlace privado por persona."
      }
    ]
  },
  "orden-aleatorio": {
    "lang": "es",
    "tool": "order",
    "path": "/orden-aleatorio",
    "locale": "es_ES",
    "title": "Orden aleatorio: sortea el orden de una lista de nombres",
    "description": "Pega tu lista y sortea un orden aleatorio: nombres barajados y numerados para exposiciones, turnos y torneos. Copia, comparte o imprime. Gratis.",
    "h1": "Orden aleatorio",
    "sub": "Baraja una lista y obtén un orden numerado",
    "homeLabel": "Inicio",
    "crumb": "Orden aleatorio",
    "stepsTitle": "Cómo sortear el orden de una lista",
    "steps": [
      {
        "title": "Pega tu lista",
        "text": "Un nombre por línea: alumnos, ponentes, equipos, temas. También puedes importar un archivo de Excel, CSV o texto."
      },
      {
        "title": "Sortea el orden",
        "text": "Pulsa «Sortear el orden». La lista entera se baraja y cada nombre recibe su puesto."
      },
      {
        "title": "Enseña, copia, imprime",
        "text": "El orden se lee bien en un proyector. «Copiar» te da la lista numerada; «Copiar enlace», una dirección que vuelve a abrir este resultado; «Imprimir», una hoja para colgar en el tablón."
      }
    ],
    "factsTitle": "Cómo se sortea el orden",
    "factsLede": "Una sola mezcla completa, no una serie de sorteos.",
    "facts": [
      {
        "title": "Una mezcla de Fisher-Yates",
        "text": "La herramienta aplica el algoritmo de Fisher-Yates con el generador criptográfico del navegador, <code>crypto.getRandomValues()</code>. Todos los órdenes posibles tienen la misma probabilidad: son 120 para 5 nombres y más de 3,6 millones para 10."
      },
      {
        "title": "Cada nombre, una sola vez",
        "text": "Es un sorteo sin reposición: nadie sale dos veces y nadie se queda fuera. Dos líneas idénticas cuentan como dos personas; si hay nombres repetidos, aparece un botón para eliminarlos."
      },
      {
        "title": "Ningún puesto tiene ventaja",
        "text": "Estar arriba o abajo en tu lista no cambia nada: cada nombre tiene la misma probabilidad de ocupar cada puesto, el primero igual que el último."
      },
      {
        "title": "Tus nombres se quedan contigo",
        "text": "La lista se guarda en tu navegador y no se envía a ningún sitio. El enlace para compartir lleva el resultado después del signo #, una parte de la dirección que el navegador no transmite al servidor."
      }
    ],
    "usesTitle": "Cuándo sortear un orden",
    "uses": [
      {
        "title": "Exposiciones y exámenes orales",
        "text": "El orden de intervención, sorteado delante de la clase: se acabó discutir quién sale primero."
      },
      {
        "title": "Turnos de juego",
        "text": "Quién empieza la partida, quién saca primero o qué calle le toca a cada uno, sin papelitos doblados."
      },
      {
        "title": "Reuniones",
        "text": "El orden del turno de palabra, para que no empiece siempre la misma persona."
      },
      {
        "title": "Reparto de temas",
        "text": "Sortea el orden de las personas, luego el de los temas, y empareja las dos listas puesto por puesto."
      }
    ],
    "textTitle": "¿Todo el orden de una vez o un nombre cada vez?",
    "text": [
      "Hay dos maneras de sortear, y las dos son igual de aleatorias. Sortear todo el orden de una vez conviene cuando hay que anunciarlo o colgarlo con antelación: cada uno sabe cuándo le toca. Sacar un nombre cada vez, con la <a class=\"link-ink\" href=\"/rueda-de-la-suerte\">ruleta de nombres</a> y su botón «Eliminar ganador y volver a girar», mantiene la emoción: nadie sabe quién va después.",
      "Matemáticamente es el mismo sorteo sin reposición: en los dos casos, cada orden completo tiene la misma probabilidad. Elige según el ambiente que busques, no por justicia."
    ],
    "faqTitle": "Preguntas sobre el orden aleatorio",
    "faq": [
      {
        "q": "¿Cómo ordeno una lista al azar?",
        "a": "Pega un nombre por línea y pulsa «Sortear el orden». La lista se baraja entera y se numera. Es gratis, sin registro, y la lista se queda en tu navegador."
      },
      {
        "q": "¿El orden es realmente aleatorio?",
        "a": "Sí. La mezcla usa crypto.getRandomValues(), el generador criptográfico del navegador, con el algoritmo de Fisher-Yates: todos los órdenes posibles tienen exactamente la misma probabilidad."
      },
      {
        "q": "¿Puedo sortear el orden de varios grupos?",
        "a": "Sí, de uno en uno: pega la lista del primer grupo, sortea, copia o imprime el resultado y pasa al siguiente. Para repartir antes a la gente en grupos, usa el <a class=\"link-ink\" href=\"/generador-de-equipos-aleatorios\">generador de equipos aleatorios</a>."
      },
      {
        "q": "¿Sirve para repartir temas al azar?",
        "a": "Sí: sortea el orden de los alumnos, después el de los temas, y empareja las dos listas puesto por puesto. El primer alumno se queda con el primer tema, y así sucesivamente."
      },
      {
        "q": "¿Cómo enseño o imprimo el orden?",
        "a": "El resultado es una hoja numerada, en dos columnas cuando la lista es larga. «Imprimir» imprime solo esa hoja, sin el resto de la página."
      },
      {
        "q": "¿Cómo demuestro que el orden se sorteó una sola vez?",
        "a": "Sortéalo delante de las personas afectadas: es la única prueba que vale. El enlace para compartir vuelve a abrir el resultado con su fecha, pero no dice cuántos sorteos hubo antes."
      }
    ],
    "linksTitle": "Otros sorteos",
    "links": [
      {
        "href": "/generador-de-equipos-aleatorios",
        "title": "Generador de equipos aleatorios",
        "desc": "La misma lista, repartida en equipos del mismo tamaño."
      },
      {
        "href": "/rueda-de-la-suerte",
        "title": "Ruleta de nombres",
        "desc": "Un nombre cada vez, para mantener la emoción."
      },
      {
        "href": "/sorteo-online",
        "title": "Sorteo online",
        "desc": "La ruleta: un ganador al azar de tu lista."
      },
      {
        "href": "/generador-de-numeros-aleatorios",
        "title": "Generador de números aleatorios",
        "desc": "Uno o varios números entre dos límites."
      },
      {
        "href": "/ruleta-de-decisiones",
        "title": "Ruleta de decisiones",
        "desc": "Opciones en lugar de nombres: qué cenar, qué ver, por dónde empezar."
      },
      {
        "href": "/amigo-invisible",
        "title": "Amigo invisible",
        "desc": "Quién regala a quién: un enlace privado por persona."
      }
    ]
  },
  "generador-de-numeros-aleatorios": {
    "lang": "es",
    "tool": "numbers",
    "path": "/generador-de-numeros-aleatorios",
    "locale": "es_ES",
    "title": "Generador de números aleatorios: sorteo de números online",
    "description": "Saca uno o varios números al azar entre dos límites, con o sin repetición: rifas, número ganador, dados o bingo. Gratis, sin registro y al instante.",
    "h1": "Generador de números aleatorios",
    "sub": "Uno o varios números, entre dos límites",
    "homeLabel": "Inicio",
    "crumb": "Generador de números aleatorios",
    "stepsTitle": "Cómo sacar números al azar",
    "steps": [
      {
        "title": "Fija el rango",
        "text": "El número más bajo y el más alto posibles, los dos incluidos: del 1 al 100, del 1 al 6 para un dado, del 1 al número de papeletas vendidas en una rifa."
      },
      {
        "title": "Elige cuántos",
        "text": "De 1 a 100 números por sorteo. «Sin repetir» garantiza que el mismo número no salga dos veces."
      },
      {
        "title": "Sortea",
        "text": "Las bolas salen una a una. «Ordenar de menor a mayor» las coloca en orden; «Copiar» te da la lista y «Copiar enlace», una dirección que vuelve a abrir este resultado."
      }
    ],
    "factsTitle": "Cómo se sortean los números",
    "factsLede": "Lo que da a cada número la misma probabilidad.",
    "facts": [
      {
        "title": "Un generador criptográfico",
        "text": "Cada número sale de <code>crypto.getRandomValues()</code>, el generador criptográfico del navegador, y no de una fórmula predecible."
      },
      {
        "title": "Ningún número tiene ventaja",
        "text": "La herramienta descarta los valores que desequilibrarían el sorteo (el «sesgo del módulo»): cada número del rango tiene exactamente la misma probabilidad."
      },
      {
        "title": "Con o sin reposición",
        "text": "«Sin repetir» es un sorteo sin reposición: un número que ya ha salido no puede volver a salir. Desactiva esta opción para un sorteo con reposición, como varias tiradas de un dado."
      },
      {
        "title": "No se envía nada",
        "text": "El sorteo se hace en tu navegador. Tus ajustes se guardan ahí para la próxima visita."
      }
    ],
    "usesTitle": "Para qué sirve un sorteo de números",
    "uses": [
      {
        "title": "Rifas y papeletas",
        "text": "Numera las papeletas, fija el rango del 1 a la última vendida y saca tantos números como premios haya."
      },
      {
        "title": "El ganador de un concurso",
        "text": "Numera las participaciones por orden de llegada y saca un número: el puesto que salga señala al ganador."
      },
      {
        "title": "Dados y juegos",
        "text": "Un dado de 6, 20 o 100 caras: fija el rango y desactiva «Sin repetir» para tirar varios dados a la vez."
      },
      {
        "title": "Bingo en casa",
        "text": "Del 1 al 75 o del 1 al 90, según tus cartones: pide tantos números como bolas, con «Sin repetir», y cántalos uno a uno en el orden en que han salido."
      }
    ],
    "textTitle": "Con o sin reposición: ¿cuál elegir?",
    "text": [
      "En un sorteo sin reposición, cada número solo puede salir una vez: es el caso de una rifa, donde una papeleta gana un solo premio. En un sorteo con reposición, el número que sale vuelve a estar disponible: es un dado que se tira otra vez, y el 6 puede salir tres veces seguidas.",
      "La diferencia cambia las probabilidades. Sacar 6 números sin repetir entre 1 y 49, como en La Primitiva, da 13.983.816 combinaciones posibles, todas igual de probables. Con reposición, cada extracción es independiente de la anterior: un número que acaba de salir tiene las mismas probabilidades de repetirse que cualquier otro."
    ],
    "faqTitle": "Preguntas sobre el generador de números",
    "faq": [
      {
        "q": "¿Cómo saco un número al azar?",
        "a": "Escribe el número más bajo y el más alto, deja «Cuántos» en 1 y pulsa «Sortear los números». Los dos límites entran en el sorteo."
      },
      {
        "q": "¿Es realmente aleatorio?",
        "a": "Sí. Los números salen de crypto.getRandomValues(), el generador criptográfico del navegador, y la herramienta corrige el sesgo del módulo: cada número del rango tiene exactamente la misma probabilidad."
      },
      {
        "q": "¿Puedo sacar varios números sin que se repitan?",
        "a": "Sí, hasta 100 por sorteo. Con «Sin repetir», cada número sale una sola vez; por eso el rango debe contener al menos tantos números como pidas."
      },
      {
        "q": "¿Admite números negativos o muy grandes?",
        "a": "Sí: números enteros, también negativos, en un rango de mil millones de valores como máximo. No admite decimales."
      },
      {
        "q": "¿Cómo elijo al ganador de un sorteo con un número?",
        "a": "Numera a los participantes en un orden que cualquiera pueda comprobar, por ejemplo el de los comentarios, anuncia la regla de antemano y saca un número entre 1 y el total de participantes. Para sortear directamente entre nombres, usa la <a class=\"link-ink\" href=\"/sorteo-online\">ruleta de sorteos</a>."
      },
      {
        "q": "¿Sirve para elegir los números de la lotería?",
        "a": "Te da números al azar, por ejemplo 6 sin repetir entre 1 y 49, pero no predice nada: ninguna herramienta puede adivinar un sorteo futuro, y un número que ya ha salido no es ni más ni menos probable la próxima vez."
      }
    ],
    "linksTitle": "Otros sorteos",
    "links": [
      {
        "href": "/sorteo-online",
        "title": "Sorteo online",
        "desc": "La ruleta: un ganador al azar de tu lista."
      },
      {
        "href": "/generador-de-equipos-aleatorios",
        "title": "Generador de equipos aleatorios",
        "desc": "Una lista repartida en equipos del mismo tamaño."
      },
      {
        "href": "/orden-aleatorio",
        "title": "Orden aleatorio",
        "desc": "Una lista barajada y numerada."
      },
      {
        "href": "/cara-o-cruz",
        "title": "Cara o cruz",
        "desc": "Una moneda al aire, exactamente 50/50."
      },
      {
        "href": "/ruleta-si-o-no",
        "title": "Ruleta sí o no",
        "desc": "Una pregunta, una respuesta al azar."
      },
      {
        "href": "/ruleta-con-porcentajes",
        "title": "Ruleta con porcentajes",
        "desc": "Cuando una opción debe tener más probabilidades que otra."
      }
    ]
  },
  "sorteador-de-times": {
    "lang": "pt",
    "tool": "teams",
    "path": "/sorteador-de-times",
    "locale": "pt_BR",
    "title": "Sorteador de times: sorteio de equipes online e grátis",
    "description": "Cole os nomes, escolha quantos times ou quantas pessoas por time e sorteie: times do mesmo tamanho, formados ao acaso. Grátis e sem cadastro.",
    "h1": "Sorteador de times",
    "sub": "Times do mesmo tamanho, sorteados na hora",
    "homeLabel": "Início",
    "crumb": "Sorteador de times",
    "stepsTitle": "Como sortear times",
    "steps": [
      {
        "title": "Cole os nomes",
        "text": "Um nome por linha, ou importe um arquivo Excel, CSV ou de texto. A lista aceita até 500 nomes."
      },
      {
        "title": "Escolha a divisão",
        "text": "“Número de times” ou “Pessoas por time”. A linha acima dos times mostra o resultado antes do sorteio: “13 nomes · 4 times (4, 3, 3, 3)”."
      },
      {
        "title": "Sorteie os times",
        "text": "Clique em “Sortear os times”: os nomes são embaralhados e distribuídos um a um, como cartas. “Sortear novos times” refaz o sorteio inteiro."
      },
      {
        "title": "Guarde o resultado",
        "text": "“Copiar” traz os times em texto, prontos para colar no grupo do WhatsApp; “Copiar link” gera um endereço que reabre este resultado; “Imprimir” passa tudo para o papel."
      }
    ],
    "factsTitle": "Como os times são sorteados",
    "factsLede": "O que a ferramenta faz quando você clica no botão.",
    "facts": [
      {
        "title": "Embaralha, depois distribui",
        "text": "A lista inteira é embaralhada pelo gerador criptográfico do seu navegador, <code>crypto.getRandomValues()</code>, e depois os nomes são distribuídos um por vez entre os times. Cada pessoa tem a mesma chance de cair em qualquer time."
      },
      {
        "title": "Times do mesmo tamanho",
        "text": "Os tamanhos nunca diferem em mais de uma pessoa. Quando você escolhe pessoas por time, ninguém fica sozinho: 13 pessoas de duas em duas formam cinco duplas e um trio."
      },
      {
        "title": "Sorte, não nível",
        "text": "A ferramenta não sabe quem joga melhor nem a idade de ninguém: ela sorteia, não equilibra as forças. Mais abaixo, há um método para distribuir os melhores."
      },
      {
        "title": "Seus nomes ficam com você",
        "text": "A lista fica salva no seu navegador e não é enviada a lugar nenhum. O link de compartilhamento leva o resultado depois do sinal #, uma parte do endereço que o navegador não transmite ao servidor."
      }
    ],
    "usesTitle": "Para que serve um sorteio de times",
    "uses": [
      {
        "title": "Pelada e futsal",
        "text": "Times formados em dez segundos, sem aquele momento em que os capitães escolhem e alguém fica por último."
      },
      {
        "title": "Trabalho em grupo",
        "text": "Duplas, trios ou grupos de quatro para um trabalho ou um seminário. O sorteio desfaz as panelinhas de sempre."
      },
      {
        "title": "Gincanas e torneios",
        "text": "Queimada, vôlei, truco, jogos de tabuleiro, e-sports: cole os nomes, defina o número de times e mostre o resultado na tela."
      },
      {
        "title": "Dinâmicas e treinamentos",
        "text": "Mesas do mesmo tamanho para uma dinâmica de grupo ou um quebra-gelo, com pessoas que não costumam trabalhar juntas."
      }
    ],
    "textTitle": "Distribuir os melhores: o método dos potes",
    "text": [
      "Um sorteio puro pode juntar os três melhores jogadores no mesmo time. Se o nível importa, faça como nos sorteios das competições: um pote para cada nível. Primeiro saem os cabeças de chave, um por time, e depois o resto do grupo.",
      "Com esta ferramenta, cole só os jogadores mais fortes, tantos quantos forem os times, e sorteie: cada time recebe um. Anote o resultado, repita o sorteio com os outros jogadores e o mesmo número de times, e junte as duas listas. Cada time fica com o seu jogador forte, e todo o resto é obra do acaso."
    ],
    "faqTitle": "Perguntas sobre o sorteador de times",
    "faq": [
      {
        "q": "Como sortear times?",
        "a": "Cole um nome por linha, escolha um número de times ou de pessoas por time e clique em “Sortear os times”. A lista é embaralhada e os nomes são distribuídos um a um. É grátis e sem cadastro."
      },
      {
        "q": "E se a conta não fechar?",
        "a": "Os tamanhos diferem em uma pessoa, no máximo. Quando você escolhe pessoas por time, quem sobra entra em um time já formado, ou forma mais um time quando há gente suficiente: ninguém fica sozinho. A linha acima dos times mostra os tamanhos antes do sorteio."
      },
      {
        "q": "Dá para sortear duplas?",
        "a": "Sim: escolha “Pessoas por time” e coloque 2. Com um número ímpar de pessoas, uma das duplas vira trio. Serve para um torneio de beach tennis ou de truco, ou para dividir tarefas de dois em dois."
      },
      {
        "q": "Os times ficam equilibrados?",
        "a": "Não. O sorteio é puro acaso e não leva em conta nível nem idade. Para distribuir os melhores, sorteie primeiro só eles, um por time, e depois o resto do grupo."
      },
      {
        "q": "Dá para sortear os capitães?",
        "a": "Sim: ative “Escolher um capitão por time”. O primeiro nome distribuído a cada time é marcado como capitão. Como a lista é embaralhada antes da distribuição, todos têm a mesma chance de ser capitão."
      },
      {
        "q": "Como guardar ou compartilhar o resultado?",
        "a": "“Copiar” coloca os times na área de transferência, prontos para colar em uma mensagem. “Copiar link” gera um endereço que reabre este resultado, com a data. “Imprimir” imprime só os times."
      },
      {
        "q": "O link prova que o sorteio foi honesto?",
        "a": "Não: o link contém o resultado, mas não diz quantos sorteios foram feitos antes. Se houver algo em jogo, faça o sorteio na frente dos participantes."
      },
      {
        "q": "Meus nomes ficam salvos?",
        "a": "Só no seu navegador, para você encontrá-los na próxima visita e nas outras ferramentas de sorteio. Nada é enviado a um servidor; “Limpar” esvazia a lista."
      }
    ],
    "linksTitle": "Outros sorteios",
    "links": [
      {
        "href": "/embaralhar-lista",
        "title": "Embaralhar lista",
        "desc": "A mesma lista, embaralhada e numerada."
      },
      {
        "href": "/sorteador-de-numeros",
        "title": "Sorteador de números",
        "desc": "Um ou vários números entre dois limites."
      },
      {
        "href": "/sorteio-online",
        "title": "Sorteio online",
        "desc": "A roleta: um vencedor sorteado da sua lista."
      },
      {
        "href": "/roleta-de-nomes",
        "title": "Roleta de nomes",
        "desc": "Um nome por vez, na frente da turma."
      },
      {
        "href": "/roleta-com-porcentagem",
        "title": "Roleta com porcentagem",
        "desc": "Quando uma opção deve ter mais chance do que outra."
      },
      {
        "href": "/amigo-secreto",
        "title": "Amigo secreto",
        "desc": "Quem tirou quem: um link privado por pessoa."
      }
    ]
  },
  "embaralhar-lista": {
    "lang": "pt",
    "tool": "order",
    "path": "/embaralhar-lista",
    "locale": "pt_BR",
    "title": "Embaralhar lista: ordem aleatória de nomes, online e grátis",
    "description": "Cole sua lista e embaralhe: uma ordem aleatória e numerada para apresentações, torneios e reuniões. Copie, compartilhe ou imprima. Grátis, sem cadastro.",
    "h1": "Embaralhar lista",
    "sub": "Cole os nomes e receba uma ordem numerada",
    "homeLabel": "Início",
    "crumb": "Embaralhar lista",
    "stepsTitle": "Como embaralhar uma lista",
    "steps": [
      {
        "title": "Cole sua lista",
        "text": "Um nome por linha: alunos, palestrantes, times, temas. Você também pode importar um arquivo Excel, CSV ou de texto."
      },
      {
        "title": "Embaralhe",
        "text": "Clique em “Embaralhar a lista”. A lista inteira é embaralhada e cada nome recebe a sua posição."
      },
      {
        "title": "Mostre, copie, imprima",
        "text": "A ordem fica legível em um projetor. “Copiar” traz a lista numerada; “Copiar link”, um endereço que reabre este resultado; “Imprimir”, uma folha para fixar no mural."
      }
    ],
    "factsTitle": "Como a ordem é sorteada",
    "factsLede": "Um embaralhamento completo, não uma série de sorteios.",
    "facts": [
      {
        "title": "Um embaralhamento de Fisher-Yates",
        "text": "A ferramenta aplica o algoritmo de Fisher-Yates com o gerador criptográfico do navegador, <code>crypto.getRandomValues()</code>. Todas as ordens possíveis têm a mesma probabilidade: são 120 para 5 nomes e mais de 3,6 milhões para 10."
      },
      {
        "title": "Cada nome, uma única vez",
        "text": "É um sorteio sem reposição: ninguém aparece duas vezes e ninguém fica de fora. Duas linhas idênticas contam como duas pessoas; quando há nomes repetidos, aparece um botão para removê-los."
      },
      {
        "title": "Nenhuma posição leva vantagem",
        "text": "Estar no começo ou no fim da sua lista não muda nada: cada nome tem a mesma chance de ficar em qualquer posição, da primeira à última."
      },
      {
        "title": "Seus nomes ficam com você",
        "text": "A lista fica salva no seu navegador e não é enviada a lugar nenhum. O link de compartilhamento leva o resultado depois do sinal #, uma parte do endereço que o navegador não transmite ao servidor."
      }
    ],
    "usesTitle": "Quando sortear uma ordem",
    "uses": [
      {
        "title": "Seminários e apresentações",
        "text": "A ordem das apresentações sorteada na frente da turma: acabou a discussão sobre quem vai primeiro."
      },
      {
        "title": "Jogos e torneios",
        "text": "Quem começa a partida, quem saca primeiro, quem fica com cada raia, sem papeizinhos dobrados."
      },
      {
        "title": "Reuniões",
        "text": "A ordem das falas na daily ou na reunião de equipe, para que não comece sempre a mesma pessoa."
      },
      {
        "title": "Distribuição de temas",
        "text": "Embaralhe as pessoas, depois os temas, e junte as duas listas posição por posição."
      }
    ],
    "textTitle": "A ordem inteira de uma vez ou um nome por vez?",
    "text": [
      "Os dois jeitos de sortear são igualmente aleatórios. Sortear a ordem inteira de uma vez é melhor quando ela precisa ser divulgada ou afixada com antecedência: cada um sabe quando chega a sua vez. Tirar um nome por vez, com a <a class=\"link-ink\" href=\"/roleta-de-nomes\">roleta de nomes</a> e o botão “Remover vencedor e girar novamente”, mantém o suspense: ninguém sabe quem é o próximo.",
      "Matematicamente, é o mesmo sorteio sem reposição: nos dois casos, cada ordem completa tem a mesma probabilidade. Escolha pelo clima que você quer criar, não pela justiça."
    ],
    "faqTitle": "Perguntas sobre embaralhar listas",
    "faq": [
      {
        "q": "Como embaralhar uma lista de nomes?",
        "a": "Cole um nome por linha e clique em “Embaralhar a lista”. A lista inteira é embaralhada e numerada. É grátis, sem cadastro, e a lista fica no seu navegador."
      },
      {
        "q": "A ordem é mesmo aleatória?",
        "a": "Sim. O embaralhamento usa crypto.getRandomValues(), o gerador criptográfico do navegador, com o algoritmo de Fisher-Yates: todas as ordens possíveis têm exatamente a mesma probabilidade."
      },
      {
        "q": "Dá para sortear a ordem de várias turmas?",
        "a": "Sim, uma de cada vez: cole a lista da primeira turma, embaralhe, copie ou imprima o resultado e passe para a próxima. Para dividir as pessoas em grupos antes, use o <a class=\"link-ink\" href=\"/sorteador-de-times\">sorteador de times</a>."
      },
      {
        "q": "Dá para distribuir temas ao acaso?",
        "a": "Sim: embaralhe os alunos, depois os temas, e junte as duas listas posição por posição. O primeiro aluno fica com o primeiro tema, e assim por diante."
      },
      {
        "q": "Como mostrar ou imprimir a ordem?",
        "a": "O resultado é uma folha numerada, em duas colunas quando a lista é longa. “Imprimir” imprime só essa folha, sem o resto da página."
      },
      {
        "q": "Como provar que a ordem foi sorteada uma vez só?",
        "a": "Sorteie na frente das pessoas envolvidas: é a única prova que vale. O link de compartilhamento reabre o resultado com a data, mas não diz quantos sorteios vieram antes."
      }
    ],
    "linksTitle": "Outros sorteios",
    "links": [
      {
        "href": "/sorteador-de-times",
        "title": "Sorteador de times",
        "desc": "A mesma lista, dividida em times do mesmo tamanho."
      },
      {
        "href": "/roleta-de-nomes",
        "title": "Roleta de nomes",
        "desc": "Um nome por vez, para manter o suspense."
      },
      {
        "href": "/sorteio-online",
        "title": "Sorteio online",
        "desc": "A roleta: um vencedor sorteado da sua lista."
      },
      {
        "href": "/sorteador-de-numeros",
        "title": "Sorteador de números",
        "desc": "Um ou vários números entre dois limites."
      },
      {
        "href": "/roleta-de-decisoes",
        "title": "Roleta de decisões",
        "desc": "Opções em vez de nomes: o que comer, o que assistir, por onde começar."
      },
      {
        "href": "/amigo-secreto",
        "title": "Amigo secreto",
        "desc": "Quem tirou quem: um link privado por pessoa."
      }
    ]
  },
  "sorteador-de-numeros": {
    "lang": "pt",
    "tool": "numbers",
    "path": "/sorteador-de-numeros",
    "locale": "pt_BR",
    "title": "Sorteador de números: sorteio online com ou sem repetição",
    "description": "Sorteie um ou vários números entre dois limites, com ou sem repetição: número da sorte, brindes, dados ou bingo. Grátis, sem cadastro e na hora.",
    "h1": "Sorteador de números",
    "sub": "Um ou vários números, entre dois limites",
    "homeLabel": "Início",
    "crumb": "Sorteador de números",
    "stepsTitle": "Como sortear números",
    "steps": [
      {
        "title": "Defina o intervalo",
        "text": "O menor e o maior número possíveis, os dois incluídos: de 1 a 100, de 1 a 6 para um dado, de 1 até o número do último bilhete distribuído."
      },
      {
        "title": "Escolha quantos",
        "text": "De 1 a 100 números por sorteio. “Sem repetição” garante que o mesmo número não saia duas vezes."
      },
      {
        "title": "Sorteie",
        "text": "As bolas saem uma a uma. “Ordenar do menor para o maior” coloca tudo em ordem; “Copiar” traz a lista e “Copiar link”, um endereço que reabre este resultado."
      }
    ],
    "factsTitle": "Como os números são sorteados",
    "factsLede": "O que dá a cada número a mesma chance.",
    "facts": [
      {
        "title": "Um gerador criptográfico",
        "text": "Cada número vem de <code>crypto.getRandomValues()</code>, o gerador criptográfico do navegador, e não de uma fórmula previsível."
      },
      {
        "title": "Nenhum número leva vantagem",
        "text": "A ferramenta descarta os valores que desequilibrariam o sorteio (o “viés do módulo”): cada número do intervalo tem exatamente a mesma probabilidade."
      },
      {
        "title": "Com ou sem reposição",
        "text": "“Sem repetição” é um sorteio sem reposição: um número que já saiu não sai de novo. Desative essa opção para um sorteio com reposição, como vários lançamentos de um dado."
      },
      {
        "title": "Nada é enviado",
        "text": "O sorteio acontece no seu navegador. Seus ajustes ficam guardados nele para a próxima visita."
      }
    ],
    "usesTitle": "Para que serve um sorteio de números",
    "uses": [
      {
        "title": "Brindes e bilhetes numerados",
        "text": "Numere os bilhetes, defina o intervalo de 1 até o último distribuído e sorteie tantos números quantos forem os brindes."
      },
      {
        "title": "O ganhador de um sorteio",
        "text": "Numere as participações pela ordem de chegada e sorteie um número: a posição sorteada indica o ganhador."
      },
      {
        "title": "Dados e jogos",
        "text": "Um dado de 6, 20 ou 100 lados: defina o intervalo e desative “Sem repetição” para lançar vários dados de uma vez."
      },
      {
        "title": "Bingo em casa",
        "text": "De 1 a 75 ou de 1 a 90, conforme as suas cartelas: peça tantos números quantas forem as bolas, com “Sem repetição”, e cante um por um, na ordem em que saíram."
      }
    ],
    "textTitle": "Com ou sem reposição: qual escolher?",
    "text": [
      "Em um sorteio sem reposição, cada número só pode sair uma vez: é o caso dos bilhetes numerados, em que cada bilhete leva um único brinde. Em um sorteio com reposição, o número sorteado volta a ficar disponível: é um dado lançado de novo, em que o 6 pode sair três vezes seguidas.",
      "A diferença muda as probabilidades. Sortear 6 números sem repetição entre 1 e 60, como na Mega-Sena, dá 50.063.860 combinações possíveis, todas igualmente prováveis. Com reposição, cada sorteio é independente do anterior: um número que acabou de sair tem a mesma chance de sair de novo que qualquer outro."
    ],
    "faqTitle": "Perguntas sobre o sorteador de números",
    "faq": [
      {
        "q": "Como sortear um número?",
        "a": "Digite o menor e o maior número, deixe “Quantos” em 1 e clique em “Sortear os números”. Os dois limites fazem parte do sorteio."
      },
      {
        "q": "O sorteio é mesmo aleatório?",
        "a": "Sim. Os números vêm de crypto.getRandomValues(), o gerador criptográfico do navegador, e a ferramenta corrige o viés do módulo: cada número do intervalo tem exatamente a mesma probabilidade."
      },
      {
        "q": "Dá para sortear vários números sem repetir?",
        "a": "Sim, até 100 por sorteio. Com “Sem repetição”, cada número sai uma vez só; por isso o intervalo precisa ter pelo menos tantos números quantos você pedir."
      },
      {
        "q": "Aceita números negativos ou muito grandes?",
        "a": "Sim: números inteiros, inclusive negativos, em um intervalo de até um bilhão de valores. Números decimais não são aceitos."
      },
      {
        "q": "Como definir o ganhador de um sorteio com um número?",
        "a": "Numere os participantes em uma ordem que qualquer pessoa possa conferir, como a dos comentários, avise a regra antes e sorteie um número entre 1 e o total de participantes. Para sortear direto entre nomes, use a <a class=\"link-ink\" href=\"/sorteio-online\">roleta de sorteio</a>."
      },
      {
        "q": "Serve para escolher os números da loteria?",
        "a": "Ele sorteia números ao acaso, por exemplo 6 sem repetição entre 1 e 60, mas não prevê nada: nenhuma ferramenta adivinha um sorteio futuro, e um número que já saiu não fica nem mais nem menos provável na próxima vez."
      }
    ],
    "linksTitle": "Outros sorteios",
    "links": [
      {
        "href": "/sorteio-online",
        "title": "Sorteio online",
        "desc": "A roleta: um vencedor sorteado da sua lista."
      },
      {
        "href": "/sorteador-de-times",
        "title": "Sorteador de times",
        "desc": "Uma lista dividida em times do mesmo tamanho."
      },
      {
        "href": "/embaralhar-lista",
        "title": "Embaralhar lista",
        "desc": "Uma lista embaralhada e numerada."
      },
      {
        "href": "/cara-ou-coroa",
        "title": "Cara ou coroa",
        "desc": "Uma moeda no ar, exatamente 50/50."
      },
      {
        "href": "/roleta-sim-ou-nao",
        "title": "Roleta sim ou não",
        "desc": "Uma pergunta, uma resposta ao acaso."
      },
      {
        "href": "/roleta-com-porcentagem",
        "title": "Roleta com porcentagem",
        "desc": "Quando uma opção deve ter mais chance do que outra."
      }
    ]
  },
  "gruppen-einteilen": {
    "lang": "de",
    "tool": "teams",
    "path": "/gruppen-einteilen",
    "locale": "de_DE",
    "title": "Gruppen einteilen: Teams zufällig auslosen, kostenlos",
    "description": "Namen einfügen, Anzahl der Teams oder Personen pro Team wählen, auslosen: gleich große Gruppen per Zufall. Kostenlos, ohne Anmeldung, direkt im Browser.",
    "h1": "Gruppen einteilen",
    "sub": "Gleich große Teams, per Zufall ausgelost",
    "homeLabel": "Startseite",
    "crumb": "Gruppen einteilen",
    "stepsTitle": "So teilst du Gruppen per Zufall ein",
    "steps": [
      {
        "title": "Namen einfügen",
        "text": "Ein Name pro Zeile, oder du importierst eine Excel-, CSV- oder Textdatei. Die Liste fasst bis zu 500 Namen."
      },
      {
        "title": "Aufteilung wählen",
        "text": "„Anzahl der Teams“ oder „Personen pro Team“. Die Zeile über den Teams zeigt das Ergebnis schon vor der Auslosung: „13 Namen · 4 Teams (4, 3, 3, 3)“."
      },
      {
        "title": "Teams auslosen",
        "text": "Klick auf „Teams auslosen“: Die Namen werden gemischt und reihum verteilt wie Spielkarten. „Neue Teams auslosen“ lost komplett neu aus."
      },
      {
        "title": "Ergebnis festhalten",
        "text": "„Kopieren“ liefert die Teams als Text, etwa für den Gruppenchat, „Link kopieren“ eine Adresse, die dieses Ergebnis wieder öffnet, und „Drucken“ bringt sie aufs Papier."
      }
    ],
    "factsTitle": "So werden die Teams ausgelost",
    "factsLede": "Was das Tool macht, wenn du auf den Knopf drückst.",
    "facts": [
      {
        "title": "Erst mischen, dann verteilen",
        "text": "Die ganze Liste wird mit dem kryptografischen Zufallsgenerator deines Browsers gemischt, <code>crypto.getRandomValues()</code>, dann werden die Namen reihum auf die Teams verteilt. Jede Person kann mit derselben Wahrscheinlichkeit in jedem Team landen."
      },
      {
        "title": "Gleich große Teams",
        "text": "Die Teamgrößen unterscheiden sich höchstens um eine Person. Gibst du Personen pro Team vor, bleibt niemand allein: 13 Personen in Zweierteams ergeben fünf Paare und eine Dreiergruppe."
      },
      {
        "title": "Zufall, nicht Können",
        "text": "Das Tool weiß nichts über Alter oder Spielstärke: Es lost aus, es gleicht keine Stärken aus. Weiter unten steht, wie du die Stärksten verteilst."
      },
      {
        "title": "Deine Namen bleiben bei dir",
        "text": "Die Liste wird in deinem Browser gespeichert und nirgendwohin gesendet. Der Link zum Teilen trägt das Ergebnis hinter dem Zeichen #, einem Teil der Adresse, den der Browser nicht an den Server überträgt."
      }
    ],
    "usesTitle": "Wofür man Teams auslost",
    "uses": [
      {
        "title": "Sportunterricht und Verein",
        "text": "Mannschaften in zehn Sekunden, ohne das Wählen, bei dem am Ende jemand als Letzter übrig bleibt."
      },
      {
        "title": "Gruppenarbeit",
        "text": "Zweier-, Dreier- oder Vierergruppen für ein Referat oder ein Projekt. Die Auslosung mischt die üblichen Grüppchen durch."
      },
      {
        "title": "Turniere und Spieleabende",
        "text": "Kicker, Volleyball, Brettspiele, E-Sport: Namen einfügen, Anzahl der Teams festlegen, Ergebnis auf dem Bildschirm zeigen."
      },
      {
        "title": "Workshops und Teamevents",
        "text": "Gleich große Tischgruppen für einen Workshop oder zum Kennenlernen, mit Leuten, die sonst nicht zusammenarbeiten."
      }
    ],
    "textTitle": "Die Stärksten verteilen: auslosen mit Lostöpfen",
    "text": [
      "Eine reine Zufallsauslosung kann deine drei besten Spieler ins selbe Team stecken. Wenn die Spielstärke zählt, mach es wie bei Turnierauslosungen: ein Lostopf pro Leistungsstufe. Zuerst werden die Gesetzten gezogen, einer pro Team, dann der Rest der Gruppe.",
      "Mit diesem Tool geht das so: Füg nur die stärksten Spieler ein, so viele, wie es Teams gibt, und lose die Teams aus. Jedes Team bekommt einen. Notier das Ergebnis, wiederhol die Auslosung mit den übrigen Spielern und derselben Anzahl Teams und füg beide Ergebnisse zusammen. Jedes Team hat dann seinen starken Spieler, und alles andere ist Zufall."
    ],
    "faqTitle": "Fragen zum Einteilen von Gruppen",
    "faq": [
      {
        "q": "Wie teile ich Gruppen zufällig ein?",
        "a": "Füg einen Namen pro Zeile ein, wähl die Anzahl der Teams oder der Personen pro Team und klick auf „Teams auslosen“. Die Liste wird gemischt, und die Namen werden reihum verteilt. Kostenlos und ohne Anmeldung."
      },
      {
        "q": "Was passiert, wenn es nicht aufgeht?",
        "a": "Die Teamgrößen unterscheiden sich höchstens um eine Person. Gibst du Personen pro Team vor, kommen die Übrigen in bestehende Teams oder bilden ein weiteres Team, wenn es genug sind: Niemand bleibt allein. Die Zeile über den Teams zeigt die Größen schon vor der Auslosung."
      },
      {
        "q": "Kann ich auch Paare auslosen?",
        "a": "Ja: Wähl „Personen pro Team“ und stell 2 ein. Bei einer ungeraden Zahl wird aus einem Paar eine Dreiergruppe. Das passt für Doppel beim Tischtennis ebenso wie für Partnerarbeit."
      },
      {
        "q": "Sind die Teams gleich stark?",
        "a": "Nein. Die Auslosung ist reiner Zufall und berücksichtigt weder Spielstärke noch Alter. Um die Stärksten zu verteilen, lose sie zuerst getrennt aus, einen pro Team, und danach den Rest der Gruppe."
      },
      {
        "q": "Kann das Tool Kapitäne bestimmen?",
        "a": "Ja: Schalt „Pro Team einen Kapitän bestimmen“ ein. Der erste Name, der einem Team zugeteilt wird, ist als Kapitän markiert. Weil die Liste vor dem Verteilen gemischt wird, hat jede Person dieselbe Chance darauf."
      },
      {
        "q": "Wie speichere oder teile ich das Ergebnis?",
        "a": "„Kopieren“ legt die Teams als Text in die Zwischenablage, fertig zum Einfügen in eine Nachricht. „Link kopieren“ liefert eine Adresse, die dieses Ergebnis mit Datum wieder öffnet. „Drucken“ druckt nur die Teams."
      },
      {
        "q": "Beweist der Link, dass fair gelost wurde?",
        "a": "Nein: Der Link enthält das Ergebnis, sagt aber nicht, wie oft vorher gelost wurde. Wenn es um etwas geht, lose vor den Augen der Beteiligten aus."
      },
      {
        "q": "Werden meine Namen gespeichert?",
        "a": "Nur in deinem Browser, damit du sie beim nächsten Besuch und in den anderen Auslosungen wiederfindest. An einen Server wird nichts gesendet; „Leeren“ löscht die ganze Liste."
      }
    ],
    "linksTitle": "Weitere Auslosungen",
    "links": [
      {
        "href": "/liste-mischen",
        "title": "Liste mischen",
        "desc": "Dieselbe Liste, gemischt und nummeriert."
      },
      {
        "href": "/zufallszahlengenerator",
        "title": "Zufallszahlengenerator",
        "desc": "Eine oder mehrere Zahlen zwischen zwei Grenzen."
      },
      {
        "href": "/zufallsgenerator",
        "title": "Glücksrad online",
        "desc": "Das Rad: ein Gewinner, per Zufall aus deiner Liste."
      },
      {
        "href": "/namenrad",
        "title": "Glücksrad mit Namen",
        "desc": "Ein Name nach dem anderen, vor der ganzen Klasse."
      },
      {
        "href": "/gluecksrad-mit-prozent",
        "title": "Glücksrad mit Prozent",
        "desc": "Wenn eine Option mehr Chancen haben soll als eine andere."
      },
      {
        "href": "/wichteln-auslosen",
        "title": "Wichteln auslosen",
        "desc": "Wer wen beschenkt: ein privater Link pro Person."
      }
    ]
  },
  "liste-mischen": {
    "lang": "de",
    "tool": "order",
    "path": "/liste-mischen",
    "locale": "de_DE",
    "title": "Liste mischen: zufällige Reihenfolge für Namen auslosen",
    "description": "Liste einfügen und mischen: eine zufällige, nummerierte Reihenfolge für Referate, Turniere und Meetings. Kopieren, teilen oder drucken. Kostenlos.",
    "h1": "Liste mischen",
    "sub": "Namen einfügen, zufällige Reihenfolge erhalten",
    "homeLabel": "Startseite",
    "crumb": "Liste mischen",
    "stepsTitle": "So lost du eine Reihenfolge aus",
    "steps": [
      {
        "title": "Liste einfügen",
        "text": "Ein Eintrag pro Zeile: Schüler, Vortragende, Teams, Themen. Du kannst auch eine Excel-, CSV- oder Textdatei importieren."
      },
      {
        "title": "Mischen",
        "text": "Klick auf „Liste mischen“. Die ganze Liste wird gemischt, und jeder Eintrag bekommt seinen Platz."
      },
      {
        "title": "Zeigen, kopieren, drucken",
        "text": "Die Reihenfolge ist auch am Beamer gut lesbar. „Kopieren“ liefert die nummerierte Liste, „Link kopieren“ eine Adresse, die dieses Ergebnis wieder öffnet, und „Drucken“ ein Blatt zum Aushängen."
      }
    ],
    "factsTitle": "So wird die Reihenfolge ausgelost",
    "factsLede": "Einmal komplett mischen statt mehrmals ziehen.",
    "facts": [
      {
        "title": "Mischen nach Fisher-Yates",
        "text": "Das Tool mischt nach dem Fisher-Yates-Verfahren mit dem kryptografischen Zufallsgenerator des Browsers, <code>crypto.getRandomValues()</code>. Jede mögliche Reihenfolge ist gleich wahrscheinlich: 120 bei 5 Namen, mehr als 3,6 Millionen bei 10."
      },
      {
        "title": "Jeder Eintrag genau einmal",
        "text": "Es ist ein Ziehen ohne Zurücklegen: Niemand kommt doppelt vor, niemand fehlt. Zwei gleiche Zeilen zählen als zwei Personen; gibt es doppelte Namen, erscheint ein Knopf, der sie entfernt."
      },
      {
        "title": "Kein Platz ist im Vorteil",
        "text": "Ob ein Name in deiner Liste oben oder unten steht, spielt keine Rolle: Jeder Eintrag hat dieselbe Chance auf jeden Platz, den ersten wie den letzten."
      },
      {
        "title": "Deine Namen bleiben bei dir",
        "text": "Die Liste wird in deinem Browser gespeichert und nirgendwohin gesendet. Der Link zum Teilen trägt das Ergebnis hinter dem Zeichen #, einem Teil der Adresse, den der Browser nicht an den Server überträgt."
      }
    ],
    "usesTitle": "Wann man eine Reihenfolge auslost",
    "uses": [
      {
        "title": "Referate und mündliche Prüfungen",
        "text": "Die Reihenfolge, vor der ganzen Klasse ausgelost: keine Diskussion mehr, wer anfangen muss."
      },
      {
        "title": "Spiele und Turniere",
        "text": "Wer anfängt, wer Aufschlag hat, wer auf welcher Bahn startet, ganz ohne gefaltete Zettel."
      },
      {
        "title": "Meetings und Dailys",
        "text": "Die Reihenfolge der Wortmeldungen, damit nicht immer dieselbe Person beginnt."
      },
      {
        "title": "Themen verteilen",
        "text": "Misch die Personen, misch die Themen und ordne beide Listen Platz für Platz einander zu."
      }
    ],
    "textTitle": "Alles auf einmal oder ein Name nach dem anderen?",
    "text": [
      "Beide Wege sind gleich zufällig. Die ganze Reihenfolge auf einmal auszulosen passt, wenn sie vorher angekündigt oder ausgehängt wird: Alle wissen, wann sie dran sind. Einen Namen nach dem anderen zu ziehen, mit dem <a class=\"link-ink\" href=\"/namenrad\">Glücksrad mit Namen</a> und dem Knopf „Gewinner entfernen und neu drehen“, hält die Spannung: Niemand weiß, wer als Nächstes kommt.",
      "Mathematisch ist es dasselbe Ziehen ohne Zurücklegen: In beiden Fällen ist jede vollständige Reihenfolge gleich wahrscheinlich. Entscheide nach der Stimmung, die du haben willst, nicht nach der Fairness."
    ],
    "faqTitle": "Fragen zum Mischen von Listen",
    "faq": [
      {
        "q": "Wie bringe ich eine Liste in zufällige Reihenfolge?",
        "a": "Füg einen Eintrag pro Zeile ein und klick auf „Liste mischen“. Die ganze Liste wird gemischt und nummeriert. Kostenlos, ohne Anmeldung, und die Liste bleibt in deinem Browser."
      },
      {
        "q": "Ist die Reihenfolge wirklich zufällig?",
        "a": "Ja. Gemischt wird mit crypto.getRandomValues(), dem kryptografischen Zufallsgenerator des Browsers, nach dem Fisher-Yates-Verfahren: Jede mögliche Reihenfolge hat exakt dieselbe Wahrscheinlichkeit."
      },
      {
        "q": "Kann ich mehrere Gruppen mischen?",
        "a": "Ja, eine Gruppe nach der anderen: erste Gruppe einfügen, mischen, Ergebnis kopieren oder drucken, dann die nächste. Um die Leute zuerst in Gruppen aufzuteilen, nimm das Tool <a class=\"link-ink\" href=\"/gruppen-einteilen\">Gruppen einteilen</a>."
      },
      {
        "q": "Kann ich Themen zufällig verteilen?",
        "a": "Ja: Misch die Personen, dann die Themen, und ordne beide Listen Platz für Platz einander zu. Die erste Person bekommt das erste Thema und so weiter."
      },
      {
        "q": "Wie zeige oder drucke ich die Reihenfolge?",
        "a": "Das Ergebnis ist ein nummeriertes Blatt, bei langen Listen in zwei Spalten. „Drucken“ druckt nur dieses Blatt, ohne den Rest der Seite."
      },
      {
        "q": "Wie zeige ich, dass nur einmal gemischt wurde?",
        "a": "Misch vor den Augen der Beteiligten: Das ist der einzige echte Beweis. Der Link zum Teilen öffnet das Ergebnis mit Datum, sagt aber nicht, wie oft vorher gemischt wurde."
      }
    ],
    "linksTitle": "Weitere Auslosungen",
    "links": [
      {
        "href": "/gruppen-einteilen",
        "title": "Gruppen einteilen",
        "desc": "Dieselbe Liste, aufgeteilt in gleich große Teams."
      },
      {
        "href": "/namenrad",
        "title": "Glücksrad mit Namen",
        "desc": "Ein Name nach dem anderen, damit es spannend bleibt."
      },
      {
        "href": "/zufallsgenerator",
        "title": "Glücksrad online",
        "desc": "Das Rad: ein Gewinner, per Zufall aus deiner Liste."
      },
      {
        "href": "/zufallszahlengenerator",
        "title": "Zufallszahlengenerator",
        "desc": "Eine oder mehrere Zahlen zwischen zwei Grenzen."
      },
      {
        "href": "/entscheidungsrad",
        "title": "Entscheidungsrad",
        "desc": "Optionen statt Namen: Essen, Film oder womit du anfängst."
      },
      {
        "href": "/wichteln-auslosen",
        "title": "Wichteln auslosen",
        "desc": "Wer wen beschenkt: ein privater Link pro Person."
      }
    ]
  },
  "zufallszahlengenerator": {
    "lang": "de",
    "tool": "numbers",
    "path": "/zufallszahlengenerator",
    "locale": "de_DE",
    "title": "Zufallszahlengenerator: Zufallszahlen online auslosen",
    "description": "Zieh eine oder mehrere Zufallszahlen zwischen zwei Grenzen, mit oder ohne Wiederholung: Losnummern, Gewinnzahl, Würfel. Kostenlos, ohne Anmeldung.",
    "h1": "Zufallszahlengenerator",
    "sub": "Eine oder mehrere Zahlen zwischen zwei Grenzen",
    "homeLabel": "Startseite",
    "crumb": "Zufallszahlengenerator",
    "stepsTitle": "So ziehst du Zufallszahlen",
    "steps": [
      {
        "title": "Bereich festlegen",
        "text": "Die kleinste und die größte mögliche Zahl, beide eingeschlossen: 1 bis 100, 1 bis 6 für einen Würfel, 1 bis zur Zahl der verkauften Lose bei einer Tombola."
      },
      {
        "title": "Anzahl wählen",
        "text": "Zwischen 1 und 100 Zahlen pro Ziehung. „Ohne Wiederholung“ sorgt dafür, dass keine Zahl zweimal kommt."
      },
      {
        "title": "Ziehen",
        "text": "Die Kugeln erscheinen eine nach der anderen. „Aufsteigend sortieren“ ordnet sie; „Kopieren“ liefert die Liste, „Link kopieren“ eine Adresse, die dieses Ergebnis wieder öffnet."
      }
    ],
    "factsTitle": "So werden die Zahlen gezogen",
    "factsLede": "Was jeder Zahl dieselbe Chance gibt.",
    "facts": [
      {
        "title": "Ein kryptografischer Generator",
        "text": "Jede Zahl kommt aus <code>crypto.getRandomValues()</code>, dem kryptografischen Zufallsgenerator des Browsers, nicht aus einer vorhersehbaren Formel."
      },
      {
        "title": "Keine Zahl ist im Vorteil",
        "text": "Das Tool verwirft die Werte, die die Ziehung verzerren würden (den „Modulo-Bias“): Jede Zahl im Bereich hat exakt dieselbe Wahrscheinlichkeit."
      },
      {
        "title": "Mit oder ohne Zurücklegen",
        "text": "„Ohne Wiederholung“ ist ein Ziehen ohne Zurücklegen: Eine gezogene Zahl kann nicht noch einmal kommen. Schalt die Option aus, wenn du mit Zurücklegen ziehen willst, etwa für mehrere Würfe eines Würfels."
      },
      {
        "title": "Nichts wird gesendet",
        "text": "Die Ziehung läuft in deinem Browser. Deine Einstellungen werden dort für den nächsten Besuch gespeichert."
      }
    ],
    "usesTitle": "Wofür man Zahlen zieht",
    "uses": [
      {
        "title": "Tombola und Losnummern",
        "text": "Nummerier die Lose, stell den Bereich von 1 bis zum letzten verkauften Los ein und zieh so viele Zahlen, wie es Preise gibt."
      },
      {
        "title": "Gewinner eines Gewinnspiels",
        "text": "Nummerier die Teilnahmen in der Reihenfolge ihres Eingangs und zieh eine Zahl: Die gezogene Nummer bestimmt den Gewinner."
      },
      {
        "title": "Würfel und Spiele",
        "text": "Ein Würfel mit 6, 20 oder 100 Seiten: Bereich einstellen und „Ohne Wiederholung“ ausschalten, um mehrere Würfel auf einmal zu werfen."
      },
      {
        "title": "Aufgaben und Stichproben",
        "text": "Eine Aufgabennummer, eine zufällige Seite, eine Stichprobe von Zeilen aus einer Tabelle."
      }
    ],
    "textTitle": "Mit oder ohne Zurücklegen: Was passt wann?",
    "text": [
      "Beim Ziehen ohne Zurücklegen kann jede Zahl nur einmal kommen: wie bei einer Tombola, bei der ein Los nur einen Preis gewinnt. Beim Ziehen mit Zurücklegen steht die gezogene Zahl wieder zur Verfügung: wie bei einem Würfel, den man noch einmal wirft und der dreimal hintereinander eine 6 zeigen kann.",
      "Der Unterschied verändert die Wahrscheinlichkeiten. 6 Zahlen ohne Zurücklegen aus 1 bis 49 zu ziehen, wie beim Lotto 6 aus 49, ergibt 13.983.816 mögliche Kombinationen, alle gleich wahrscheinlich. Mit Zurücklegen ist jede Ziehung unabhängig von der vorigen: Eine Zahl, die gerade gezogen wurde, kommt beim nächsten Mal genauso wahrscheinlich wie jede andere."
    ],
    "faqTitle": "Fragen zum Zufallszahlengenerator",
    "faq": [
      {
        "q": "Wie ziehe ich eine Zufallszahl?",
        "a": "Gib die kleinste und die größte Zahl ein, lass „Anzahl“ auf 1 und klick auf „Zahlen ziehen“. Beide Grenzen gehören zur Ziehung."
      },
      {
        "q": "Ist das wirklich Zufall?",
        "a": "Ja. Die Zahlen kommen aus crypto.getRandomValues(), dem kryptografischen Zufallsgenerator des Browsers, und das Tool gleicht den Modulo-Bias aus: Jede Zahl im Bereich hat exakt dieselbe Wahrscheinlichkeit."
      },
      {
        "q": "Kann ich mehrere Zahlen ohne Wiederholung ziehen?",
        "a": "Ja, bis zu 100 pro Ziehung. Mit „Ohne Wiederholung“ kommt jede Zahl nur einmal; der Bereich muss deshalb mindestens so viele Zahlen enthalten, wie du ziehen willst."
      },
      {
        "q": "Gehen auch negative oder sehr große Zahlen?",
        "a": "Ja: ganze Zahlen, auch negative, in einem Bereich von höchstens einer Milliarde Werten. Kommazahlen werden nicht unterstützt."
      },
      {
        "q": "Wie lose ich mit einer Zahl einen Gewinner aus?",
        "a": "Nummerier die Teilnehmenden in einer Reihenfolge, die alle nachprüfen können, etwa der Reihenfolge der Kommentare, gib die Regel vorher bekannt und zieh dann eine Zahl zwischen 1 und der Teilnehmerzahl. Um direkt unter Namen auszulosen, nimm das <a class=\"link-ink\" href=\"/zufallsgenerator\">Glücksrad</a>."
      },
      {
        "q": "Kann das Tool Lottozahlen vorhersagen?",
        "a": "Nein. Es zieht Zahlen per Zufall, zum Beispiel 6 ohne Wiederholung aus 1 bis 49, aber kein Tool kann eine künftige Ziehung vorhersehen, und eine Zahl, die schon gezogen wurde, ist beim nächsten Mal weder wahrscheinlicher noch unwahrscheinlicher."
      }
    ],
    "linksTitle": "Weitere Auslosungen",
    "links": [
      {
        "href": "/zufallsgenerator",
        "title": "Glücksrad online",
        "desc": "Das Rad: ein Gewinner, per Zufall aus deiner Liste."
      },
      {
        "href": "/gruppen-einteilen",
        "title": "Gruppen einteilen",
        "desc": "Eine Liste, aufgeteilt in gleich große Teams."
      },
      {
        "href": "/liste-mischen",
        "title": "Liste mischen",
        "desc": "Eine Liste, gemischt und nummeriert."
      },
      {
        "href": "/kopf-oder-zahl",
        "title": "Kopf oder Zahl",
        "desc": "Eine Münze in der Luft, exakt 50/50."
      },
      {
        "href": "/ja-oder-nein",
        "title": "Ja-oder-Nein-Rad",
        "desc": "Eine Frage, eine Antwort per Zufall."
      },
      {
        "href": "/gluecksrad-mit-prozent",
        "title": "Glücksrad mit Prozent",
        "desc": "Wenn eine Option mehr Chancen haben soll als eine andere."
      }
    ]
  },
  "generatore-di-squadre-casuali": {
    "lang": "it",
    "tool": "teams",
    "path": "/generatore-di-squadre-casuali",
    "locale": "it_IT",
    "title": "Generatore di squadre casuali: sorteggio squadre online",
    "description": "Incolla i nomi, scegli quante squadre o quante persone per squadra ed estrai: squadre della stessa grandezza, formate a caso. Gratis, senza registrazione.",
    "h1": "Generatore di squadre casuali",
    "sub": "Squadre della stessa grandezza, formate a caso",
    "homeLabel": "Home",
    "crumb": "Generatore di squadre casuali",
    "stepsTitle": "Come fare le squadre a caso",
    "steps": [
      {
        "title": "Incolla i nomi",
        "text": "Un nome per riga, oppure importa un file Excel, CSV o di testo. L'elenco accetta fino a 500 nomi."
      },
      {
        "title": "Scegli la divisione",
        "text": "«Numero di squadre» oppure «Persone per squadra». La riga sopra le squadre annuncia il risultato prima dell'estrazione: «13 nomi · 4 squadre (4, 3, 3, 3)»."
      },
      {
        "title": "Crea le squadre",
        "text": "Premi «Crea le squadre»: i nomi vengono mescolati e distribuiti uno alla volta, come le carte. «Crea nuove squadre» rifà tutta l'estrazione."
      },
      {
        "title": "Conserva il risultato",
        "text": "«Copia» ti dà le squadre come testo, pronte da incollare nel gruppo WhatsApp; «Copia link», un indirizzo che riapre questo risultato; «Stampa» le mette su carta."
      }
    ],
    "factsTitle": "Come vengono estratte le squadre",
    "factsLede": "Che cosa fa lo strumento quando premi il pulsante.",
    "facts": [
      {
        "title": "Prima si mescola, poi si distribuisce",
        "text": "L'intero elenco viene mescolato dal generatore crittografico del tuo browser, <code>crypto.getRandomValues()</code>, poi i nomi vengono distribuiti a turno tra le squadre. Ogni persona ha la stessa probabilità di finire in ciascuna squadra."
      },
      {
        "title": "Squadre della stessa grandezza",
        "text": "Le dimensioni non differiscono mai di più di una persona. Se scegli le persone per squadra, nessuno resta solo: 13 persone a due a due formano cinque coppie e un terzetto."
      },
      {
        "title": "Caso, non bravura",
        "text": "Lo strumento non sa nulla di età o di livello: estrae a sorte, non bilancia le forze. Più sotto trovi un metodo per distribuire i più forti."
      },
      {
        "title": "I tuoi nomi restano con te",
        "text": "L'elenco è salvato nel tuo browser e non viene inviato da nessuna parte. Il link di condivisione porta il risultato dopo il segno #, una parte dell'indirizzo che il browser non trasmette al server."
      }
    ],
    "usesTitle": "A che cosa serve sorteggiare le squadre",
    "uses": [
      {
        "title": "Educazione fisica e sport",
        "text": "Squadre fatte in dieci secondi, senza il momento in cui i capitani scelgono e qualcuno resta per ultimo."
      },
      {
        "title": "Lavori di gruppo",
        "text": "Coppie, terzetti o gruppi da quattro per una ricerca o un laboratorio. Il sorteggio rimescola i soliti gruppetti."
      },
      {
        "title": "Calcetto e tornei tra amici",
        "text": "Calcetto, pallavolo, biliardino, giochi da tavolo: incolla i nomi, fissa il numero di squadre e mostra il risultato sullo schermo."
      },
      {
        "title": "Workshop e team building",
        "text": "Tavoli della stessa grandezza per un workshop o un'attività per rompere il ghiaccio, con persone che di solito non lavorano insieme."
      }
    ],
    "textTitle": "Distribuire i più forti: il sorteggio per fasce",
    "text": [
      "Un sorteggio puro può mettere i tre giocatori migliori nella stessa squadra. Se il livello conta, fai come nei sorteggi delle competizioni: un'urna per ogni fascia. Prima si estraggono le teste di serie, una per squadra, poi il resto del gruppo.",
      "Con questo strumento, incolla solo i giocatori più forti, tanti quante sono le squadre, e crea le squadre: ognuna ne riceve uno. Segnati il risultato, ripeti l'estrazione con gli altri giocatori e lo stesso numero di squadre, poi unisci i due risultati. Ogni squadra ha il suo giocatore forte, e tutto il resto lo decide il caso."
    ],
    "faqTitle": "Domande sul generatore di squadre",
    "faq": [
      {
        "q": "Come si fanno le squadre a caso?",
        "a": "Incolla un nome per riga, scegli un numero di squadre o di persone per squadra e premi «Crea le squadre». L'elenco viene mescolato e i nomi sono distribuiti uno alla volta. È gratis e non serve registrarsi."
      },
      {
        "q": "Che cosa succede se i conti non tornano?",
        "a": "Le dimensioni differiscono al massimo di una persona. Se scegli le persone per squadra, chi avanza si aggiunge a una squadra, oppure forma una squadra in più quando sono abbastanza: nessuno resta solo. La riga sopra le squadre indica le dimensioni prima dell'estrazione."
      },
      {
        "q": "Posso sorteggiare delle coppie?",
        "a": "Sì: scegli «Persone per squadra» e imposta 2. Con un numero dispari di persone, una delle coppie diventa un terzetto. Va bene per un torneo di padel o di burraco, o per dividere dei compiti a due a due."
      },
      {
        "q": "Le squadre sono equilibrate?",
        "a": "No. Il sorteggio è puro caso e non tiene conto né del livello né dell'età. Per distribuire i più forti, estraili prima a parte, uno per squadra, e poi estrai il resto del gruppo."
      },
      {
        "q": "Si possono scegliere i capitani?",
        "a": "Sì: attiva «Scegli un capitano per squadra». Il primo nome assegnato a ogni squadra viene segnato come capitano. Poiché l'elenco viene mescolato prima della distribuzione, tutti hanno la stessa probabilità di esserlo."
      },
      {
        "q": "Come conservo o condivido il risultato?",
        "a": "«Copia» mette le squadre negli appunti, pronte da incollare in un messaggio. «Copia link» dà un indirizzo che riapre questo risultato, con la sua data. «Stampa» stampa soltanto le squadre."
      },
      {
        "q": "Il link dimostra che il sorteggio è stato onesto?",
        "a": "No: il link contiene il risultato, ma non dice quante estrazioni sono state fatte prima. Se c'è qualcosa in palio, fai il sorteggio davanti ai partecipanti."
      },
      {
        "q": "I miei nomi vengono salvati?",
        "a": "Solo nel tuo browser, così li ritrovi alla prossima visita e negli altri strumenti di sorteggio. Niente viene inviato a un server; «Svuota» cancella l'elenco."
      }
    ],
    "linksTitle": "Altri sorteggi",
    "links": [
      {
        "href": "/ordine-casuale",
        "title": "Ordine casuale",
        "desc": "Lo stesso elenco, mescolato e numerato."
      },
      {
        "href": "/generatore-di-numeri-casuali",
        "title": "Generatore di numeri casuali",
        "desc": "Uno o più numeri tra due estremi."
      },
      {
        "href": "/sorteggio-online",
        "title": "Sorteggio online",
        "desc": "La ruota: un vincitore estratto a caso dal tuo elenco."
      },
      {
        "href": "/ruota-dei-nomi",
        "title": "Ruota dei nomi",
        "desc": "Un nome alla volta, davanti alla classe."
      },
      {
        "href": "/ruota-con-percentuali",
        "title": "Ruota con percentuali",
        "desc": "Quando un'opzione deve avere più probabilità di un'altra."
      },
      {
        "href": "/babbo-natale-segreto",
        "title": "Babbo Natale segreto",
        "desc": "Chi fa il regalo a chi: un link privato a testa."
      }
    ]
  },
  "ordine-casuale": {
    "lang": "it",
    "tool": "order",
    "path": "/ordine-casuale",
    "locale": "it_IT",
    "title": "Ordine casuale: mescola un elenco di nomi online, gratis",
    "description": "Incolla il tuo elenco ed estrai un ordine casuale: nomi mescolati e numerati per interrogazioni, turni e tornei. Copia, condividi o stampa. Gratis.",
    "h1": "Ordine casuale",
    "sub": "Mescola un elenco, ottieni un ordine numerato",
    "homeLabel": "Home",
    "crumb": "Ordine casuale",
    "stepsTitle": "Come estrarre un ordine casuale",
    "steps": [
      {
        "title": "Incolla il tuo elenco",
        "text": "Un nome per riga: studenti, relatori, squadre, argomenti. Puoi anche importare un file Excel, CSV o di testo."
      },
      {
        "title": "Estrai l'ordine",
        "text": "Premi «Estrai l'ordine». L'intero elenco viene mescolato e ogni nome riceve il suo posto."
      },
      {
        "title": "Mostra, copia, stampa",
        "text": "L'ordine si legge bene anche su un proiettore. «Copia» ti dà l'elenco numerato; «Copia link», un indirizzo che riapre questo risultato; «Stampa», un foglio da appendere."
      }
    ],
    "factsTitle": "Come viene estratto l'ordine",
    "factsLede": "Un solo mescolamento completo, non una serie di estrazioni.",
    "facts": [
      {
        "title": "Un mescolamento di Fisher-Yates",
        "text": "Lo strumento applica l'algoritmo di Fisher-Yates con il generatore crittografico del browser, <code>crypto.getRandomValues()</code>. Tutti gli ordini possibili hanno la stessa probabilità: sono 120 per 5 nomi, più di 3,6 milioni per 10."
      },
      {
        "title": "Ogni nome, una volta sola",
        "text": "È un'estrazione senza reinserimento: nessuno esce due volte, nessuno resta fuori. Due righe identiche contano come due persone; se ci sono nomi ripetuti, compare un pulsante per rimuoverli."
      },
      {
        "title": "Nessun posto è favorito",
        "text": "Essere in cima o in fondo al tuo elenco non cambia nulla: ogni nome ha la stessa probabilità di occupare ogni posto, il primo come l'ultimo."
      },
      {
        "title": "I tuoi nomi restano con te",
        "text": "L'elenco è salvato nel tuo browser e non viene inviato da nessuna parte. Il link di condivisione porta il risultato dopo il segno #, una parte dell'indirizzo che il browser non trasmette al server."
      }
    ],
    "usesTitle": "Quando estrarre un ordine",
    "uses": [
      {
        "title": "Interrogazioni ed esposizioni",
        "text": "L'ordine estratto davanti alla classe: basta discussioni su chi deve cominciare."
      },
      {
        "title": "Turni di gioco",
        "text": "Chi inizia la partita, chi batte per primo, a chi tocca quale corsia, senza bigliettini piegati."
      },
      {
        "title": "Riunioni",
        "text": "L'ordine degli interventi in un giro di tavolo, perché non cominci sempre la stessa persona."
      },
      {
        "title": "Assegnare gli argomenti",
        "text": "Mescola le persone, poi gli argomenti, e abbina i due elenchi posto per posto."
      }
    ],
    "textTitle": "Tutto l'ordine in una volta o un nome alla volta?",
    "text": [
      "I due modi di estrarre sono ugualmente casuali. Estrarre tutto l'ordine in una volta conviene quando va annunciato o appeso in anticipo: ognuno sa quando sarà il suo turno. Estrarre un nome alla volta, con la <a class=\"link-ink\" href=\"/ruota-dei-nomi\">ruota dei nomi</a> e il suo pulsante «Rimuovi vincitore e rigira», tiene viva la suspense: nessuno sa chi sarà il prossimo.",
      "Matematicamente è la stessa estrazione senza reinserimento: in entrambi i casi ogni ordine completo ha la stessa probabilità. Scegli in base all'atmosfera che vuoi, non all'equità."
    ],
    "faqTitle": "Domande sull'ordine casuale",
    "faq": [
      {
        "q": "Come metto un elenco in ordine casuale?",
        "a": "Incolla un nome per riga e premi «Estrai l'ordine». L'intero elenco viene mescolato e numerato. È gratis, senza registrazione, e l'elenco resta nel tuo browser."
      },
      {
        "q": "L'ordine è davvero casuale?",
        "a": "Sì. Il mescolamento usa crypto.getRandomValues(), il generatore crittografico del browser, con l'algoritmo di Fisher-Yates: tutti gli ordini possibili hanno esattamente la stessa probabilità."
      },
      {
        "q": "Posso estrarre l'ordine di più gruppi?",
        "a": "Sì, un gruppo alla volta: incolla il primo, estrai, copia o stampa il risultato, poi passa al successivo. Per dividere prima le persone in gruppi, usa il <a class=\"link-ink\" href=\"/generatore-di-squadre-casuali\">generatore di squadre casuali</a>."
      },
      {
        "q": "Posso assegnare gli argomenti a caso?",
        "a": "Sì: estrai l'ordine degli studenti, poi quello degli argomenti, e abbina i due elenchi posto per posto. Il primo studente riceve il primo argomento, e così via."
      },
      {
        "q": "Come mostro o stampo l'ordine?",
        "a": "Il risultato è un foglio numerato, su due colonne quando l'elenco è lungo. «Stampa» stampa soltanto quel foglio, senza il resto della pagina."
      },
      {
        "q": "Come dimostro che l'ordine è stato estratto una volta sola?",
        "a": "Estrailo davanti alle persone interessate: è l'unica prova che conta. Il link di condivisione riapre il risultato con la sua data, ma non dice quante estrazioni ci sono state prima."
      }
    ],
    "linksTitle": "Altri sorteggi",
    "links": [
      {
        "href": "/generatore-di-squadre-casuali",
        "title": "Generatore di squadre casuali",
        "desc": "Lo stesso elenco, diviso in squadre della stessa grandezza."
      },
      {
        "href": "/ruota-dei-nomi",
        "title": "Ruota dei nomi",
        "desc": "Un nome alla volta, per tenere viva la suspense."
      },
      {
        "href": "/sorteggio-online",
        "title": "Sorteggio online",
        "desc": "La ruota: un vincitore estratto a caso dal tuo elenco."
      },
      {
        "href": "/generatore-di-numeri-casuali",
        "title": "Generatore di numeri casuali",
        "desc": "Uno o più numeri tra due estremi."
      },
      {
        "href": "/ruota-delle-decisioni",
        "title": "Ruota delle decisioni",
        "desc": "Opzioni al posto dei nomi: che cosa mangiare, quale film vedere."
      },
      {
        "href": "/babbo-natale-segreto",
        "title": "Babbo Natale segreto",
        "desc": "Chi fa il regalo a chi: un link privato a testa."
      }
    ]
  },
  "generatore-di-numeri-casuali": {
    "lang": "it",
    "tool": "numbers",
    "path": "/generatore-di-numeri-casuali",
    "locale": "it_IT",
    "title": "Generatore di numeri casuali: estrazione online gratis",
    "description": "Estrai uno o più numeri a caso tra due estremi, con o senza ripetizioni: tombola, biglietti numerati, numero vincente, dadi. Gratis, senza registrazione.",
    "h1": "Generatore di numeri casuali",
    "sub": "Uno o più numeri, tra due estremi",
    "homeLabel": "Home",
    "crumb": "Generatore di numeri casuali",
    "stepsTitle": "Come estrarre numeri a caso",
    "steps": [
      {
        "title": "Imposta l'intervallo",
        "text": "Il numero più piccolo e il più grande possibili, entrambi compresi: da 1 a 100, da 1 a 6 per un dado, da 1 a 90 per la tombola."
      },
      {
        "title": "Scegli quanti",
        "text": "Da 1 a 100 numeri per estrazione. «Senza ripetizioni» garantisce che lo stesso numero non esca due volte."
      },
      {
        "title": "Estrai",
        "text": "Le palline escono una alla volta. «Ordina dal più piccolo al più grande» le mette in ordine; «Copia» ti dà l'elenco e «Copia link», un indirizzo che riapre questo risultato."
      }
    ],
    "factsTitle": "Come vengono estratti i numeri",
    "factsLede": "Che cosa dà a ogni numero la stessa probabilità.",
    "facts": [
      {
        "title": "Un generatore crittografico",
        "text": "Ogni numero viene da <code>crypto.getRandomValues()</code>, il generatore crittografico del browser, e non da una formula prevedibile."
      },
      {
        "title": "Nessun numero è favorito",
        "text": "Lo strumento scarta i valori che sbilancerebbero l'estrazione (la «distorsione del modulo»): ogni numero dell'intervallo ha esattamente la stessa probabilità."
      },
      {
        "title": "Con o senza reinserimento",
        "text": "«Senza ripetizioni» è un'estrazione senza reinserimento: un numero già uscito non può uscire di nuovo. Disattiva questa opzione per un'estrazione con reinserimento, come più lanci di un dado."
      },
      {
        "title": "Non viene inviato nulla",
        "text": "L'estrazione avviene nel tuo browser. Le tue impostazioni restano lì per la prossima visita."
      }
    ],
    "usesTitle": "A che cosa serve estrarre numeri",
    "uses": [
      {
        "title": "Tombola in famiglia",
        "text": "Da 1 a 90, 90 numeri, «Senza ripetizioni»: escono tutti in ordine casuale, da leggere uno alla volta mentre si riempiono le cartelle."
      },
      {
        "title": "Biglietti numerati",
        "text": "Numera i biglietti, imposta l'intervallo da 1 all'ultimo distribuito ed estrai tanti numeri quanti sono i premi."
      },
      {
        "title": "Il vincitore di un giveaway",
        "text": "Numera le partecipazioni in ordine di arrivo ed estrai un numero: il posto estratto indica il vincitore."
      },
      {
        "title": "Dadi e giochi",
        "text": "Un dado a 6, 20 o 100 facce: imposta l'intervallo e disattiva «Senza ripetizioni» per lanciare più dadi insieme."
      }
    ],
    "textTitle": "Con o senza reinserimento: quale scegliere?",
    "text": [
      "In un'estrazione senza reinserimento ogni numero può uscire una volta sola: è il caso della tombola, dove un numero estratto non torna nel sacchetto. In un'estrazione con reinserimento il numero uscito torna disponibile: è un dado che si rilancia, e il 6 può uscire tre volte di fila.",
      "La differenza cambia le probabilità. Estrarre 6 numeri senza ripetizioni tra 1 e 90, come al SuperEnalotto, dà 622.614.630 combinazioni possibili, tutte ugualmente probabili. Con il reinserimento ogni estrazione è indipendente dalla precedente: un numero appena uscito ha la stessa probabilità di uscire di nuovo di qualsiasi altro."
    ],
    "faqTitle": "Domande sul generatore di numeri",
    "faq": [
      {
        "q": "Come estraggo un numero a caso?",
        "a": "Inserisci il numero più piccolo e il più grande, lascia «Quanti» su 1 e premi «Estrai i numeri». I due estremi fanno parte dell'estrazione."
      },
      {
        "q": "È davvero casuale?",
        "a": "Sì. I numeri vengono da crypto.getRandomValues(), il generatore crittografico del browser, e lo strumento corregge la distorsione del modulo: ogni numero dell'intervallo ha esattamente la stessa probabilità."
      },
      {
        "q": "Posso estrarre più numeri senza ripetizioni?",
        "a": "Sì, fino a 100 per estrazione. Con «Senza ripetizioni» ogni numero esce una volta sola; per questo l'intervallo deve contenere almeno tanti numeri quanti ne chiedi."
      },
      {
        "q": "Posso usare numeri negativi o molto grandi?",
        "a": "Sì: numeri interi, anche negativi, su un intervallo di un miliardo di valori al massimo. I numeri decimali non sono supportati."
      },
      {
        "q": "Come scelgo il vincitore di un concorso con un numero?",
        "a": "Numera i partecipanti in un ordine che tutti possano verificare, per esempio quello dei commenti, annuncia la regola prima ed estrai un numero tra 1 e il totale dei partecipanti. Per estrarre direttamente tra i nomi, usa la <a class=\"link-ink\" href=\"/sorteggio-online\">ruota per sorteggi</a>."
      },
      {
        "q": "Può prevedere i numeri del SuperEnalotto?",
        "a": "No. Estrae numeri a caso, per esempio 6 senza ripetizioni tra 1 e 90, ma nessuno strumento può prevedere un'estrazione futura, e un numero già uscito non è né più né meno probabile la volta dopo."
      }
    ],
    "linksTitle": "Altri sorteggi",
    "links": [
      {
        "href": "/sorteggio-online",
        "title": "Sorteggio online",
        "desc": "La ruota: un vincitore estratto a caso dal tuo elenco."
      },
      {
        "href": "/generatore-di-squadre-casuali",
        "title": "Generatore di squadre casuali",
        "desc": "Un elenco diviso in squadre della stessa grandezza."
      },
      {
        "href": "/ordine-casuale",
        "title": "Ordine casuale",
        "desc": "Un elenco mescolato e numerato."
      },
      {
        "href": "/testa-o-croce",
        "title": "Testa o croce",
        "desc": "Una moneta in aria, esattamente 50/50."
      },
      {
        "href": "/ruota-si-o-no",
        "title": "Ruota sì o no",
        "desc": "Una domanda, una risposta a caso."
      },
      {
        "href": "/ruota-con-percentuali",
        "title": "Ruota con percentuali",
        "desc": "Quando un'opzione deve avere più probabilità di un'altra."
      }
    ]
  }
  // <draw-lang ru> Russian
  // </draw-lang ru>
  // <draw-lang pl> Polish
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  // </draw-lang ja>
  // <draw-lang ko> Korean
  // </draw-lang ko>
  // <draw-lang vi> Vietnamese
  , "chia-nhom-ngau-nhien": {
    "lang": "vi",
    "tool": "teams",
    "path": "/chia-nhom-ngau-nhien",
    "locale": "vi_VN",
    "title": "Chia nhóm ngẫu nhiên: chia đội đều nhau từ danh sách tên",
    "description": "Dán danh sách tên, chọn số nhóm hoặc số người mỗi nhóm: các nhóm đều nhau, chia ngẫu nhiên. Sao chép, chia sẻ hoặc in kết quả. Miễn phí, không cần đăng ký.",
    "h1": "Chia nhóm ngẫu nhiên",
    "sub": "Các nhóm đều nhau, chia hoàn toàn ngẫu nhiên",
    "homeLabel": "Trang chủ",
    "crumb": "Chia nhóm ngẫu nhiên",
    "stepsTitle": "Cách chia nhóm ngẫu nhiên",
    "steps": [
      {
        "title": "Dán danh sách tên",
        "text": "Mỗi dòng một tên, hoặc bấm “Nhập tệp” để lấy tên từ tệp Excel, CSV hay TXT. Danh sách nhận tối đa 500 tên."
      },
      {
        "title": "Chọn cách chia",
        "text": "“Số nhóm” hoặc “Số người mỗi nhóm”. Dòng phía trên các nhóm cho biết trước kết quả: “13 tên · 4 nhóm (4, 3, 3, 3)”."
      },
      {
        "title": "Chia nhóm",
        "text": "Bấm “Chia nhóm”: danh sách được xáo trộn rồi chia lần lượt từng tên một, như chia bài. “Chia lại nhóm” bốc thăm lại từ đầu."
      },
      {
        "title": "Lưu kết quả",
        "text": "“Sao chép” lấy danh sách các nhóm ở dạng văn bản, để dán ngay vào nhóm Zalo của lớp; “Sao chép liên kết” tạo một địa chỉ mở lại đúng kết quả này; “In” để in ra giấy."
      }
    ],
    "factsTitle": "Các nhóm được chia như thế nào",
    "factsLede": "Những gì công cụ làm khi bạn bấm nút.",
    "facts": [
      {
        "title": "Xáo trộn rồi chia lần lượt",
        "text": "Cả danh sách được xáo trộn bằng bộ sinh số ngẫu nhiên mật mã của trình duyệt, <code>crypto.getRandomValues()</code>, rồi các tên được chia lần lượt cho từng nhóm. Ai cũng có cơ hội như nhau để vào bất kỳ nhóm nào."
      },
      {
        "title": "Các nhóm đều nhau",
        "text": "Các nhóm không bao giờ chênh nhau quá một người. Khi chọn số người mỗi nhóm, không ai bị lẻ ra một mình: 13 người chia nhóm đôi sẽ thành năm nhóm 2 người và một nhóm 3 người."
      },
      {
        "title": "Ngẫu nhiên, không xét trình độ",
        "text": "Công cụ không biết ai chơi giỏi hơn hay ai lớn tuổi hơn: nó chỉ bốc thăm, không cân bằng lực lượng. Bên dưới có cách để rải đều những người giỏi nhất."
      },
      {
        "title": "Danh sách tên ở lại với bạn",
        "text": "Danh sách được lưu trong trình duyệt của bạn và không bao giờ được gửi đi. Liên kết chia sẻ chứa kết quả sau dấu #, phần địa chỉ mà trình duyệt không gửi tới máy chủ."
      }
    ],
    "usesTitle": "Chia nhóm ngẫu nhiên để làm gì",
    "uses": [
      {
        "title": "Giờ thể dục và đá bóng",
        "text": "Chia đội trong mười giây, không còn cảnh hai đội trưởng chọn qua chọn lại và có bạn bị gọi tên sau cùng."
      },
      {
        "title": "Học nhóm và thuyết trình",
        "text": "Nhóm đôi, nhóm ba hay nhóm bốn cho giờ thảo luận, dự án hay bài thuyết trình. Bốc thăm giúp tách những nhóm bạn lúc nào cũng ngồi chung."
      },
      {
        "title": "Giải đấu với bạn bè",
        "text": "Cầu lông đôi, pickleball, board game hay Liên Quân 5 đấu 5: dán tên cả hội, chọn số nhóm rồi chiếu kết quả lên màn hình."
      },
      {
        "title": "Team building và hội thảo",
        "text": "Các bàn có số người bằng nhau cho buổi workshop hay trò chơi phá băng, ghép những người thường ngày ít khi làm việc cùng nhau."
      }
    ],
    "textTitle": "Rải đều người giỏi: bốc thăm hạt giống trước",
    "text": [
      "Bốc thăm thuần túy có thể dồn ba người giỏi nhất vào cùng một đội. Nếu trình độ quan trọng, hãy làm như các lễ bốc thăm chia bảng bóng đá: xếp người chơi theo từng mức trình độ, bốc các hạt giống trước, mỗi đội một người, rồi mới bốc những người còn lại.",
      "Với công cụ này, chỉ dán tên những người giỏi nhất, đúng bằng số nhóm, rồi bấm “Chia nhóm”: mỗi nhóm nhận một người. Ghi lại kết quả, làm lại với những người còn lại và giữ nguyên số nhóm, rồi ghép kết quả hai lần bốc thăm theo số nhóm. Nhóm nào cũng có một người giỏi, phần còn lại hoàn toàn do may rủi."
    ],
    "faqTitle": "Câu hỏi về chia nhóm ngẫu nhiên",
    "faq": [
      {
        "q": "Làm sao để chia nhóm ngẫu nhiên?",
        "a": "Dán mỗi dòng một tên, chọn số nhóm hoặc số người mỗi nhóm, rồi bấm “Chia nhóm”. Danh sách được xáo trộn và các tên được chia lần lượt từng người một. Miễn phí, không cần đăng ký."
      },
      {
        "q": "Nếu số người không chia hết thì sao?",
        "a": "Các nhóm chênh nhau tối đa một người. Khi chọn số người mỗi nhóm, những người dư ra sẽ được xếp thêm vào các nhóm, hoặc lập thêm một nhóm khi đủ đông: không ai phải đứng một mình. Dòng phía trên các nhóm cho biết số người của từng nhóm trước khi bốc thăm."
      },
      {
        "q": "Các nhóm có cân bằng về trình độ không?",
        "a": "Không. Kết quả hoàn toàn ngẫu nhiên, không tính đến trình độ hay tuổi tác. Muốn rải đều người giỏi, hãy bốc thăm riêng họ trước, mỗi nhóm một người, rồi bốc thăm những người còn lại."
      },
      {
        "q": "Có chọn được nhóm trưởng không?",
        "a": "Có: bật “Chọn nhóm trưởng cho mỗi nhóm”. Tên đầu tiên được chia vào mỗi nhóm sẽ được đánh dấu là nhóm trưởng. Vì danh sách đã được xáo trộn trước khi chia, ai cũng có cơ hội như nhau."
      },
      {
        "q": "Làm sao lưu hoặc gửi kết quả?",
        "a": "“Sao chép” đưa danh sách các nhóm vào bộ nhớ tạm, dán được ngay vào tin nhắn. “Sao chép liên kết” tạo một địa chỉ mở lại kết quả này kèm thời điểm bốc thăm. “In” chỉ in các nhóm."
      },
      {
        "q": "Liên kết có chứng minh bốc thăm công bằng không?",
        "a": "Không: liên kết chứa kết quả, nhưng không cho biết trước đó đã bốc thăm bao nhiêu lần. Nếu có giải thưởng hay quyền lợi đi kèm, hãy bốc thăm ngay trước mặt mọi người."
      },
      {
        "q": "Danh sách tên có bị lưu lại không?",
        "a": "Chỉ trong trình duyệt của bạn, để lần sau mở lại vẫn còn và dùng được ở các công cụ bốc thăm khác. Không có gì được gửi lên máy chủ; “Xóa hết” làm trống danh sách."
      }
    ],
    "linksTitle": "Các kiểu bốc thăm khác",
    "links": [
      {
        "href": "/sap-xep-ngau-nhien",
        "title": "Sắp xếp ngẫu nhiên",
        "desc": "Cùng danh sách đó, được xáo trộn và đánh số thứ tự."
      },
      {
        "href": "/quay-so-ngau-nhien",
        "title": "Quay số ngẫu nhiên",
        "desc": "Một hoặc nhiều số trong khoảng bạn chọn."
      },
      {
        "href": "/vi",
        "title": "Vòng quay may mắn",
        "desc": "Vòng quay: một người thắng ngẫu nhiên từ danh sách của bạn."
      },
      {
        "href": "/coin-flip",
        "title": "Tung đồng xu",
        "desc": "Đội nào giao bóng trước? Sấp hay ngửa, đúng 50/50 (tiếng Anh)."
      },
      {
        "href": "/classroom-picker",
        "title": "Gọi tên học sinh",
        "desc": "Gọi từng học sinh một, không ai bị gọi hai lần (tiếng Anh)."
      }
    ]
  }
  , "sap-xep-ngau-nhien": {
    "lang": "vi",
    "tool": "order",
    "path": "/sap-xep-ngau-nhien",
    "locale": "vi_VN",
    "title": "Sắp xếp ngẫu nhiên: xáo trộn danh sách, bốc thăm thứ tự",
    "description": "Dán danh sách rồi xáo trộn thành thứ tự ngẫu nhiên có đánh số: thứ tự thuyết trình, thi đấu, trực nhật. Sao chép, chia sẻ hoặc in. Miễn phí, không cần đăng ký.",
    "h1": "Sắp xếp ngẫu nhiên",
    "sub": "Xáo trộn danh sách, nhận thứ tự có đánh số",
    "homeLabel": "Trang chủ",
    "crumb": "Sắp xếp ngẫu nhiên",
    "stepsTitle": "Cách sắp xếp danh sách theo thứ tự ngẫu nhiên",
    "steps": [
      {
        "title": "Dán danh sách",
        "text": "Mỗi dòng một mục: học sinh, người thuyết trình, đội thi, đề tài. Bạn cũng có thể bấm “Nhập tệp” để lấy danh sách từ tệp Excel, CSV hay TXT."
      },
      {
        "title": "Xáo trộn",
        "text": "Bấm “Xáo trộn danh sách”. Cả danh sách được xáo trộn một lần và mỗi tên nhận một số thứ tự."
      },
      {
        "title": "Trình chiếu, sao chép, in",
        "text": "Thứ tự hiện rõ trên máy chiếu. “Sao chép” lấy danh sách có đánh số, “Sao chép liên kết” tạo một địa chỉ mở lại kết quả này, “In” ra một tờ giấy để dán lên bảng tin lớp."
      }
    ],
    "factsTitle": "Thứ tự được bốc thăm như thế nào",
    "factsLede": "Một lần xáo trộn trọn vẹn, không phải nhiều lần bốc rời rạc.",
    "facts": [
      {
        "title": "Thuật toán Fisher–Yates",
        "text": "Công cụ xáo trộn bằng thuật toán Fisher–Yates với bộ sinh số ngẫu nhiên mật mã của trình duyệt, <code>crypto.getRandomValues()</code>. Mọi thứ tự có thể xảy ra đều có xác suất như nhau: 120 thứ tự với 5 tên, hơn 3,6 triệu thứ tự với 10 tên."
      },
      {
        "title": "Mỗi tên đúng một lần",
        "text": "Đây là bốc thăm không hoàn lại: không ai lên hai lần, không ai bị bỏ sót. Hai dòng giống nhau được tính là hai người; khi có tên trùng, một nút sẽ hiện ra để xóa các tên trùng."
      },
      {
        "title": "Không vị trí nào được ưu tiên",
        "text": "Đứng đầu hay cuối danh sách bạn nhập cũng không thay đổi gì: mỗi tên có cùng cơ hội nhận bất kỳ số thứ tự nào, từ đầu tiên đến cuối cùng."
      },
      {
        "title": "Danh sách tên ở lại với bạn",
        "text": "Danh sách được lưu trong trình duyệt của bạn và không bao giờ được gửi đi. Liên kết chia sẻ chứa kết quả sau dấu #, phần địa chỉ mà trình duyệt không gửi tới máy chủ."
      }
    ],
    "usesTitle": "Khi nào cần sắp xếp ngẫu nhiên",
    "uses": [
      {
        "title": "Thuyết trình và kiểm tra miệng",
        "text": "Thứ tự lên bảng được bốc ngay trước lớp: không còn cảnh đùn đẩy xem ai lên trước."
      },
      {
        "title": "Thứ tự thi đấu",
        "text": "Ai chơi trước, ai giao bóng, ai chạy làn nào, mà không cần gấp giấy bốc thăm."
      },
      {
        "title": "Họp giao ban",
        "text": "Thứ tự phát biểu trong buổi họp, để không phải lúc nào cũng là một người mở lời."
      },
      {
        "title": "Lịch trực nhật",
        "text": "Xáo trộn danh sách tổ để chia lượt trực nhật trong tuần: ai cũng thấy công bằng, không ai phải thắc mắc vì sao mình bị xếp đầu."
      }
    ],
    "textTitle": "Cả thứ tự một lần, hay từng tên một?",
    "text": [
      "Hai cách bốc thăm này ngẫu nhiên như nhau. Bốc cả thứ tự một lần hợp với lúc cần công bố hay dán lịch từ trước: ai cũng biết khi nào đến lượt mình. Bốc từng tên một bằng <a class=\"link-ink\" href=\"/vi\">vòng quay may mắn</a> với nút “Loại người thắng & quay lại” thì giữ được sự hồi hộp: không ai biết người tiếp theo là ai.",
      "Về mặt toán học, đó vẫn là cùng một kiểu bốc thăm không hoàn lại: trong cả hai cách, mỗi thứ tự đầy đủ đều có xác suất như nhau. Hãy chọn theo không khí bạn muốn, chứ không phải vì cách nào công bằng hơn."
    ],
    "faqTitle": "Câu hỏi về sắp xếp ngẫu nhiên",
    "faq": [
      {
        "q": "Làm sao để sắp xếp danh sách theo thứ tự ngẫu nhiên?",
        "a": "Dán mỗi dòng một tên rồi bấm “Xáo trộn danh sách”. Cả danh sách được xáo trộn và đánh số. Miễn phí, không cần đăng ký, và danh sách vẫn nằm trong trình duyệt của bạn."
      },
      {
        "q": "Thứ tự có thật sự ngẫu nhiên không?",
        "a": "Có. Việc xáo trộn dùng crypto.getRandomValues(), bộ sinh số ngẫu nhiên mật mã của trình duyệt, theo thuật toán Fisher–Yates: mọi thứ tự có thể xảy ra đều có xác suất đúng như nhau."
      },
      {
        "q": "Có xáo trộn được nhiều nhóm không?",
        "a": "Được, lần lượt từng nhóm một: dán danh sách nhóm đầu tiên, xáo trộn, sao chép hoặc in kết quả, rồi làm tiếp với nhóm sau. Nếu cần chia người thành nhóm trước, hãy dùng công cụ <a class=\"link-ink\" href=\"/chia-nhom-ngau-nhien\">chia nhóm ngẫu nhiên</a>."
      },
      {
        "q": "Có chia đề tài ngẫu nhiên được không?",
        "a": "Được: xáo trộn danh sách học sinh, rồi xáo trộn danh sách đề tài, và ghép hai danh sách theo cùng số thứ tự. Học sinh số 1 nhận đề tài số 1, cứ thế tiếp tục."
      },
      {
        "q": "Làm sao chiếu thứ tự lên máy chiếu hoặc in ra?",
        "a": "Kết quả là một bảng có đánh số, chia hai cột khi danh sách dài. “In” chỉ in bảng đó, không in phần còn lại của trang."
      },
      {
        "q": "Làm sao chứng minh thứ tự chỉ được bốc một lần?",
        "a": "Hãy bốc ngay trước mặt những người liên quan: đó là bằng chứng duy nhất có giá trị. Liên kết chia sẻ mở lại kết quả kèm thời điểm bốc thăm, nhưng không cho biết trước đó đã xáo trộn bao nhiêu lần."
      }
    ],
    "linksTitle": "Các kiểu bốc thăm khác",
    "links": [
      {
        "href": "/chia-nhom-ngau-nhien",
        "title": "Chia nhóm ngẫu nhiên",
        "desc": "Cùng danh sách đó, chia thành các nhóm đều nhau."
      },
      {
        "href": "/vi",
        "title": "Vòng quay may mắn",
        "desc": "Từng tên một, để giữ sự hồi hộp."
      },
      {
        "href": "/quay-so-ngau-nhien",
        "title": "Quay số ngẫu nhiên",
        "desc": "Một hoặc nhiều số trong khoảng bạn chọn."
      },
      {
        "href": "/classroom-picker",
        "title": "Gọi tên học sinh",
        "desc": "Gọi từng học sinh một, không ai bị gọi hai lần (tiếng Anh)."
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "Quay thưởng chính thức",
        "desc": "Toàn màn hình, kết quả kiểm tra được, dành cho sự kiện (tiếng Anh)."
      }
    ]
  }
  , "quay-so-ngau-nhien": {
    "lang": "vi",
    "tool": "numbers",
    "path": "/quay-so-ngau-nhien",
    "locale": "vi_VN",
    "title": "Quay số ngẫu nhiên: random số không trùng, miễn phí",
    "description": "Quay một hoặc nhiều số ngẫu nhiên trong khoảng bạn chọn, có hoặc không trùng: quay số trúng thưởng, lô tô, gọi học sinh, xúc xắc. Miễn phí, không cần đăng ký.",
    "h1": "Quay số ngẫu nhiên",
    "sub": "Một hoặc nhiều số, trong khoảng bạn chọn",
    "homeLabel": "Trang chủ",
    "crumb": "Quay số ngẫu nhiên",
    "stepsTitle": "Cách quay số ngẫu nhiên",
    "steps": [
      {
        "title": "Đặt khoảng số",
        "text": "Số nhỏ nhất và số lớn nhất có thể ra, tính cả hai đầu: từ 1 đến 100, từ 1 đến 6 như xúc xắc, từ 1 đến số phiếu đã phát trong buổi quay thưởng."
      },
      {
        "title": "Chọn số lượng",
        "text": "Từ 1 đến 100 số mỗi lượt quay. “Không trùng số” bảo đảm một số không ra hai lần."
      },
      {
        "title": "Quay số",
        "text": "Bấm “Quay số”: từng quả bóng lần lượt hiện ra. “Sắp xếp từ nhỏ đến lớn” xếp lại các số; “Sao chép” lấy danh sách số, “Sao chép liên kết” tạo một địa chỉ mở lại kết quả này."
      }
    ],
    "factsTitle": "Các số được quay như thế nào",
    "factsLede": "Điều giúp mọi số đều có cơ hội như nhau.",
    "facts": [
      {
        "title": "Bộ sinh số mật mã",
        "text": "Mỗi số đến từ <code>crypto.getRandomValues()</code>, bộ sinh số ngẫu nhiên mật mã của trình duyệt, chứ không phải từ một công thức đoán trước được."
      },
      {
        "title": "Không số nào được ưu tiên",
        "text": "Công cụ loại bỏ những giá trị có thể làm lệch kết quả (gọi là “độ lệch modulo”): mọi số trong khoảng đều có xác suất đúng như nhau."
      },
      {
        "title": "Có hoặc không hoàn lại",
        "text": "“Không trùng số” là bốc thăm không hoàn lại: số đã ra thì không ra lại nữa. Tắt tùy chọn này để bốc có hoàn lại, như gieo xúc xắc nhiều lần."
      },
      {
        "title": "Không có gì được gửi đi",
        "text": "Việc quay số diễn ra ngay trong trình duyệt của bạn. Các thiết lập cũng được lưu ở đó cho lần sau."
      }
    ],
    "usesTitle": "Quay số ngẫu nhiên dùng để làm gì",
    "uses": [
      {
        "title": "Quay số trúng thưởng",
        "text": "Tiệc tất niên, hội chợ, sự kiện: đánh số phiếu bốc thăm, đặt khoảng từ 1 đến số phiếu cuối cùng đã phát, rồi quay số với “Số lượng” bằng số giải thưởng."
      },
      {
        "title": "Gọi học sinh kiểm tra bài cũ",
        "text": "Quay một số từ 1 đến sĩ số lớp rồi gọi bạn có số thứ tự đó trong danh sách lớp: không còn cảnh chỉ gọi những bạn ngồi bàn đầu."
      },
      {
        "title": "Xúc xắc và trò chơi",
        "text": "Xúc xắc 6, 20 hay 100 mặt: đặt khoảng số và tắt “Không trùng số” để gieo nhiều viên cùng lúc."
      },
      {
        "title": "Lô tô ngày Tết",
        "text": "Từ 1 đến 90 như bộ lô tô quen thuộc: đặt “Số lượng” là 90, giữ “Không trùng số”, rồi hô lần lượt theo đúng thứ tự các số hiện ra."
      }
    ],
    "textTitle": "Có hoàn lại hay không hoàn lại: chọn cách nào?",
    "text": [
      "Khi bốc không hoàn lại, mỗi số chỉ ra được một lần: như khi quay số trúng thưởng, mỗi phiếu chỉ trúng một giải. Khi bốc có hoàn lại, số vừa ra vẫn có thể ra tiếp: như gieo xúc xắc, mặt 6 có thể ra ba lần liền.",
      "Sự khác biệt này làm thay đổi xác suất. Chọn 6 số không trùng từ 1 đến 45, như vé Mega 6/45 của Vietlott, cho 8.145.060 tổ hợp, tổ hợp nào cũng có khả năng như nhau. Khi bốc có hoàn lại, mỗi lần bốc độc lập với lần trước: số vừa ra có cùng cơ hội ra lại như mọi số khác."
    ],
    "faqTitle": "Câu hỏi về quay số ngẫu nhiên",
    "faq": [
      {
        "q": "Làm sao để quay một số ngẫu nhiên?",
        "a": "Nhập số nhỏ nhất và số lớn nhất, để “Số lượng” là 1 rồi bấm “Quay số”. Cả hai số ở hai đầu khoảng đều có thể ra."
      },
      {
        "q": "Kết quả có thật sự ngẫu nhiên không?",
        "a": "Có. Các số đến từ crypto.getRandomValues(), bộ sinh số ngẫu nhiên mật mã của trình duyệt, và công cụ đã khử độ lệch modulo: mọi số trong khoảng đều có xác suất đúng như nhau."
      },
      {
        "q": "Có quay nhiều số không trùng được không?",
        "a": "Được, tối đa 100 số mỗi lượt. Khi bật “Không trùng số”, mỗi số chỉ ra một lần, nên khoảng số phải có ít nhất bằng số lượng bạn yêu cầu."
      },
      {
        "q": "Có dùng được số âm hoặc số rất lớn không?",
        "a": "Được: số nguyên, kể cả số âm, trong một khoảng tối đa một tỉ giá trị. Công cụ không hỗ trợ số thập phân."
      },
      {
        "q": "Làm sao chọn người thắng minigame bằng một con số?",
        "a": "Đánh số người tham gia theo một thứ tự ai cũng kiểm tra được, ví dụ thứ tự bình luận, công bố luật từ trước, rồi quay một số từ 1 đến tổng số người tham gia. Muốn bốc thăm trực tiếp từ danh sách tên, hãy dùng <a class=\"link-ink\" href=\"/vi\">vòng quay may mắn</a>."
      },
      {
        "q": "Công cụ có đoán trước được kết quả xổ số không?",
        "a": "Không. Công cụ chỉ quay số ngẫu nhiên: không công cụ nào đoán trước được một kỳ quay sắp tới, và một số vừa ra cũng không dễ ra hơn hay khó ra hơn ở kỳ sau."
      }
    ],
    "linksTitle": "Các kiểu bốc thăm khác",
    "links": [
      {
        "href": "/vi",
        "title": "Vòng quay may mắn",
        "desc": "Vòng quay: một người thắng ngẫu nhiên từ danh sách của bạn."
      },
      {
        "href": "/chia-nhom-ngau-nhien",
        "title": "Chia nhóm ngẫu nhiên",
        "desc": "Một danh sách chia thành các nhóm đều nhau."
      },
      {
        "href": "/sap-xep-ngau-nhien",
        "title": "Sắp xếp ngẫu nhiên",
        "desc": "Một danh sách được xáo trộn và đánh số."
      },
      {
        "href": "/random-number-picker",
        "title": "Vòng quay số",
        "desc": "Khoảng số nhỏ trên một vòng quay, mỗi số một ô (tiếng Anh)."
      },
      {
        "href": "/coin-flip",
        "title": "Tung đồng xu",
        "desc": "Sấp hay ngửa, đúng 50/50 (tiếng Anh)."
      }
    ]
  }
  // </draw-lang vi>
  // <draw-lang id> Indonesian
  , "bagi-kelompok": {
    "lang": "id",
    "tool": "teams",
    "path": "/bagi-kelompok",
    "locale": "id_ID",
    "title": "Bagi kelompok acak: pembagi kelompok dari daftar nama",
    "description": "Tempel daftar nama, pilih jumlah kelompok atau jumlah orang per kelompok: kelompok sama besar, dibagi secara acak. Salin, bagikan, atau cetak. Gratis.",
    "h1": "Bagi kelompok acak",
    "sub": "Kelompok sama besar, dibagi secara acak",
    "homeLabel": "Beranda",
    "crumb": "Bagi kelompok acak",
    "stepsTitle": "Cara membagi kelompok secara acak",
    "steps": [
      {
        "title": "Tempel daftar nama",
        "text": "Satu nama per baris, atau klik “Impor” untuk mengambil nama dari berkas Excel, CSV, atau TXT. Daftar bisa berisi hingga 500 nama."
      },
      {
        "title": "Pilih cara membagi",
        "text": "“Jumlah kelompok” atau “Orang per kelompok”. Baris di atas kelompok sudah menunjukkan hasilnya sebelum diundi: “13 nama · 4 kelompok (4, 3, 3, 3)”."
      },
      {
        "title": "Bagi kelompoknya",
        "text": "Klik “Bagi kelompok”: nama-nama diacak, lalu dibagikan satu per satu seperti membagi kartu. “Bagi ulang” mengundi semuanya dari awal."
      },
      {
        "title": "Simpan hasilnya",
        "text": "“Salin” mengambil daftar kelompok dalam bentuk teks, siap ditempel di grup WhatsApp kelas; “Salin tautan” membuat alamat yang membuka hasil ini lagi; “Cetak” untuk versi kertas."
      }
    ],
    "factsTitle": "Cara kelompok diundi",
    "factsLede": "Yang dilakukan alat ini saat kamu menekan tombol.",
    "facts": [
      {
        "title": "Diacak, lalu dibagikan",
        "text": "Seluruh daftar diacak dengan pengacak kriptografis browsermu, <code>crypto.getRandomValues()</code>, lalu nama-nama dibagikan bergiliran ke setiap kelompok. Setiap orang punya peluang yang sama untuk masuk ke kelompok mana pun."
      },
      {
        "title": "Kelompok sama besar",
        "text": "Ukuran kelompok tidak pernah berselisih lebih dari satu orang. Kalau kamu memilih jumlah orang per kelompok, tidak ada yang tersisa sendirian: 13 orang yang dibagi berpasangan menjadi lima pasang dan satu kelompok bertiga."
      },
      {
        "title": "Acak, bukan berdasarkan kemampuan",
        "text": "Alat ini tidak tahu siapa yang paling jago atau paling tua: ia hanya mengundi, tidak menyeimbangkan kekuatan. Di bawah ada cara untuk menyebar pemain terkuat."
      },
      {
        "title": "Nama tetap di perangkatmu",
        "text": "Daftar disimpan di browsermu dan tidak pernah dikirim. Tautan berbagi membawa hasil setelah tanda #, bagian alamat yang tidak dikirim browser ke server."
      }
    ],
    "usesTitle": "Kapan perlu bagi kelompok acak",
    "uses": [
      {
        "title": "PJOK dan futsal",
        "text": "Tim terbentuk dalam sepuluh detik, tanpa momen pilih-pilih pemain sampai ada yang terpilih paling akhir."
      },
      {
        "title": "Kerja kelompok dan presentasi",
        "text": "Berpasangan, bertiga, atau berempat untuk diskusi, proyek, atau presentasi. Undian memecah kelompok yang itu-itu saja di kelas."
      },
      {
        "title": "Lomba 17 Agustus dan mabar",
        "text": "Tarik tambang, balap bakiak, atau Mobile Legends 5 lawan 5: tempel nama semua peserta, tentukan jumlah kelompok, tampilkan hasilnya di layar."
      },
      {
        "title": "Outbound dan pelatihan",
        "text": "Meja dengan jumlah orang yang sama untuk workshop atau ice breaking, mempertemukan orang yang biasanya jarang bekerja bersama."
      }
    ],
    "textTitle": "Menyebar pemain terkuat: undi unggulan lebih dulu",
    "text": [
      "Undian murni bisa saja menaruh tiga pemain terbaik di tim yang sama. Kalau kemampuan penting, tiru cara undian turnamen: satu pot untuk setiap tingkat kemampuan. Undi dulu para unggulan, satu per tim, baru kemudian sisanya.",
      "Dengan alat ini, tempel hanya nama pemain terkuat, sebanyak jumlah kelompok, lalu klik “Bagi kelompok”: setiap kelompok mendapat satu. Catat hasilnya, ulangi dengan pemain lainnya dan jumlah kelompok yang sama, lalu gabungkan hasil kedua undian sesuai nomor kelompok. Setiap kelompok punya satu pemain kuat, dan sisanya murni keberuntungan."
    ],
    "faqTitle": "Pertanyaan tentang bagi kelompok acak",
    "faq": [
      {
        "q": "Bagaimana cara membagi kelompok secara acak?",
        "a": "Tempel satu nama per baris, pilih jumlah kelompok atau jumlah orang per kelompok, lalu klik “Bagi kelompok”. Daftar diacak dan nama-nama dibagikan satu per satu. Gratis dan tanpa perlu mendaftar."
      },
      {
        "q": "Bagaimana kalau jumlah orangnya tidak pas?",
        "a": "Ukuran kelompok berselisih paling banyak satu orang. Kalau kamu memilih jumlah orang per kelompok, orang yang tersisa akan bergabung ke kelompok yang ada, atau membentuk satu kelompok lagi kalau jumlahnya cukup: tidak ada yang sendirian. Baris di atas kelompok menunjukkan ukuran setiap kelompok sebelum diundi."
      },
      {
        "q": "Apakah kelompoknya seimbang dari segi kemampuan?",
        "a": "Tidak. Undiannya murni acak dan tidak memperhitungkan kemampuan atau usia. Untuk menyebar pemain terkuat, undi mereka dulu secara terpisah, satu per kelompok, lalu undi sisanya."
      },
      {
        "q": "Bisakah memilih ketua kelompok?",
        "a": "Bisa: aktifkan “Pilih ketua untuk tiap kelompok”. Nama pertama yang dibagikan ke setiap kelompok ditandai sebagai ketua. Karena daftar diacak sebelum dibagikan, setiap orang punya peluang yang sama untuk menjadi ketua."
      },
      {
        "q": "Bagaimana cara menyimpan atau membagikan hasilnya?",
        "a": "“Salin” menyalin daftar kelompok ke papan klip, siap ditempel di pesan. “Salin tautan” membuat alamat yang membuka hasil ini lagi beserta tanggalnya. “Cetak” hanya mencetak kelompoknya."
      },
      {
        "q": "Apakah tautan membuktikan undiannya jujur?",
        "a": "Tidak: tautan berisi hasilnya, tetapi tidak menunjukkan berapa kali undian dilakukan sebelumnya. Kalau ada hadiah atau hal penting yang dipertaruhkan, lakukan undian di depan semua peserta."
      },
      {
        "q": "Apakah nama-nama saya disimpan?",
        "a": "Hanya di browsermu, supaya masih ada saat kamu kembali dan bisa dipakai di alat undian lainnya. Tidak ada yang dikirim ke server; tombol “Kosongkan” menghapus seluruh daftar."
      }
    ],
    "linksTitle": "Undian lainnya",
    "links": [
      {
        "href": "/acak-urutan",
        "title": "Acak urutan",
        "desc": "Daftar yang sama, diacak dan diberi nomor."
      },
      {
        "href": "/angka-acak",
        "title": "Angka acak",
        "desc": "Satu atau beberapa angka dalam rentang pilihanmu."
      },
      {
        "href": "/id",
        "title": "Roda putar",
        "desc": "Roda: satu pemenang acak dari daftarmu."
      },
      {
        "href": "/coin-flip",
        "title": "Lempar koin",
        "desc": "Tim mana yang mulai duluan? Gambar atau angka, tepat 50/50 (bahasa Inggris)."
      },
      {
        "href": "/classroom-picker",
        "title": "Pemilih murid di kelas",
        "desc": "Panggil murid satu per satu, tidak ada yang dua kali (bahasa Inggris)."
      }
    ]
  }
  , "acak-urutan": {
    "lang": "id",
    "tool": "order",
    "path": "/acak-urutan",
    "locale": "id_ID",
    "title": "Acak urutan nama: urutan acak untuk presentasi dan lomba",
    "description": "Tempel daftar nama dan acak jadi urutan bernomor: urutan maju presentasi, giliran lomba, jadwal piket, urutan arisan. Salin, bagikan, atau cetak. Gratis.",
    "h1": "Acak urutan",
    "sub": "Acak daftar, dapatkan urutan bernomor",
    "homeLabel": "Beranda",
    "crumb": "Acak urutan",
    "stepsTitle": "Cara mengacak urutan daftar",
    "steps": [
      {
        "title": "Tempel daftarmu",
        "text": "Satu nama per baris: murid, pembicara, tim, topik. Kamu juga bisa klik “Impor” untuk mengambil daftar dari berkas Excel, CSV, atau TXT."
      },
      {
        "title": "Acak urutannya",
        "text": "Klik “Acak urutan”. Seluruh daftar diacak sekaligus dan setiap nama mendapat nomor urut."
      },
      {
        "title": "Tampilkan, salin, cetak",
        "text": "Urutannya mudah dibaca di proyektor. “Salin” mengambil daftar bernomor, “Salin tautan” membuat alamat yang membuka hasil ini lagi, “Cetak” menghasilkan selembar kertas untuk ditempel di mading."
      }
    ],
    "factsTitle": "Cara urutan diundi",
    "factsLede": "Satu kali pengacakan penuh, bukan serangkaian undian terpisah.",
    "facts": [
      {
        "title": "Pengacakan Fisher–Yates",
        "text": "Alat ini memakai metode Fisher–Yates dengan pengacak kriptografis browser, <code>crypto.getRandomValues()</code>. Setiap urutan yang mungkin punya peluang yang sama: 120 urutan untuk 5 nama, lebih dari 3,6 juta untuk 10 nama."
      },
      {
        "title": "Setiap nama tepat satu kali",
        "text": "Ini undian tanpa pengembalian: tidak ada yang maju dua kali, tidak ada yang terlewat. Dua baris yang sama dihitung sebagai dua orang; kalau ada nama yang berulang, muncul tombol untuk menghapus duplikatnya."
      },
      {
        "title": "Tidak ada posisi yang diuntungkan",
        "text": "Berada di atas atau di bawah daftarmu tidak mengubah apa pun: setiap nama punya peluang yang sama untuk mendapat nomor berapa pun, pertama maupun terakhir."
      },
      {
        "title": "Nama tetap di perangkatmu",
        "text": "Daftar disimpan di browsermu dan tidak pernah dikirim. Tautan berbagi membawa hasil setelah tanda #, bagian alamat yang tidak dikirim browser ke server."
      }
    ],
    "usesTitle": "Kapan perlu mengacak urutan",
    "uses": [
      {
        "title": "Presentasi dan ujian lisan",
        "text": "Urutan maju diundi di depan kelas: tidak ada lagi saling tunjuk siapa yang maju duluan."
      },
      {
        "title": "Lomba dan pertandingan",
        "text": "Urutan tampil lomba pidato, giliran main, atau pembagian lintasan, tanpa perlu gulungan kertas."
      },
      {
        "title": "Jadwal piket",
        "text": "Acak daftar kelas untuk membagi giliran piket dalam seminggu, supaya tidak ada yang merasa selalu kebagian hari Senin."
      },
      {
        "title": "Urutan arisan",
        "text": "Kelompok arisan yang menentukan urutan penerima di awal periode bisa mengacak daftar anggota sekali, lalu membagikan tautannya ke grup."
      }
    ],
    "textTitle": "Semua urutan sekaligus, atau satu nama setiap kali?",
    "text": [
      "Dua cara mengundi ini sama acaknya. Mengundi seluruh urutan sekaligus cocok kalau jadwal harus diumumkan atau ditempel lebih dulu: semua orang tahu kapan gilirannya. Mengundi satu nama setiap kali dengan <a class=\"link-ink\" href=\"/id\">roda putar</a> dan tombol “Hapus pemenang & putar lagi” menjaga ketegangan: tidak ada yang tahu siapa berikutnya.",
      "Secara matematis, keduanya sama-sama undian tanpa pengembalian: dengan cara mana pun, setiap urutan lengkap punya peluang yang sama. Pilih sesuai suasana yang kamu inginkan, bukan karena salah satunya lebih adil."
    ],
    "faqTitle": "Pertanyaan tentang acak urutan",
    "faq": [
      {
        "q": "Bagaimana cara mengacak urutan daftar?",
        "a": "Tempel satu nama per baris lalu klik “Acak urutan”. Seluruh daftar diacak dan diberi nomor. Gratis, tanpa perlu mendaftar, dan daftarnya tetap di browsermu."
      },
      {
        "q": "Apakah urutannya benar-benar acak?",
        "a": "Ya. Pengacakan memakai crypto.getRandomValues(), pengacak kriptografis browser, dengan metode Fisher–Yates: setiap urutan yang mungkin punya peluang yang persis sama."
      },
      {
        "q": "Bisakah mengacak urutan beberapa kelompok?",
        "a": "Bisa, satu kelompok setiap kali: tempel daftar kelompok pertama, acak, salin atau cetak hasilnya, lalu lanjut ke kelompok berikutnya. Untuk membagi orang ke dalam kelompok lebih dulu, pakai <a class=\"link-ink\" href=\"/bagi-kelompok\">bagi kelompok acak</a>."
      },
      {
        "q": "Bisakah membagi topik secara acak?",
        "a": "Bisa: acak urutan murid, lalu acak urutan topik, dan pasangkan kedua daftar sesuai nomornya. Murid nomor 1 mendapat topik nomor 1, dan seterusnya."
      },
      {
        "q": "Bagaimana menampilkan urutan di proyektor atau mencetaknya?",
        "a": "Hasilnya berupa lembar bernomor, dalam dua kolom kalau daftarnya panjang. “Cetak” hanya mencetak lembar itu, tanpa bagian lain dari halaman."
      },
      {
        "q": "Bagaimana membuktikan urutannya hanya diundi sekali?",
        "a": "Undi di depan orang-orang yang bersangkutan: itulah satu-satunya bukti yang berarti. Tautan berbagi membuka hasilnya lagi beserta tanggalnya, tetapi tidak menunjukkan berapa kali pengacakan dilakukan sebelumnya."
      }
    ],
    "linksTitle": "Undian lainnya",
    "links": [
      {
        "href": "/bagi-kelompok",
        "title": "Bagi kelompok acak",
        "desc": "Daftar yang sama, dibagi menjadi kelompok sama besar."
      },
      {
        "href": "/id",
        "title": "Roda putar",
        "desc": "Satu nama setiap kali, biar tetap seru."
      },
      {
        "href": "/angka-acak",
        "title": "Angka acak",
        "desc": "Satu atau beberapa angka dalam rentang pilihanmu."
      },
      {
        "href": "/classroom-picker",
        "title": "Pemilih murid di kelas",
        "desc": "Panggil murid satu per satu, tidak ada yang dua kali (bahasa Inggris)."
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "Undian resmi bersertifikat",
        "desc": "Layar penuh dan hasil yang bisa diperiksa, untuk acara (bahasa Inggris)."
      }
    ]
  }
  , "angka-acak": {
    "lang": "id",
    "tool": "numbers",
    "path": "/angka-acak",
    "locale": "id_ID",
    "title": "Angka acak: acak angka 1–100 atau rentang apa pun, gratis",
    "description": "Acak satu atau beberapa angka di antara dua batas, dengan atau tanpa pengulangan: nomor doorprize, nomor absen, dadu. Gratis, tanpa perlu mendaftar.",
    "h1": "Generator angka acak",
    "sub": "Satu atau beberapa angka, di antara dua batas",
    "homeLabel": "Beranda",
    "crumb": "Generator angka acak",
    "stepsTitle": "Cara mengacak angka",
    "steps": [
      {
        "title": "Tentukan rentangnya",
        "text": "Angka terkecil dan terbesar yang bisa keluar, keduanya ikut diundi: 1 sampai 100, 1 sampai 6 untuk dadu, 1 sampai jumlah kupon yang dibagikan untuk doorprize."
      },
      {
        "title": "Pilih jumlah angka",
        "text": "Bisa 1 sampai 100 angka sekali undi. “Tanpa pengulangan” memastikan angka yang sama tidak keluar dua kali."
      },
      {
        "title": "Acak",
        "text": "Klik “Acak angka”: bola-bola keluar satu per satu. “Urutkan dari kecil ke besar” merapikan urutannya; “Salin” mengambil daftar angkanya, “Salin tautan” membuat alamat yang membuka hasil ini lagi."
      }
    ],
    "factsTitle": "Cara angka diundi",
    "factsLede": "Yang membuat setiap angka punya peluang yang sama.",
    "facts": [
      {
        "title": "Pengacak kriptografis",
        "text": "Setiap angka berasal dari <code>crypto.getRandomValues()</code>, pengacak kriptografis browser, bukan dari rumus yang bisa ditebak."
      },
      {
        "title": "Tidak ada angka yang diuntungkan",
        "text": "Alat ini membuang nilai-nilai yang bisa membuat undian berat sebelah (disebut “bias modulo”): setiap angka dalam rentang punya peluang yang persis sama."
      },
      {
        "title": "Dengan atau tanpa pengembalian",
        "text": "“Tanpa pengulangan” berarti undian tanpa pengembalian: angka yang sudah keluar tidak bisa keluar lagi. Matikan untuk undian dengan pengembalian, seperti melempar dadu berkali-kali."
      },
      {
        "title": "Tidak ada yang dikirim",
        "text": "Undian berlangsung di browsermu. Pengaturanmu juga disimpan di sana untuk kunjungan berikutnya."
      }
    ],
    "usesTitle": "Untuk apa angka acak",
    "uses": [
      {
        "title": "Doorprize dan kupon undian",
        "text": "Jalan sehat, family gathering, acara kantor: beri nomor pada kupon, atur rentang dari 1 sampai kupon terakhir yang dibagikan, lalu isi “Jumlah” sesuai banyaknya hadiah."
      },
      {
        "title": "Nomor absen di kelas",
        "text": "Acak satu angka dari 1 sampai jumlah murid, lalu panggil pemilik nomor absen itu: bukan selalu murid yang duduk paling depan yang ditunjuk."
      },
      {
        "title": "Dadu ular tangga dan monopoli",
        "text": "Tidak ada dadu? Atur rentang 1 sampai 6. Untuk dua dadu sekaligus, isi “Jumlah” dengan 2 dan matikan “Tanpa pengulangan”."
      },
      {
        "title": "Nomor soal dan sampel",
        "text": "Nomor soal latihan, halaman acak, atau sampel baris dari sebuah tabel."
      }
    ],
    "textTitle": "Dengan atau tanpa pengembalian: pilih yang mana?",
    "text": [
      "Dalam undian tanpa pengembalian, setiap angka hanya bisa keluar sekali: seperti undian doorprize, satu kupon hanya memenangkan satu hadiah. Dalam undian dengan pengembalian, angka yang sudah keluar bisa keluar lagi: seperti dadu yang dilempar ulang, angka 6 bisa muncul tiga kali berturut-turut.",
      "Perbedaan ini mengubah peluang. Mengambil 5 angka tanpa pengembalian dari 1 sampai 49 menghasilkan 1.906.884 kombinasi, semuanya sama mungkin. Dengan pengembalian, setiap undian tidak bergantung pada undian sebelumnya: angka yang baru keluar punya peluang yang sama untuk keluar lagi seperti angka lain."
    ],
    "faqTitle": "Pertanyaan tentang angka acak",
    "faq": [
      {
        "q": "Bagaimana cara mengacak satu angka?",
        "a": "Isi angka terkecil dan terbesar, biarkan “Jumlah” di angka 1, lalu klik “Acak angka”. Kedua batas ikut diundi."
      },
      {
        "q": "Apakah hasilnya benar-benar acak?",
        "a": "Ya. Angka-angkanya berasal dari crypto.getRandomValues(), pengacak kriptografis browser, dan alat ini mengoreksi bias modulo: setiap angka dalam rentang punya peluang yang persis sama."
      },
      {
        "q": "Bisakah mengacak beberapa angka tanpa pengulangan?",
        "a": "Bisa, sampai 100 angka per undian. Dengan “Tanpa pengulangan”, setiap angka hanya keluar sekali, jadi rentangnya harus berisi paling sedikit sebanyak angka yang kamu minta."
      },
      {
        "q": "Bisakah memakai angka negatif atau angka yang sangat besar?",
        "a": "Bisa: bilangan bulat, termasuk bilangan negatif, dalam rentang paling banyak satu miliar nilai. Bilangan desimal tidak didukung."
      },
      {
        "q": "Bagaimana memilih pemenang giveaway dengan angka?",
        "a": "Beri nomor pada peserta dalam urutan yang bisa diperiksa semua orang, misalnya urutan komentar, umumkan aturannya lebih dulu, lalu acak satu angka dari 1 sampai jumlah peserta. Untuk mengundi langsung dari daftar nama, pakai <a class=\"link-ink\" href=\"/id\">roda putar</a>."
      },
      {
        "q": "Bisakah alat ini meramal angka yang akan keluar?",
        "a": "Tidak. Alat ini mengacak angka: tidak ada alat yang bisa meramal hasil undian yang akan datang, dan angka yang sudah keluar tidak lebih besar atau lebih kecil peluangnya untuk keluar lagi."
      }
    ],
    "linksTitle": "Undian lainnya",
    "links": [
      {
        "href": "/id",
        "title": "Roda putar",
        "desc": "Roda: satu pemenang acak dari daftarmu."
      },
      {
        "href": "/bagi-kelompok",
        "title": "Bagi kelompok acak",
        "desc": "Daftar yang dibagi menjadi kelompok sama besar."
      },
      {
        "href": "/acak-urutan",
        "title": "Acak urutan",
        "desc": "Daftar yang diacak dan diberi nomor."
      },
      {
        "href": "/random-number-picker",
        "title": "Roda angka",
        "desc": "Rentang pendek di roda yang berputar, satu bagian per angka (bahasa Inggris)."
      },
      {
        "href": "/coin-flip",
        "title": "Lempar koin",
        "desc": "Gambar atau angka, tepat 50/50 (bahasa Inggris)."
      }
    ]
  }
  // </draw-lang id>
};

const SITE = 'https://realwheelpicker.com';

/** The page of a tool in a language. */
export const drawPage = (tool: DrawTool, lang: DrawLang): DrawPage | undefined =>
  Object.values(DRAW_PAGES).find((p) => p.tool === tool && p.lang === lang);

const cluster = (tool: DrawTool) => {
  const pages = DRAW_LANGS.map((lang) => drawPage(tool, lang)).filter((p): p is DrawPage => p !== undefined);
  return [
    ...pages.map((p) => ({ hreflang: p.lang as string, href: SITE + p.path })),
    { hreflang: 'x-default', href: SITE + pages[0].path },
  ];
};

/** The same tool in every language: each page of a cluster names all the others, and the English one is the default. */
export const DRAW_HREFLANG: Record<DrawTool, { hreflang: string; href: string }[]> = {
  teams: cluster('teams'),
  order: cluster('order'),
  numbers: cluster('numbers'),
};

export const drawHreflang = (page: DrawPage) => DRAW_HREFLANG[page.tool];
