// Teams, order of passage, numbers: the texts of each page, in English, French,
// Spanish, Portuguese (Brazil), German and Italian, then Russian, Polish,
// Turkish, Dutch, Japanese, Korean, Vietnamese and Indonesian
// (components/DrawToolPage.astro; the tool is components/DrawToolsIsland.tsx).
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
  | 'razdelit-na-komandy'
  | 'peremeshat-spisok'
  | 'generator-sluchainykh-chisel'
  // </draw-lang ru>
  // <draw-lang pl> Polish
  | 'losowanie-druzyn'
  | 'losowa-kolejnosc'
  | 'losowanie-liczb'
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  | 'rastgele-takim-olusturma'
  | 'rastgele-siralama'
  | 'rastgele-sayi-uretici'
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  | 'teams-maken'
  | 'willekeurige-volgorde'
  | 'random-nummer-generator'
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  | 'chiimu-wake'
  | 'junban-kime'
  | 'ransu-seisei'
  // </draw-lang ja>
  // <draw-lang ko> Korean
  | 'tim-nanugi'
  | 'sunseo-jeonghagi'
  | 'raendeom-sutja-saengseonggi'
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
  ,
  "razdelit-na-komandy": {
    "lang": "ru",
    "tool": "teams",
    "path": "/razdelit-na-komandy",
    "locale": "ru_RU",
    "title": "Разделить на команды онлайн — генератор случайных команд",
    "description": "Впишите имена, выберите число команд или сколько человек будет в каждой, и жребий составит равные команды. Капитаны по желанию. Бесплатно и без регистрации.",
    "h1": "Разделить на команды",
    "sub": "Команды одного размера, составленные по жребию",
    "homeLabel": "Главная",
    "crumb": "Разделить на команды",
    "stepsTitle": "Как разделить людей на команды случайно",
    "steps": [
      {
        "title": "Впишите имена",
        "text": "По одному имени на строку. Можно и загрузить файл Excel, CSV или TXT кнопкой «Импорт». В списке помещается до 500\u00A0имён."
      },
      {
        "title": "Выберите, как делить",
        "text": "Число команд или число человек в команде. Строка над командами заранее показывает, что получится: «13 имён · 4 команды (4, 3, 3, 3)»."
      },
      {
        "title": "Разделите на команды",
        "text": "Нажмите «Разделить на команды»: имена перемешиваются и раздаются по одному, как карты. «Разделить заново» проводит всю жеребьёвку с нуля."
      },
      {
        "title": "Сохраните результат",
        "text": "«Копировать» даёт составы текстом, который можно вставить в чат класса или команды, «Копировать ссылку»\u00A0— адрес, по которому откроется этот же результат, а «Распечатать» выводит команды на бумагу."
      }
    ],
    "factsTitle": "Как составляются команды",
    "factsLede": "Что делает инструмент, когда вы нажимаете кнопку.",
    "facts": [
      {
        "title": "Сначала перемешать, потом раздать",
        "text": "Весь список перемешивает криптографический генератор вашего браузера, <code>crypto.getRandomValues()</code>, а затем имена раздаются командам по очереди. У каждого человека одинаковые шансы попасть в любую из команд."
      },
      {
        "title": "Команды одного размера",
        "text": "Размеры команд отличаются не больше чем на одного человека. Если задано число человек в команде, никто не останется один: 13\u00A0человек по двое\u00A0— это пять пар и одна тройка."
      },
      {
        "title": "Случай, а не уровень игры",
        "text": "Инструмент ничего не знает о возрасте и силе игроков: он тянет жребий, а не уравнивает силы. Ниже описан способ развести сильнейших по разным командам."
      },
      {
        "title": "Имена остаются у вас",
        "text": "Список хранится в вашем браузере и никуда не отправляется. Ссылка на результат хранит его после знака #, а эту часть адреса браузер не передаёт серверу."
      }
    ],
    "usesTitle": "Когда пригодится деление на команды",
    "uses": [
      {
        "title": "Физкультура и секции",
        "text": "Команды за десять секунд, без капитанов, которые по очереди выбирают игроков, пока кто-то не останется последним."
      },
      {
        "title": "Групповые проекты",
        "text": "Пары, тройки или четвёрки для проекта, доклада или лабораторной. Жеребьёвка разбивает привычные компании."
      },
      {
        "title": "Игры с друзьями",
        "text": "Футбол во дворе, волейбол, настольные игры, квиз или киберспорт: впишите имена, задайте число команд и покажите результат на экране."
      },
      {
        "title": "Тренинги и корпоративы",
        "text": "Равные группы за столами для тренинга, тимбилдинга или игры на знакомство: за одним столом окажутся люди, которые обычно не работают вместе."
      }
    ],
    "textTitle": "Как развести сильнейших: жеребьёвка по корзинам",
    "text": [
      "Чистый жребий может собрать трёх лучших игроков в одной команде. Если уровень важен, сделайте как на жеребьёвке турниров: по корзине на каждый уровень. Сначала по командам распределяют сеяных, по одному на команду, а затем всех остальных.",
      "С этим инструментом это делается так: впишите только самых сильных игроков, столько же, сколько будет команд, и нажмите «Разделить на команды»\u00A0— каждой команде достанется по одному. Запишите результат, повторите жеребьёвку для остальных игроков с тем же числом команд и объедините оба результата. У каждой команды будет свой сильный игрок, а всё остальное решит случай."
    ],
    "faqTitle": "Вопросы о делении на команды",
    "faq": [
      {
        "q": "Как разделить людей на команды случайным образом?",
        "a": "Впишите по одному имени на строку, выберите число команд или число человек в команде и нажмите «Разделить на команды». Список перемешается, и имена раздадутся по одному. Это бесплатно и без регистрации."
      },
      {
        "q": "Что будет, если люди не делятся поровну?",
        "a": "Размеры команд отличаются максимум на одного человека. Если задано число человек в команде, лишние присоединяются к командам или, когда их достаточно, образуют ещё одну: никто не останется один. Строка над командами показывает размеры ещё до жеребьёвки."
      },
      {
        "q": "Команды получаются равными по силе?",
        "a": "Нет. Жеребьёвка\u00A0— чистый случай: она не учитывает ни уровень, ни возраст. Чтобы развести сильнейших, сначала разыграйте их отдельно, по одному в команду, а потом всех остальных."
      },
      {
        "q": "Можно ли назначить капитанов?",
        "a": "Да: включите «Назначить капитанов». Первое имя, попавшее в каждую команду, отмечается как капитан. Список перемешивается до раздачи, поэтому шансы стать капитаном у всех одинаковые."
      },
      {
        "q": "Как сохранить или отправить результат?",
        "a": "«Копировать» кладёт составы команд в буфер обмена\u00A0— готовый текст для сообщения. «Копировать ссылку» даёт адрес, по которому этот результат откроется снова, вместе с датой. «Распечатать» печатает только команды."
      },
      {
        "q": "Доказывает ли ссылка, что жеребьёвка была честной?",
        "a": "Нет: ссылка содержит результат, но не говорит, сколько жеребьёвок было до него. Если на кону что-то важное, проводите жеребьёвку на глазах у участников."
      },
      {
        "q": "Мои имена где-то сохраняются?",
        "a": "Только в вашем браузере: при следующем визите список будет на месте, а чтобы <a class=\"link-ink\" href=\"/peremeshat-spisok\">перемешать его в случайном порядке</a>, не придётся вводить имена заново. На сервер ничего не отправляется; «Очистить» стирает список."
      }
    ],
    "linksTitle": "Другие способы жеребьёвки",
    "links": [
      {
        "href": "/peremeshat-spisok",
        "title": "Перемешать список",
        "desc": "Тот же список в случайном порядке, с номерами."
      },
      {
        "href": "/generator-sluchainykh-chisel",
        "title": "Генератор случайных чисел",
        "desc": "Одно или несколько чисел в заданном диапазоне."
      },
      {
        "href": "/ru",
        "title": "Колесо фортуны онлайн",
        "desc": "Колесо: один победитель из вашего списка."
      },
      {
        "href": "/tainyi-santa",
        "title": "Тайный Санта",
        "desc": "Кто кому дарит подарок: личная ссылка для каждого."
      },
      {
        "href": "/classroom-picker",
        "title": "Кого спросить на уроке",
        "desc": "Колесо для класса: по одному ученику, без повторов (на английском)."
      },
      {
        "href": "/weighted-random-picker",
        "title": "Колесо с процентами",
        "desc": "Когда у одного варианта должно быть больше шансов, чем у другого (на английском)."
      }
    ]
  },
  "peremeshat-spisok": {
    "lang": "ru",
    "tool": "order",
    "path": "/peremeshat-spisok",
    "locale": "ru_RU",
    "title": "Перемешать список онлайн — случайный порядок имён",
    "description": "Впишите имена и перемешайте список: случайный порядок с номерами для докладов, ответов у доски и турниров. Скопируйте, отправьте ссылкой или распечатайте.",
    "h1": "Перемешать список",
    "sub": "Случайный порядок с номерами",
    "homeLabel": "Главная",
    "crumb": "Перемешать список",
    "stepsTitle": "Как перемешать список в случайном порядке",
    "steps": [
      {
        "title": "Впишите список",
        "text": "По одному на строку: ученики, выступающие, команды, темы. Можно и загрузить файл Excel, CSV или TXT."
      },
      {
        "title": "Перемешайте",
        "text": "Нажмите «Перемешать список». Весь список перемешивается, и каждое имя получает свой номер."
      },
      {
        "title": "Покажите, скопируйте, распечатайте",
        "text": "Порядок хорошо видно на проекторе или интерактивной доске. «Копировать» даёт нумерованный список, «Копировать ссылку»\u00A0— адрес, по которому откроется этот результат, «Распечатать»\u00A0— лист, который можно повесить в классе."
      }
    ],
    "factsTitle": "Как определяется порядок",
    "factsLede": "Одно полное перемешивание, а не серия отдельных жеребьёвок.",
    "facts": [
      {
        "title": "Тасование Фишера — Йетса",
        "text": "Инструмент перемешивает список алгоритмом Фишера\u00A0— Йетса с криптографическим генератором браузера, <code>crypto.getRandomValues()</code>. Все возможные порядки равновероятны: для 5\u00A0имён их 120, для 10\u00A0— больше 3,6\u00A0миллиона."
      },
      {
        "title": "Каждое имя — ровно один раз",
        "text": "Это жеребьёвка без возвращения: вытянутое имя в шапку не возвращается, поэтому никто не выступит дважды и никого не забудут. Две одинаковые строки считаются двумя людьми; если имя повторяется, появляется кнопка, которая убирает повторы."
      },
      {
        "title": "Ни у одного места нет преимущества",
        "text": "Неважно, где имя стоит в вашем списке, вверху или внизу: у каждого одинаковые шансы получить любой номер, хоть первый, хоть последний."
      },
      {
        "title": "Имена остаются у вас",
        "text": "Список хранится в вашем браузере и никуда не отправляется. Ссылка на результат хранит его после знака #, а эту часть адреса браузер не передаёт серверу."
      }
    ],
    "usesTitle": "Когда пригодится случайный порядок",
    "uses": [
      {
        "title": "Доклады и защиты проектов",
        "text": "Очерёдность выступлений, определённая на глазах у всего класса: больше никаких споров, кто идёт первым."
      },
      {
        "title": "Ответы у доски и зачёты",
        "text": "Порядок, в котором ученики выходят к доске или студенты заходят на зачёт,\u00A0— объявленный заранее или показанный на экране."
      },
      {
        "title": "Игры и турниры",
        "text": "Кто ходит первым, кто подаёт, кому какая дорожка\u00A0— без бумажек, вытянутых из шапки."
      },
      {
        "title": "Планёрки и совещания",
        "text": "Порядок выступлений на планёрке, чтобы не начинал всегда один и тот же человек."
      }
    ],
    "textTitle": "Весь порядок сразу или по одному имени?",
    "text": [
      "Оба способа одинаково случайны. Перемешать весь список сразу удобно, когда порядок нужно объявить или вывесить заранее: каждый знает, когда его очередь. Тянуть по одному имени на <a class=\"link-ink\" href=\"/ru\">колесе фортуны</a> с кнопкой «Убрать победителя и крутить»\u00A0— значит сохранить интригу: никто не знает, кто следующий.",
      "Математически это одна и та же жеребьёвка без возвращения: в обоих случаях все полные порядки равновероятны. Выбирайте по настроению, а не ради честности."
    ],
    "faqTitle": "Вопросы о случайном порядке",
    "faq": [
      {
        "q": "Как перемешать список в случайном порядке?",
        "a": "Впишите по одному имени на строку и нажмите «Перемешать список». Весь список перемешается и получит номера. Это бесплатно, без регистрации, а список остаётся в вашем браузере."
      },
      {
        "q": "Порядок действительно случайный?",
        "a": "Да. Для перемешивания используется crypto.getRandomValues(), криптографический генератор браузера, и алгоритм Фишера\u00A0— Йетса: у всех возможных порядков в точности одинаковая вероятность."
      },
      {
        "q": "Можно ли определить порядок для нескольких групп?",
        "a": "Да, по одной группе: впишите список первой группы, перемешайте, скопируйте или распечатайте результат и переходите к следующей. Если людей сначала нужно разбить на группы, <a class=\"link-ink\" href=\"/razdelit-na-komandy\">разделите их на команды</a>."
      },
      {
        "q": "Можно ли случайно распределить темы?",
        "a": "Да: перемешайте список учеников, затем список тем и сопоставьте их по номерам. Первый ученик получает первую тему, второй\u00A0— вторую и так далее."
      },
      {
        "q": "Как показать порядок на проекторе или распечатать?",
        "a": "Результат выводится нумерованным листом, длинный список\u00A0— в две колонки. «Распечатать» печатает только этот лист, без остальной страницы."
      },
      {
        "q": "Как доказать, что список перемешали только один раз?",
        "a": "Перемешайте его на глазах у всех, кого это касается: это единственное настоящее доказательство. Ссылка открывает результат с датой, но не говорит, сколько раз список перемешивали до этого."
      }
    ],
    "linksTitle": "Другие способы жеребьёвки",
    "links": [
      {
        "href": "/razdelit-na-komandy",
        "title": "Разделить на команды",
        "desc": "Тот же список, разбитый на команды одного размера."
      },
      {
        "href": "/ru",
        "title": "Колесо фортуны онлайн",
        "desc": "По одному имени за раз, чтобы сохранить интригу."
      },
      {
        "href": "/generator-sluchainykh-chisel",
        "title": "Генератор случайных чисел",
        "desc": "Одно или несколько чисел в заданном диапазоне."
      },
      {
        "href": "/tainyi-santa",
        "title": "Тайный Санта",
        "desc": "Кто кому дарит подарок: личная ссылка для каждого."
      },
      {
        "href": "/random-picker-no-repeat",
        "title": "Выбор без повторов",
        "desc": "Имена выпадают по одному, пока не выпадут все (на английском)."
      },
      {
        "href": "/classroom-picker",
        "title": "Кого спросить на уроке",
        "desc": "Колесо для класса: по одному ученику, без повторов (на английском)."
      }
    ]
  },
  "generator-sluchainykh-chisel": {
    "lang": "ru",
    "tool": "numbers",
    "path": "/generator-sluchainykh-chisel",
    "locale": "ru_RU",
    "title": "Генератор случайных чисел онлайн — рандомайзер чисел",
    "description": "Случайные числа в любом диапазоне, с повторами или без: победитель розыгрыша, лотерея, бросок кубика. Работает в браузере, бесплатно и без регистрации.",
    "h1": "Генератор случайных чисел",
    "sub": "Одно или несколько чисел в заданном диапазоне",
    "homeLabel": "Главная",
    "crumb": "Генератор случайных чисел",
    "stepsTitle": "Как получить случайные числа",
    "steps": [
      {
        "title": "Задайте диапазон",
        "text": "Наименьшее и наибольшее возможное число, оба включительно: от 1\u00A0до 100, от 1\u00A0до 6\u00A0для кубика, от 1\u00A0до числа проданных билетов для лотереи."
      },
      {
        "title": "Выберите количество",
        "text": "От 1\u00A0до 100\u00A0чисел за раз. «Без повторов» гарантирует, что одно и то же число не выпадет дважды."
      },
      {
        "title": "Сгенерируйте",
        "text": "Шары выпадают по одному. «Сортировать по возрастанию» выстраивает их по порядку; «Копировать» даёт список чисел, «Копировать ссылку»\u00A0— адрес, по которому откроется этот результат."
      }
    ],
    "factsTitle": "Как выбираются числа",
    "factsLede": "Почему у каждого числа одинаковые шансы.",
    "facts": [
      {
        "title": "Криптографический генератор",
        "text": "Каждое число берётся из <code>crypto.getRandomValues()</code>, криптографического генератора браузера, а не из предсказуемой формулы."
      },
      {
        "title": "Ни одно число не в выигрыше",
        "text": "Инструмент отбрасывает значения, которые перекосили бы результат (так называемое смещение по модулю): каждое число диапазона выпадает ровно с той же вероятностью, что и остальные."
      },
      {
        "title": "С возвращением или без",
        "text": "«Без повторов»\u00A0— это выборка без возвращения: выпавшее число больше не выпадет. Выключите этот переключатель, и получится выборка с возвращением, как при нескольких бросках кубика."
      },
      {
        "title": "Ничего не отправляется",
        "text": "Числа генерируются в вашем браузере. Там же до следующего визита сохраняются ваши настройки."
      }
    ],
    "usesTitle": "Для чего нужен генератор случайных чисел",
    "uses": [
      {
        "title": "Розыгрыши в соцсетях",
        "text": "Пронумеруйте участников розыгрыша во ВКонтакте или в Telegram по порядку комментариев и сгенерируйте одно число: выпавший номер и есть победитель."
      },
      {
        "title": "Лотерея на празднике",
        "text": "Пронумеруйте билеты, задайте диапазон от 1\u00A0до последнего проданного и сгенерируйте столько чисел, сколько призов. Подойдёт для школьной ярмарки или корпоратива."
      },
      {
        "title": "Кубики и игры",
        "text": "Кубик на 6, 20\u00A0или 100\u00A0граней: задайте диапазон и выключите «Без повторов», чтобы бросить сразу несколько кубиков."
      },
      {
        "title": "Билеты, задачи, выборки",
        "text": "Номер экзаменационного билета или задачи из сборника, случайная страница, выборка строк из таблицы."
      }
    ],
    "textTitle": "С повторами или без: что выбрать?",
    "text": [
      "В выборке без возвращения каждое число может выпасть только один раз: так устроена лотерея, где один билет выигрывает один приз. В выборке с возвращением выпавшее число снова участвует в игре: это кубик, который бросают ещё раз, и шестёрка может выпасть три раза подряд.",
      "От этого зависят вероятности. Выбрать 6\u00A0разных чисел из 45, как в лотерее «6 из 45», можно 8\u00A0145\u00A0060\u00A0способами, и все комбинации одинаково вероятны. В выборке с возвращением каждый бросок не зависит от предыдущего: только что выпавшее число может выпасть снова с той же вероятностью, что и любое другое."
    ],
    "faqTitle": "Вопросы о генераторе случайных чисел",
    "faq": [
      {
        "q": "Как выбрать случайное число?",
        "a": "Введите наименьшее и наибольшее число, оставьте в поле «Количество» единицу и нажмите «Сгенерировать числа». Обе границы участвуют в розыгрыше."
      },
      {
        "q": "Числа действительно случайные?",
        "a": "Да. Числа берутся из crypto.getRandomValues(), криптографического генератора браузера, а инструмент устраняет смещение по модулю: у каждого числа диапазона в точности одинаковая вероятность."
      },
      {
        "q": "Можно ли получить несколько чисел без повторов?",
        "a": "Да, до 100\u00A0за раз. Если включено «Без повторов», каждое число выпадает только один раз, поэтому в диапазоне должно быть не меньше чисел, чем вы просите."
      },
      {
        "q": "Можно ли использовать отрицательные или очень большие числа?",
        "a": "Да: целые числа, в том числе отрицательные, в диапазоне до миллиарда значений. Дробные числа не поддерживаются."
      },
      {
        "q": "Как выбрать победителя розыгрыша по номеру?",
        "a": "Пронумеруйте участников в порядке, который может проверить любой, например по порядку комментариев, заранее объявите правило и сгенерируйте число от 1\u00A0до числа участников. Чтобы тянуть жребий прямо среди имён, воспользуйтесь <a class=\"link-ink\" href=\"/ru\">колесом фортуны</a>."
      },
      {
        "q": "Можно ли с его помощью угадать числа в лотерее?",
        "a": "Генератор выдаст случайный набор, например 6\u00A0чисел без повторов от 1\u00A0до 45, но ничего не предсказывает: ни один инструмент не может угадать будущий тираж, а число, которое уже выпадало, не становится ни более, ни менее вероятным."
      }
    ],
    "linksTitle": "Другие способы жеребьёвки",
    "links": [
      {
        "href": "/ru",
        "title": "Колесо фортуны онлайн",
        "desc": "Колесо: один победитель из вашего списка."
      },
      {
        "href": "/razdelit-na-komandy",
        "title": "Разделить на команды",
        "desc": "Список, разбитый на команды одного размера."
      },
      {
        "href": "/peremeshat-spisok",
        "title": "Перемешать список",
        "desc": "Список в случайном порядке, с номерами."
      },
      {
        "href": "/tainyi-santa",
        "title": "Тайный Санта",
        "desc": "Кто кому дарит подарок: личная ссылка для каждого."
      },
      {
        "href": "/coin-flip",
        "title": "Орёл или решка",
        "desc": "Монетка онлайн, ровно 50\u00A0на 50 (на английском)."
      },
      {
        "href": "/yes-no-wheel",
        "title": "Колесо «Да или нет»",
        "desc": "Вопрос и случайный ответ (на английском)."
      }
    ]
  }
  // </draw-lang ru>
  // <draw-lang pl> Polish
  ,
  "losowanie-druzyn": {
    "lang": "pl",
    "tool": "teams",
    "path": "/losowanie-druzyn",
    "locale": "pl_PL",
    "title": "Losowanie drużyn online – losowy podział na grupy",
    "description": "Wpisz imiona, wybierz liczbę drużyn albo liczbę osób w drużynie i losuj: równe drużyny, kapitanowie na życzenie, wynik do skopiowania. Za darmo.",
    "h1": "Losowanie drużyn",
    "sub": "Drużyny równej wielkości, wylosowane z listy",
    "homeLabel": "Strona główna",
    "crumb": "Losowanie drużyn",
    "stepsTitle": "Jak wylosować drużyny",
    "steps": [
      {
        "title": "Wpisz imiona",
        "text": "Jedno imię w\u00A0wierszu. Możesz też wczytać plik Excel, CSV lub TXT przyciskiem „Importuj”. Lista mieści do 500\u00A0imion."
      },
      {
        "title": "Wybierz sposób podziału",
        "text": "Liczba drużyn albo liczba osób w\u00A0drużynie. Wiersz nad drużynami już przed losowaniem pokazuje, co wyjdzie: „13 imion · 4 drużyny (4, 3, 3, 3)”."
      },
      {
        "title": "Wylosuj drużyny",
        "text": "Naciśnij „Losuj drużyny”: imiona zostają przetasowane i\u00A0rozdane po jednym, jak karty. „Losuj nowe drużyny” przeprowadza całe losowanie od nowa."
      },
      {
        "title": "Zachowaj wynik",
        "text": "„Kopiuj” daje składy jako tekst do wklejenia na grupę klasową albo czat drużyny, „Kopiuj link”\u00A0– adres, który ponownie otwiera ten wynik, a\u00A0„Drukuj” przenosi drużyny na papier."
      }
    ],
    "factsTitle": "Jak losowane są drużyny",
    "factsLede": "Co robi narzędzie, kiedy naciskasz przycisk.",
    "facts": [
      {
        "title": "Najpierw tasowanie, potem rozdanie",
        "text": "Całą listę tasuje kryptograficzny generator Twojej przeglądarki, <code>crypto.getRandomValues()</code>, a\u00A0potem imiona trafiają do drużyn po kolei. Każda osoba ma taką samą szansę trafić do każdej z\u00A0drużyn."
      },
      {
        "title": "Drużyny równej wielkości",
        "text": "Drużyny różnią się liczebnością najwyżej o\u00A0jedną osobę. Przy podziale według liczby osób w\u00A0drużynie nikt nie zostaje sam: 13\u00A0osób w\u00A0parach to pięć par i\u00A0jedna trójka."
      },
      {
        "title": "Los, a nie poziom",
        "text": "Narzędzie nic nie wie o\u00A0wieku ani umiejętnościach graczy: losuje, a\u00A0nie wyrównuje siły. Niżej znajdziesz sposób na rozdzielenie najlepszych."
      },
      {
        "title": "Imiona zostają u Ciebie",
        "text": "Lista jest zapisana w\u00A0Twojej przeglądarce i\u00A0nigdzie nie jest wysyłana. Link do wyniku przechowuje go po znaku #, a\u00A0tej części adresu przeglądarka nie wysyła na serwer."
      }
    ],
    "usesTitle": "Do czego przydaje się losowanie drużyn",
    "uses": [
      {
        "title": "WF i treningi",
        "text": "Drużyny gotowe w\u00A0dziesięć sekund, bez wybierania składów przez kapitanów, przy którym ktoś zawsze zostaje ostatni."
      },
      {
        "title": "Praca w grupach",
        "text": "Pary, trójki albo czwórki do projektu, referatu czy doświadczenia na lekcji. Losowanie rozbija stałe paczki."
      },
      {
        "title": "Gry ze znajomymi",
        "text": "Mecz na orliku, siatkówka, planszówki, quiz w\u00A0pubie: wpisz imiona, ustaw liczbę drużyn i\u00A0pokaż wynik na ekranie."
      },
      {
        "title": "Szkolenia i integracja",
        "text": "Równe grupy przy stolikach na warsztatach, szkoleniu albo wyjeździe integracyjnym: przy jednym stoliku siądą osoby, które na co dzień ze sobą nie pracują."
      }
    ],
    "textTitle": "Jak rozdzielić najlepszych: losowanie z\u00A0koszyków",
    "text": [
      "Czyste losowanie może wrzucić trzech najlepszych graczy do jednej drużyny. Jeśli poziom ma znaczenie, zrób tak jak przy losowaniu grup na mistrzostwach: jeden koszyk na każdy poziom. Najpierw do drużyn trafiają rozstawieni, po jednym do każdej, a\u00A0potem cała reszta.",
      "W\u00A0tym narzędziu wygląda to tak: wpisz tylko najlepszych graczy, tylu, ile ma być drużyn, i\u00A0naciśnij „Losuj drużyny”\u00A0– każda drużyna dostanie jednego. Zapisz wynik, powtórz losowanie z\u00A0pozostałymi graczami i\u00A0tą samą liczbą drużyn, a\u00A0potem połącz oba wyniki. Każda drużyna ma swojego mocnego gracza, a\u00A0o\u00A0całej reszcie decyduje los."
    ],
    "faqTitle": "Pytania o\u00A0losowanie drużyn",
    "faq": [
      {
        "q": "Jak losowo podzielić osoby na drużyny?",
        "a": "Wpisz jedno imię w\u00A0wierszu, wybierz liczbę drużyn albo liczbę osób w\u00A0drużynie i\u00A0naciśnij „Losuj drużyny”. Lista zostaje przetasowana, a\u00A0imiona są rozdawane po jednym. Za darmo i\u00A0bez rejestracji."
      },
      {
        "q": "Co, jeśli osób nie da się podzielić po równo?",
        "a": "Drużyny różnią się liczebnością najwyżej o\u00A0jedną osobę. Przy podziale według liczby osób w\u00A0drużynie pozostałe osoby dołączają do drużyn albo, gdy jest ich dość, tworzą jeszcze jedną drużynę: nikt nie zostaje sam. Wiersz nad drużynami pokazuje ich wielkość jeszcze przed losowaniem."
      },
      {
        "q": "Czy drużyny są wyrównane pod względem poziomu?",
        "a": "Nie. Losowanie to czysty przypadek i\u00A0nie bierze pod uwagę ani poziomu, ani wieku. Żeby rozdzielić najlepszych, wylosuj ich najpierw osobno, po jednym do drużyny, a\u00A0potem resztę grupy."
      },
      {
        "q": "Czy można wyznaczyć kapitanów?",
        "a": "Tak: włącz „Wyznacz kapitanów”. Pierwsza osoba przydzielona do każdej drużyny zostaje oznaczona jako kapitan. Lista jest tasowana przed rozdaniem, więc każdy ma taką samą szansę, że nim zostanie."
      },
      {
        "q": "Jak zachować albo udostępnić wynik?",
        "a": "„Kopiuj” zapisuje składy w\u00A0schowku jako tekst gotowy do wklejenia w\u00A0wiadomości. „Kopiuj link” daje adres, który ponownie otwiera ten wynik razem z\u00A0datą. „Drukuj” drukuje tylko drużyny."
      },
      {
        "q": "Czy link dowodzi, że losowanie było uczciwe?",
        "a": "Nie: link zawiera wynik, ale nie mówi, ile losowań było przed nim. Gdy coś jest stawką, losuj na oczach uczestników."
      },
      {
        "q": "Czy moje imiona są gdzieś zapisywane?",
        "a": "Tylko w\u00A0Twojej przeglądarce: lista poczeka na Ciebie do następnej wizyty, a\u00A0żeby <a class=\"link-ink\" href=\"/losowa-kolejnosc\">wylosować kolejność</a>, nie trzeba wpisywać imion od nowa. Nic nie trafia na serwer; „Wyczyść” opróżnia listę."
      }
    ],
    "linksTitle": "Inne losowania",
    "links": [
      {
        "href": "/losowa-kolejnosc",
        "title": "Losowa kolejność",
        "desc": "Ta sama lista, przetasowana i\u00A0ponumerowana."
      },
      {
        "href": "/losowanie-liczb",
        "title": "Losowanie liczb",
        "desc": "Jedna lub kilka liczb z\u00A0wybranego zakresu."
      },
      {
        "href": "/pl",
        "title": "Koło fortuny online",
        "desc": "Koło: jeden zwycięzca z\u00A0Twojej listy."
      },
      {
        "href": "/losowanie-online",
        "title": "Losowanie online",
        "desc": "Koło imion: wklej listę i\u00A0wylosuj jedną osobę."
      },
      {
        "href": "/losowanie-mikolajkowe",
        "title": "Losowanie mikołajkowe",
        "desc": "Kto komu kupuje prezent: prywatny link dla każdej osoby."
      },
      {
        "href": "/classroom-picker",
        "title": "Losowanie ucznia",
        "desc": "Koło dla klasy: po jednym uczniu, nikt dwa razy (po angielsku)."
      }
    ]
  },
  "losowa-kolejnosc": {
    "lang": "pl",
    "tool": "order",
    "path": "/losowa-kolejnosc",
    "locale": "pl_PL",
    "title": "Losowa kolejność online – przetasuj listę imion",
    "description": "Wpisz imiona i wylosuj kolejność: ponumerowana lista na odpowiedzi przy tablicy, prezentacje i turnieje. Skopiuj, udostępnij linkiem albo wydrukuj.",
    "h1": "Losowa kolejność",
    "sub": "Przetasuj listę i dostań ponumerowaną kolejność",
    "homeLabel": "Strona główna",
    "crumb": "Losowa kolejność",
    "stepsTitle": "Jak wylosować kolejność",
    "steps": [
      {
        "title": "Wpisz listę",
        "text": "Jedno imię w\u00A0wierszu: uczniowie, prelegenci, drużyny, tematy. Możesz też wczytać plik Excel, CSV lub TXT."
      },
      {
        "title": "Wylosuj kolejność",
        "text": "Naciśnij „Losuj kolejność”. Cała lista zostaje przetasowana, a\u00A0każde imię dostaje swój numer."
      },
      {
        "title": "Pokaż, skopiuj, wydrukuj",
        "text": "Kolejność dobrze widać na rzutniku i\u00A0tablicy interaktywnej. „Kopiuj” daje ponumerowaną listę, „Kopiuj link”\u00A0– adres, który ponownie otwiera ten wynik, a\u00A0„Drukuj”\u00A0– kartkę do powieszenia w\u00A0klasie."
      }
    ],
    "factsTitle": "Jak losowana jest kolejność",
    "factsLede": "Jedno pełne tasowanie, a\u00A0nie seria osobnych losowań.",
    "facts": [
      {
        "title": "Tasowanie Fishera-Yatesa",
        "text": "Narzędzie tasuje listę algorytmem Fishera-Yatesa z\u00A0kryptograficznym generatorem przeglądarki, <code>crypto.getRandomValues()</code>. Każda możliwa kolejność jest tak samo prawdopodobna: dla 5\u00A0imion jest ich 120, dla 10\u00A0ponad 3,6\u00A0miliona."
      },
      {
        "title": "Każde imię dokładnie raz",
        "text": "To losowanie bez zwracania: wylosowane imię nie wraca do puli, więc nikt nie wystąpi dwa razy i\u00A0nikt nie zostanie pominięty. Dwa identyczne wiersze to dwie osoby; gdy imię się powtarza, pojawia się przycisk, który usuwa duplikaty."
      },
      {
        "title": "Żadne miejsce nie ma przewagi",
        "text": "Nie ma znaczenia, czy imię stoi na górze, czy na dole listy: każda osoba ma taką samą szansę na każde miejsce, pierwsze czy ostatnie."
      },
      {
        "title": "Imiona zostają u Ciebie",
        "text": "Lista jest zapisana w\u00A0Twojej przeglądarce i\u00A0nigdzie nie jest wysyłana. Link do wyniku przechowuje go po znaku #, a\u00A0tej części adresu przeglądarka nie wysyła na serwer."
      }
    ],
    "usesTitle": "Kiedy losować kolejność",
    "uses": [
      {
        "title": "Odpowiedzi i prezentacje",
        "text": "Kolejność odpowiedzi przy tablicy albo prezentacji wylosowana przy całej klasie: koniec sporów o\u00A0to, kto zaczyna."
      },
      {
        "title": "Egzaminy ustne i zaliczenia",
        "text": "Kolejność wchodzenia na egzamin ustny albo zaliczenie, ogłoszona wcześniej lub pokazana na ekranie."
      },
      {
        "title": "Gry i turnieje",
        "text": "Kto zaczyna, kto serwuje, kto dostaje który tor\u00A0– bez karteczek wyciąganych z\u00A0czapki."
      },
      {
        "title": "Zebrania i daily",
        "text": "Kolejność wypowiedzi na zebraniu albo porannym daily, żeby nie zaczynała zawsze ta sama osoba."
      }
    ],
    "textTitle": "Cała kolejność naraz czy imię po imieniu?",
    "text": [
      "Oba sposoby są tak samo losowe. Wylosowanie całej kolejności naraz sprawdza się, gdy trzeba ją ogłosić albo powiesić z\u00A0wyprzedzeniem: każdy wie, kiedy przyjdzie jego kolej. Losowanie po jednym imieniu na <a class=\"link-ink\" href=\"/losowanie-online\">kole fortuny</a> z\u00A0przyciskiem „Usuń zwycięzcę i kręć” trzyma w\u00A0napięciu: nikt nie wie, kto będzie następny.",
      "Matematycznie to to samo losowanie bez zwracania: w\u00A0obu przypadkach każda pełna kolejność jest tak samo prawdopodobna. Wybierz według nastroju, a\u00A0nie ze względu na uczciwość."
    ],
    "faqTitle": "Pytania o\u00A0losową kolejność",
    "faq": [
      {
        "q": "Jak ustawić listę w\u00A0losowej kolejności?",
        "a": "Wpisz jedno imię w\u00A0wierszu i\u00A0naciśnij „Losuj kolejność”. Cała lista zostaje przetasowana i\u00A0ponumerowana. Za darmo, bez rejestracji, a\u00A0lista zostaje w\u00A0Twojej przeglądarce."
      },
      {
        "q": "Czy kolejność jest naprawdę losowa?",
        "a": "Tak. Tasowanie korzysta z\u00A0crypto.getRandomValues(), kryptograficznego generatora przeglądarki, i\u00A0z\u00A0algorytmu Fishera-Yatesa: każda możliwa kolejność ma dokładnie takie samo prawdopodobieństwo."
      },
      {
        "q": "Czy można wylosować kolejność dla kilku grup?",
        "a": "Tak, po jednej grupie: wpisz listę pierwszej grupy, wylosuj, skopiuj albo wydrukuj wynik i\u00A0przejdź do następnej. Żeby najpierw podzielić osoby na grupy, użyj <a class=\"link-ink\" href=\"/losowanie-druzyn\">losowania drużyn</a>."
      },
      {
        "q": "Czy można losowo przydzielić tematy?",
        "a": "Tak: wylosuj kolejność uczniów, potem kolejność tematów i\u00A0połącz obie listy numer po numerze. Pierwszy uczeń dostaje pierwszy temat, drugi\u00A0– drugi i\u00A0tak dalej."
      },
      {
        "q": "Jak pokazać kolejność na rzutniku albo ją wydrukować?",
        "a": "Wynik to ponumerowana kartka, przy długiej liście w\u00A0dwóch kolumnach. „Drukuj” drukuje tylko tę kartkę, bez reszty strony."
      },
      {
        "q": "Jak udowodnić, że kolejność wylosowano tylko raz?",
        "a": "Losuj przy osobach, których to dotyczy: to jedyny prawdziwy dowód. Link otwiera wynik z\u00A0datą, ale nie mówi, ile losowań było przed nim."
      }
    ],
    "linksTitle": "Inne losowania",
    "links": [
      {
        "href": "/losowanie-druzyn",
        "title": "Losowanie drużyn",
        "desc": "Ta sama lista, podzielona na drużyny równej wielkości."
      },
      {
        "href": "/losowanie-online",
        "title": "Losowanie online",
        "desc": "Jedno imię naraz, żeby trzymać wszystkich w\u00A0napięciu."
      },
      {
        "href": "/pl",
        "title": "Koło fortuny online",
        "desc": "Koło: jeden zwycięzca z\u00A0Twojej listy."
      },
      {
        "href": "/losowanie-liczb",
        "title": "Losowanie liczb",
        "desc": "Jedna lub kilka liczb z\u00A0wybranego zakresu."
      },
      {
        "href": "/losowanie-mikolajkowe",
        "title": "Losowanie mikołajkowe",
        "desc": "Kto komu kupuje prezent: prywatny link dla każdej osoby."
      },
      {
        "href": "/random-picker-no-repeat",
        "title": "Losowanie bez powtórzeń",
        "desc": "Imiona po kolei, aż wypadną wszystkie (po angielsku)."
      }
    ]
  },
  "losowanie-liczb": {
    "lang": "pl",
    "tool": "numbers",
    "path": "/losowanie-liczb",
    "locale": "pl_PL",
    "title": "Losowanie liczb – generator liczb losowych online",
    "description": "Wylosuj jedną lub kilka liczb z dowolnego zakresu, z powtórzeniami albo bez: numer zwycięzcy, loteria fantowa, rzut kostką. Za darmo, bez rejestracji.",
    "h1": "Losowanie liczb",
    "sub": "Jedna lub kilka liczb z wybranego zakresu",
    "homeLabel": "Strona główna",
    "crumb": "Losowanie liczb",
    "stepsTitle": "Jak wylosować liczby",
    "steps": [
      {
        "title": "Ustaw zakres",
        "text": "Najmniejsza i\u00A0największa możliwa liczba, obie włącznie: od 1\u00A0do 100, od 1\u00A0do 6\u00A0jak na kostce, od 1\u00A0do liczby sprzedanych losów na loterii fantowej."
      },
      {
        "title": "Wybierz, ile liczb",
        "text": "Od 1\u00A0do 100\u00A0liczb w\u00A0jednym losowaniu. „Bez powtórzeń” gwarantuje, że ta sama liczba nie wypadnie dwa razy."
      },
      {
        "title": "Losuj",
        "text": "Kule wypadają jedna po drugiej. „Sortuj rosnąco” układa je od najmniejszej; „Kopiuj” daje listę liczb, a\u00A0„Kopiuj link”\u00A0– adres, który ponownie otwiera ten wynik."
      }
    ],
    "factsTitle": "Jak losowane są liczby",
    "factsLede": "Dlaczego każda liczba ma taką samą szansę.",
    "facts": [
      {
        "title": "Generator kryptograficzny",
        "text": "Każda liczba pochodzi z\u00A0<code>crypto.getRandomValues()</code>, kryptograficznego generatora przeglądarki, a\u00A0nie z\u00A0przewidywalnego wzoru."
      },
      {
        "title": "Żadna liczba nie ma przewagi",
        "text": "Narzędzie odrzuca wartości, które przechyliłyby wynik (tak zwane obciążenie modulo): każda liczba z\u00A0zakresu ma dokładnie takie samo prawdopodobieństwo."
      },
      {
        "title": "Ze zwracaniem albo bez",
        "text": "„Bez powtórzeń” to losowanie bez zwracania: liczba, która już wypadła, nie wypadnie ponownie. Wyłącz tę opcję, żeby losować ze zwracaniem, jak przy kilku rzutach kostką."
      },
      {
        "title": "Nic nie jest wysyłane",
        "text": "Losowanie odbywa się w\u00A0Twojej przeglądarce. Twoje ustawienia zostają w\u00A0niej do następnej wizyty."
      }
    ],
    "usesTitle": "Do czego przydaje się losowanie liczb",
    "uses": [
      {
        "title": "Loteria fantowa",
        "text": "Ponumeruj losy, ustaw zakres od 1\u00A0do ostatniego sprzedanego i\u00A0wylosuj tyle liczb, ile jest fantów. Sprawdzi się na szkolnym festynie albo firmowej imprezie."
      },
      {
        "title": "Zwycięzca konkursu",
        "text": "Ponumeruj zgłoszenia w\u00A0kolejności nadesłania i\u00A0wylosuj jedną liczbę: wylosowany numer wskazuje zwycięzcę."
      },
      {
        "title": "Kości i gry",
        "text": "Kostka K6, K20\u00A0albo K100: ustaw zakres i\u00A0wyłącz „Bez powtórzeń”, żeby rzucić kilkoma kośćmi naraz."
      },
      {
        "title": "Pytania, zadania, próby",
        "text": "Numer pytania albo zadania ze zbioru, losowa strona w\u00A0podręczniku, losowa próba wierszy z\u00A0tabeli."
      }
    ],
    "textTitle": "Z\u00A0powtórzeniami czy bez: co wybrać?",
    "text": [
      "W\u00A0losowaniu bez zwracania każda liczba może wypaść tylko raz: tak działa loteria fantowa, w\u00A0której jeden los wygrywa jeden fant. W\u00A0losowaniu ze zwracaniem wylosowana liczba wraca do puli: to kostka, którą rzucasz jeszcze raz, i\u00A0szóstka może wypaść trzy razy z\u00A0rzędu.",
      "Od tego zależą prawdopodobieństwa. Sześć różnych liczb z\u00A049, jak w\u00A0Lotto, można wylosować na 13\u00A0983\u00A0816\u00A0sposobów i\u00A0wszystkie kombinacje są tak samo prawdopodobne. Przy losowaniu ze zwracaniem każde losowanie jest niezależne od poprzedniego: liczba, która właśnie wypadła, ma takie same szanse jak każda inna."
    ],
    "faqTitle": "Pytania o\u00A0losowanie liczb",
    "faq": [
      {
        "q": "Jak wylosować liczbę?",
        "a": "Wpisz najmniejszą i\u00A0największą liczbę, zostaw 1\u00A0w\u00A0polu „Ile liczb” i\u00A0naciśnij „Losuj liczby”. Obie granice biorą udział w\u00A0losowaniu."
      },
      {
        "q": "Czy losowanie jest naprawdę losowe?",
        "a": "Tak. Liczby pochodzą z\u00A0crypto.getRandomValues(), kryptograficznego generatora przeglądarki, a\u00A0narzędzie usuwa obciążenie modulo: każda liczba z\u00A0zakresu ma dokładnie takie samo prawdopodobieństwo."
      },
      {
        "q": "Czy można wylosować kilka liczb bez powtórzeń?",
        "a": "Tak, do 100\u00A0w\u00A0jednym losowaniu. Z\u00A0opcją „Bez powtórzeń” każda liczba wypada tylko raz, więc w\u00A0zakresie musi być co najmniej tyle liczb, ile chcesz wylosować."
      },
      {
        "q": "Czy można losować liczby ujemne albo bardzo duże?",
        "a": "Tak: liczby całkowite, także ujemne, w\u00A0zakresie do miliarda wartości. Ułamki nie są obsługiwane."
      },
      {
        "q": "Jak wybrać zwycięzcę konkursu za pomocą liczby?",
        "a": "Ponumeruj uczestników w\u00A0kolejności, którą każdy może sprawdzić, na przykład według kolejności komentarzy, ogłoś zasadę z\u00A0wyprzedzeniem i\u00A0wylosuj liczbę od 1\u00A0do liczby uczestników. Żeby losować bezpośrednio z\u00A0imion, użyj <a class=\"link-ink\" href=\"/losowanie-online\">koła fortuny</a>."
      },
      {
        "q": "Czy to narzędzie wytypuje liczby w\u00A0Lotto?",
        "a": "Wylosuje zestaw, na przykład 6\u00A0liczb bez powtórzeń od 1\u00A0do 49, ale niczego nie przewiduje: żadne narzędzie nie zna wyniku przyszłego losowania, a\u00A0liczba, która już padła, nie jest następnym razem ani bardziej, ani mniej prawdopodobna."
      }
    ],
    "linksTitle": "Inne losowania",
    "links": [
      {
        "href": "/pl",
        "title": "Koło fortuny online",
        "desc": "Koło: jeden zwycięzca z\u00A0Twojej listy."
      },
      {
        "href": "/losowanie-druzyn",
        "title": "Losowanie drużyn",
        "desc": "Lista podzielona na drużyny równej wielkości."
      },
      {
        "href": "/losowa-kolejnosc",
        "title": "Losowa kolejność",
        "desc": "Lista przetasowana i\u00A0ponumerowana."
      },
      {
        "href": "/losowanie-online",
        "title": "Losowanie online",
        "desc": "Koło imion: wklej listę i\u00A0wylosuj jedną osobę."
      },
      {
        "href": "/losowanie-mikolajkowe",
        "title": "Losowanie mikołajkowe",
        "desc": "Kto komu kupuje prezent: prywatny link dla każdej osoby."
      },
      {
        "href": "/coin-flip",
        "title": "Rzut monetą",
        "desc": "Orzeł czy reszka, dokładnie 50/50 (po angielsku)."
      }
    ]
  }
  // </draw-lang pl>
  // <draw-lang tr> Turkish
  // A comma first: the page before this block ends without one.
  ,
  "rastgele-takim-olusturma": {
    "lang": "tr",
    "tool": "teams",
    "path": "/rastgele-takim-olusturma",
    "locale": "tr_TR",
    "title": "Rastgele takım oluşturma: isimleri eşit takımlara ayır",
    "description": "İsimleri yapıştır, takım sayısını ya da takım başına kişi sayısını seç: eşit büyüklükte takımlar kurayla belirlenir. Kopyala, paylaş, yazdır. Ücretsiz.",
    "h1": "Rastgele takım oluşturma",
    "sub": "Eşit büyüklükte takımlar, kurayla",
    "homeLabel": "Ana sayfa",
    "crumb": "Rastgele takım oluşturma",
    "stepsTitle": "Rastgele takımlar nasıl oluşturulur?",
    "steps": [
      {
        "title": "İsimleri yapıştır",
        "text": "Her satıra bir isim yaz ya da bir Excel, CSV veya metin dosyası içe aktar. Liste en fazla 500 isim alır."
      },
      {
        "title": "Ayırma şeklini seç",
        "text": "“Takım sayısı” ya da “Takım başına kişi”. Takımların üstündeki satır, kaç kişilik takımlar çıkacağını çekilişten önce gösterir: “13 isim · 4 takım (4, 3, 3, 3)”."
      },
      {
        "title": "Takımları oluştur",
        "text": "“Takımları oluştur” düğmesine bas: isimler karıştırılır, sonra iskambil kâğıdı dağıtır gibi tek tek takımlara verilir. “Yeni takımlar oluştur” bütün çekilişi baştan yapar."
      },
      {
        "title": "Sonucu sakla",
        "text": "“Kopyala” takımları WhatsApp grubuna yapıştırmaya hazır bir metin olarak verir; “Bağlantıyı kopyala” bu sonucu yeniden açan bir adres verir; “Yazdır” ise takımları yazıcıdan çıkarır."
      }
    ],
    "factsTitle": "Takımlar nasıl belirlenir?",
    "factsLede": "Düğmeye bastığında olanlar.",
    "facts": [
      {
        "title": "Önce karıştırma, sonra dağıtma",
        "text": "Listenin tamamı tarayıcının kriptografik üreteci <code>crypto.getRandomValues()</code> ile karıştırılır, sonra isimler sırayla takımlara dağıtılır. Her takım için herkesin şansı aynıdır."
      },
      {
        "title": "Eşit büyüklükte takımlar",
        "text": "Takımların büyüklüğü arasındaki fark hiçbir zaman bir kişiyi geçmez. Takım başına kişi sayısı seçtiğinde kimse tek başına kalmaz: 13 kişi ikişer ikişer ayrılınca beş ikili ve bir üçlü çıkar."
      },
      {
        "title": "Şans, seviye değil",
        "text": "Araç oyuncuların yaşını da seviyesini de bilmez: kura çeker, güçleri dengelemez. Güçlü oyuncuları takımlara dağıtmanın bir yolu aşağıda."
      },
      {
        "title": "İsimler sende kalır",
        "text": "Liste tarayıcında saklanır ve hiçbir yere gönderilmez. Paylaşım bağlantısı sonucu # işaretinden sonra taşır; tarayıcılar adresin bu kısmını sunucuya göndermez."
      }
    ],
    "usesTitle": "Takımları kurayla belirlemek ne işe yarar?",
    "uses": [
      {
        "title": "Beden eğitimi dersi",
        "text": "On saniyede kurulan takımlar; kaptanların sırayla oyuncu seçtiği ve birinin hep sona kaldığı o an olmadan."
      },
      {
        "title": "Grup çalışmaları",
        "text": "Proje ödevi, deney ya da sunum için ikili, üçlü ya da dörtlü gruplar. Kura, hep aynı arkadaşlarla çalışma alışkanlığını bozar."
      },
      {
        "title": "Halı saha ve turnuvalar",
        "text": "Halı saha maçı, voleybol, eşli okey, konsol turnuvası: isimleri yapıştır, takım sayısını belirle, sonucu ekrana yansıt."
      },
      {
        "title": "Şirket etkinlikleri",
        "text": "Bir atölye, bilgi yarışması ya da kaynaşma etkinliği için eşit masalar; birlikte çalışmaya alışık olmayan kişilerle."
      }
    ],
    "textTitle": "Güçlü oyuncuları dağıtmak: torba usulü",
    "text": [
      "Tamamen şansa bırakılan bir kura, en iyi üç oyuncuyu aynı takıma düşürebilir. Seviye önemliyse büyük turnuvaların kura çekimlerindeki gibi yap: her seviye için bir torba. Önce seri başları çekilir, her takıma bir tane; sonra grubun geri kalanı.",
      "Bu araçla şöyle yapılır: yalnızca en güçlü oyuncuları, takım sayısı kadar, yapıştır ve takımları oluştur; her takıma bir tane düşer. Sonucu not al, sonra kalan oyuncularla ve aynı takım sayısıyla yeniden çek, iki çekilişi birleştir. Her takımın bir güçlü oyuncusu olur, geri kalan her şeyi kura belirler."
    ],
    "faqTitle": "Rastgele takım oluşturma hakkında sorular",
    "faq": [
      {
        "q": "Rastgele takımlar nasıl oluşturulur?",
        "a": "Her satıra bir isim yapıştır, takım sayısını ya da takım başına kişi sayısını seç ve “Takımları oluştur” düğmesine bas. Liste karıştırılır ve isimler tek tek dağıtılır. Ücretsizdir, üyelik gerekmez."
      },
      {
        "q": "Kişi sayısı tam bölünmezse ne olur?",
        "a": "Takımların büyüklüğü en fazla bir kişi farklı olur. Takım başına kişi sayısı seçtiğinde artan kişiler takımlara katılır; yeterince çoklarsa bir takım daha kurarlar: kimse tek başına kalmaz. Takımların üstündeki satır, büyüklükleri çekilişten önce gösterir."
      },
      {
        "q": "Takımlar seviyeye göre dengeleniyor mu?",
        "a": "Hayır. Çekiliş tamamen şansa dayanır; ne seviyeyi ne de yaşı hesaba katar. En iyileri dağıtmak için önce onları kendi aralarında, her takıma bir kişi düşecek şekilde çek; sonra grubun geri kalanını çek."
      },
      {
        "q": "Kaptan da seçilebilir mi?",
        "a": "Evet: “Her takıma bir kaptan seç” seçeneğini aç. Her takıma dağıtılan ilk isim kaptan olarak işaretlenir. Liste dağıtımdan önce karıştırıldığı için herkesin kaptan olma şansı aynıdır."
      },
      {
        "q": "Sonucu nasıl saklarım ya da paylaşırım?",
        "a": "“Kopyala” takımları panoya metin olarak kopyalar; bir mesaja yapıştırmaya hazırdır. “Bağlantıyı kopyala” bu sonucu tarihiyle birlikte yeniden açan bir adres verir. “Yazdır” yalnızca takımları yazdırır."
      },
      {
        "q": "Bağlantı, çekilişin dürüst yapıldığını kanıtlar mı?",
        "a": "Hayır: bağlantı sonucu taşır ama ondan önce kaç çekiliş yapıldığını söylemez. Ortada bir ödül ya da önemli bir karar varsa çekilişi ilgili kişilerin önünde yap."
      },
      {
        "q": "İsimlerim kaydediliyor mu?",
        "a": "Yalnızca tarayıcında; böylece onları bir sonraki ziyaretinde ve diğer kura araçlarında yeniden bulursun. Hiçbir şey sunucuya gönderilmez; “Temizle” listeyi boşaltır."
      }
    ],
    "linksTitle": "Diğer çekiliş araçları",
    "links": [
      {
        "href": "/rastgele-siralama",
        "title": "Rastgele sıralama",
        "desc": "Aynı liste, karıştırılıp numaralandırılmış."
      },
      {
        "href": "/rastgele-sayi-uretici",
        "title": "Rastgele sayı üretici",
        "desc": "İki sınır arasında bir ya da birkaç sayı."
      },
      {
        "href": "/tr",
        "title": "Çark çevir",
        "desc": "Çark: listenden rastgele bir kazanan."
      },
      {
        "href": "/sans-carki",
        "title": "Şans çarkı",
        "desc": "Sınıfın önünde, her seferinde bir isim."
      },
      {
        "href": "/yilbasi-cekilisi",
        "title": "Yılbaşı hediye çekilişi",
        "desc": "Kim kime hediye alacak: herkese özel bir bağlantı."
      },
      {
        "href": "/classroom-picker",
        "title": "Sınıfta öğrenci seçici",
        "desc": "Öğrencileri tek tek çağır, kimse iki kez çıkmasın (İngilizce)."
      }
    ]
  },
  "rastgele-siralama": {
    "lang": "tr",
    "tool": "order",
    "path": "/rastgele-siralama",
    "locale": "tr_TR",
    "title": "Rastgele sıralama: listeyi karıştır, sırayı kurayla belirle",
    "description": "Listeni yapıştır, sırayı kurayla belirle: karıştırılmış ve numaralandırılmış bir liste. Sunumlar, sözlü sınavlar ve turnuvalar için. Ücretsiz, üyeliksiz.",
    "h1": "Rastgele sıralama",
    "sub": "Bir listeyi karıştır, numaralı bir sıra al",
    "homeLabel": "Ana sayfa",
    "crumb": "Rastgele sıralama",
    "stepsTitle": "Bir liste rastgele nasıl sıralanır?",
    "steps": [
      {
        "title": "Listeni yapıştır",
        "text": "Her satıra bir isim: öğrenciler, konuşmacılar, takımlar, konular. Bir Excel, CSV ya da metin dosyası da içe aktarabilirsin."
      },
      {
        "title": "Sırayı belirle",
        "text": "“Rastgele sırala” düğmesine bas. Listenin tamamı karıştırılır ve her isim kendi sırasını alır."
      },
      {
        "title": "Göster, kopyala, yazdır",
        "text": "Sıra akıllı tahtada rahatça okunur. “Kopyala” numaralı listeyi verir, “Bağlantıyı kopyala” bu sonucu yeniden açan bir adres, “Yazdır” ise duvara asılacak bir sayfa."
      }
    ],
    "factsTitle": "Sıra nasıl belirlenir?",
    "factsLede": "Art arda çekilişler değil, tek seferde tam bir karıştırma.",
    "facts": [
      {
        "title": "Fisher-Yates karıştırması",
        "text": "Araç, tarayıcının kriptografik üreteci <code>crypto.getRandomValues()</code> ile Fisher-Yates karıştırmasını uygular. Her olası sıranın çıkma şansı aynıdır: 5 isim için 120 sıra vardır, 10 isim için 3,6 milyondan fazla."
      },
      {
        "title": "Her isim yalnızca bir kez",
        "text": "Bu, iadesiz bir çekiliştir: kimse iki kez çıkmaz, kimse unutulmaz. Bir isim iki satırda yazılıysa iki kişi sayılır; isimler tekrar ettiğinde tekrarları kaldırmayı öneren bir düğme çıkar."
      },
      {
        "title": "Hiçbir sıra avantajlı değil",
        "text": "Listenin başında ya da sonunda olmak hiçbir şeyi değiştirmez: herkesin her sıraya düşme şansı aynıdır, birinci sıra için de son sıra için de."
      },
      {
        "title": "İsimler sende kalır",
        "text": "Liste tarayıcında saklanır ve hiçbir yere gönderilmez. Paylaşım bağlantısı sonucu # işaretinden sonra taşır; tarayıcılar adresin bu kısmını sunucuya göndermez."
      }
    ],
    "usesTitle": "Rastgele sıralama ne zaman işe yarar?",
    "uses": [
      {
        "title": "Sunumlar ve sözlü sınavlar",
        "text": "Sunum sırası sınıfın gözü önünde kurayla belirlenir: kimin önce çıkacağı tartışması kalmaz."
      },
      {
        "title": "Nöbet ve çay sırası",
        "text": "Sınıf nöbeti, bulaşık ya da ofiste çay demleme sırası: kimin hangi gün yapacağı, herkesin gördüğü bir kurayla belirlenir."
      },
      {
        "title": "Oyunlar ve turnuvalar",
        "text": "Kimin önce oynayacağı, kimin servis atacağı, kimin hangi kulvara gireceği; katlanmış kâğıtlara gerek kalmadan."
      },
      {
        "title": "Toplantılar",
        "text": "Toplantıda söz sırası; hep aynı kişi başlamasın diye."
      }
    ],
    "textTitle": "Bütün sıra bir kerede mi, her seferinde bir isim mi?",
    "text": [
      "İki yöntem de aynı ölçüde rastgeledir. Bütün sırayı tek seferde belirlemek, sıranın önceden duyurulması ya da asılması gerektiğinde işe yarar: herkes ne zaman çıkacağını bilir. Her seferinde bir isim çekmek ise, <a class=\"link-ink\" href=\"/sans-carki\">şans çarkı</a> ve “Kazananı çıkar ve çevir” düğmesiyle, merakı canlı tutar: kimse sıradakinin kim olacağını bilmez.",
      "Matematiksel olarak ikisi de aynı iadesiz çekiliştir: iki durumda da her tam sıranın olasılığı aynıdır. Seçimini adalete göre değil, istediğin havaya göre yap."
    ],
    "faqTitle": "Rastgele sıralama hakkında sorular",
    "faq": [
      {
        "q": "Bir liste rastgele nasıl sıralanır?",
        "a": "Her satıra bir isim yapıştır ve “Rastgele sırala” düğmesine bas. Listenin tamamı karıştırılır ve numaralandırılır. Ücretsizdir, üyelik gerekmez ve liste tarayıcında kalır."
      },
      {
        "q": "Sıra gerçekten rastgele mi?",
        "a": "Evet. Karıştırma, tarayıcının kriptografik üreteci crypto.getRandomValues() ile Fisher-Yates yöntemini kullanır: olası bütün sıraların olasılığı tam olarak aynıdır."
      },
      {
        "q": "Birkaç grubun sırası belirlenebilir mi?",
        "a": "Evet, her seferinde bir grup: ilk grubun listesini yapıştır, sırala, sonucu kopyala ya da yazdır, sonra sıradaki gruba geç. Kişileri önce gruplara ayırmak için <a class=\"link-ink\" href=\"/rastgele-takim-olusturma\">rastgele takım oluşturma</a> aracını kullan."
      },
      {
        "q": "Konular rastgele dağıtılabilir mi?",
        "a": "Evet: önce öğrencilerin sırasını, sonra konuların sırasını belirle ve iki listeyi sıra sıra eşleştir. İlk öğrenci ilk konuyu alır, ikinci öğrenci ikinci konuyu; bu böyle devam eder."
      },
      {
        "q": "Sıra akıllı tahtada nasıl gösterilir ya da nasıl yazdırılır?",
        "a": "Sonuç numaralı bir sayfa olarak görünür; liste uzunsa iki sütun hâlinde. “Yazdır” sayfanın geri kalanını değil, yalnızca bu listeyi yazdırır."
      },
      {
        "q": "Sıranın yalnızca bir kez belirlendiği nasıl kanıtlanır?",
        "a": "Sırayı ilgili kişilerin önünde belirle: geçerli tek kanıt budur. Paylaşım bağlantısı sonucu tarihiyle birlikte yeniden açar ama ondan önce kaç kez sıralandığını söylemez."
      }
    ],
    "linksTitle": "Diğer çekiliş araçları",
    "links": [
      {
        "href": "/rastgele-takim-olusturma",
        "title": "Rastgele takım oluşturma",
        "desc": "Aynı liste, eşit büyüklükte takımlara ayrılmış."
      },
      {
        "href": "/sans-carki",
        "title": "Şans çarkı",
        "desc": "Her seferinde bir isim, merak sürsün diye."
      },
      {
        "href": "/tr",
        "title": "Çark çevir",
        "desc": "Çark: listenden rastgele bir kazanan."
      },
      {
        "href": "/rastgele-sayi-uretici",
        "title": "Rastgele sayı üretici",
        "desc": "İki sınır arasında bir ya da birkaç sayı."
      },
      {
        "href": "/yilbasi-cekilisi",
        "title": "Yılbaşı hediye çekilişi",
        "desc": "Kim kime hediye alacak: herkese özel bir bağlantı."
      },
      {
        "href": "/classroom-picker",
        "title": "Sınıfta öğrenci seçici",
        "desc": "Öğrencileri tek tek çağır, kimse iki kez çıkmasın (İngilizce)."
      }
    ]
  },
  "rastgele-sayi-uretici": {
    "lang": "tr",
    "tool": "numbers",
    "path": "/rastgele-sayi-uretici",
    "locale": "tr_TR",
    "title": "Rastgele sayı üretici: iki sınır arasında sayı çek",
    "description": "İki sınır arasında bir ya da birkaç rastgele sayı çek, tekrarlı ya da tekrarsız: tombala, çekiliş numarası, zar. Ücretsiz, üyeliksiz, anında sonuç.",
    "h1": "Rastgele sayı üretici",
    "sub": "İki sınır arasında bir ya da birkaç sayı",
    "homeLabel": "Ana sayfa",
    "crumb": "Rastgele sayı üretici",
    "stepsTitle": "Rastgele sayı nasıl çekilir?",
    "steps": [
      {
        "title": "Aralığı belirle",
        "text": "Çıkabilecek en küçük ve en büyük sayıyı gir; ikisi de dahildir. Örneğin 1–100, zar için 1–6, eşya piyangosu için 1 ile satılan bilet sayısı arası."
      },
      {
        "title": "Kaç sayı çekeceğini seç",
        "text": "Bir çekilişte en fazla 100 sayı. “Tekrarsız” açıkken aynı sayı iki kez çıkmaz."
      },
      {
        "title": "Çek",
        "text": "“Sayıları çek” düğmesine bas; toplar tek tek çıkar. “Küçükten büyüğe sırala” açıksa sayılar sıralı gelir. “Kopyala” listeyi verir, “Bağlantıyı kopyala” bu sonucu yeniden açan bir adres."
      }
    ],
    "factsTitle": "Sayılar nasıl çekilir?",
    "factsLede": "Her sayıya aynı şansı veren şey.",
    "facts": [
      {
        "title": "Kriptografik bir üreteç",
        "text": "Her sayı, tarayıcının kriptografik üreteci <code>crypto.getRandomValues()</code> ile üretilir; tahmin edilebilir bir formülle değil."
      },
      {
        "title": "Hiçbir sayı öne çıkmaz",
        "text": "Araç, bazı sayılara fazladan şans verecek değerleri eler (modulo yanlılığı): aralıktaki her sayının olasılığı tam olarak aynıdır."
      },
      {
        "title": "İadeli ya da iadesiz",
        "text": "“Tekrarsız” iadesiz bir çekiliştir: çıkan sayı bir daha çıkamaz. Bir zarı birkaç kez atmak gibi iadeli bir çekiliş için bu seçeneği kapat."
      },
      {
        "title": "Hiçbir şey gönderilmez",
        "text": "Çekiliş tarayıcında yapılır. Ayarların da bir sonraki ziyaretin için orada saklanır."
      }
    ],
    "usesTitle": "Rastgele sayı ne işe yarar?",
    "uses": [
      {
        "title": "Kermes ve eşya piyangosu",
        "text": "Biletleri numaralandır, aralığı 1 ile satılan son bilet arasında belirle, ödül sayısı kadar sayı çek."
      },
      {
        "title": "Çekiliş kazananı",
        "text": "Katılımları geliş sırasına göre numaralandır, sonra bir sayı çek: çıkan numara kazananı gösterir."
      },
      {
        "title": "Zar ve oyunlar",
        "text": "Tavla için iki zar: aralığı 1–6 yap, “Kaç sayı” alanına 2 yaz ve “Tekrarsız” seçeneğini kapat. Rol yapma oyunları için 20 yüzlü zar da olur."
      },
      {
        "title": "Yılbaşı tombalası",
        "text": "1–90 aralığı, “Tekrarsız” açık ve “Küçükten büyüğe sırala” kapalı: 90 sayıyı tek seferde çek ve çıktıkları sırayla tek tek oku. Torbadan pul çekmenin dijital hâli."
      }
    ],
    "textTitle": "İadeli mi, iadesiz mi: hangisini seçmeli?",
    "text": [
      "İadesiz bir çekilişte her sayı yalnızca bir kez çıkabilir: tombalada torbadan çekilen pul geri konmaz, piyangoda bir bilet tek bir ödül kazanır. İadeli bir çekilişte ise çıkan sayı yeniden çıkabilir: yeniden atılan bir zarda 6 üst üste üç kez gelebilir.",
      "Bu fark olasılıkları değiştirir. 1 ile 49 arasından tekrarsız 6 sayı çekmenin 13.983.816 olası kombinasyonu vardır ve hepsinin olasılığı aynıdır. İadeli çekilişte ise her atış bir öncekinden bağımsızdır: az önce çıkan bir sayının yeniden çıkma şansı, diğer sayılarınkiyle aynıdır."
    ],
    "faqTitle": "Rastgele sayı üretici hakkında sorular",
    "faq": [
      {
        "q": "Rastgele bir sayı nasıl çekilir?",
        "a": "En küçük ve en büyük sayıyı gir, “Kaç sayı” alanını 1 olarak bırak ve “Sayıları çek” düğmesine bas. İki sınır da çekilişe dahildir."
      },
      {
        "q": "Gerçekten rastgele mi?",
        "a": "Evet. Sayılar tarayıcının kriptografik üreteci crypto.getRandomValues() ile üretilir ve araç modulo yanlılığını düzeltir: aralıktaki her sayının olasılığı tam olarak aynıdır."
      },
      {
        "q": "Tekrarsız birkaç sayı çekilebilir mi?",
        "a": "Evet, bir çekilişte en fazla 100 sayı. “Tekrarsız” açıkken bir sayı yalnızca bir kez çıkar; bu yüzden aralıkta en az istediğin kadar sayı bulunmalıdır."
      },
      {
        "q": "Negatif ya da çok büyük sayılar kullanılabilir mi?",
        "a": "Evet: negatifler dahil tam sayılar, en fazla bir milyar değer içeren bir aralıkta. Ondalıklı sayılar desteklenmez."
      },
      {
        "q": "Bir çekilişin kazananı sayıyla nasıl belirlenir?",
        "a": "Katılımcıları herkesin kontrol edebileceği bir sırayla numaralandır (örneğin yorumların sırası), kuralı önceden duyur, sonra 1 ile katılımcı sayısı arasında bir sayı çek. Doğrudan isimler arasından çekmek için <a class=\"link-ink\" href=\"/tr\">çark çevir</a> sayfasını kullan."
      },
      {
        "q": "Bu araç loto numaralarını tahmin edebilir mi?",
        "a": "Hayır. Rastgele sayılar çeker: hiçbir araç gelecekteki bir çekilişi önceden bilemez ve daha önce çıkmış bir sayının bir sonraki çekilişte çıkma olasılığı ne artar ne azalır."
      }
    ],
    "linksTitle": "Diğer çekiliş araçları",
    "links": [
      {
        "href": "/tr",
        "title": "Çark çevir",
        "desc": "Çark: listenden rastgele bir kazanan."
      },
      {
        "href": "/rastgele-takim-olusturma",
        "title": "Rastgele takım oluşturma",
        "desc": "Bir liste, eşit büyüklükte takımlara ayrılmış."
      },
      {
        "href": "/rastgele-siralama",
        "title": "Rastgele sıralama",
        "desc": "Bir liste, karıştırılıp numaralandırılmış."
      },
      {
        "href": "/sans-carki",
        "title": "Şans çarkı",
        "desc": "Listeni yapıştır, çark bir isim seçsin."
      },
      {
        "href": "/yilbasi-cekilisi",
        "title": "Yılbaşı hediye çekilişi",
        "desc": "Kim kime hediye alacak: herkese özel bir bağlantı."
      },
      {
        "href": "/coin-flip",
        "title": "Yazı tura",
        "desc": "Havaya atılan bir para, tam yarı yarıya (İngilizce)."
      }
    ]
  }
  // </draw-lang tr>
  // <draw-lang nl> Dutch
  // A comma first: the page before this block ends without one.
  ,
  "teams-maken": {
    "lang": "nl",
    "tool": "teams",
    "path": "/teams-maken",
    "locale": "nl_NL",
    "title": "Teams maken: verdeel een groep willekeurig in gelijke teams",
    "description": "Plak de namen, kies het aantal teams of het aantal personen per team en deel de groep willekeurig in gelijke teams in. Kopiëren, delen, printen. Gratis.",
    "h1": "Teams maken",
    "sub": "Even grote teams, willekeurig ingedeeld",
    "homeLabel": "Home",
    "crumb": "Teams maken",
    "stepsTitle": "Zo maak je willekeurige teams",
    "steps": [
      {
        "title": "Plak de namen",
        "text": "Eén naam per regel, of importeer een Excel-, CSV- of tekstbestand. De lijst kan maximaal 500 namen bevatten."
      },
      {
        "title": "Kies de verdeling",
        "text": "‘Aantal teams’ of ‘Personen per team’. De regel boven de teams laat al vóór de loting zien hoe groot de teams worden: ‘13 namen · 4 teams (4, 3, 3, 3)’."
      },
      {
        "title": "Maak de teams",
        "text": "Druk op ‘Teams maken’: de namen worden geschud en daarna één voor één uitgedeeld, zoals kaarten. ‘Nieuwe teams maken’ doet de hele loting opnieuw."
      },
      {
        "title": "Bewaar de uitslag",
        "text": "‘Kopiëren’ geeft de teams als tekst, klaar om in de groepsapp te plakken; ‘Link kopiëren’ geeft een adres dat deze uitslag weer opent; ‘Afdrukken’ zet ze op papier."
      }
    ],
    "factsTitle": "Zo worden de teams geloot",
    "factsLede": "Wat er gebeurt als je op de knop drukt.",
    "facts": [
      {
        "title": "Eerst schudden, dan uitdelen",
        "text": "De hele lijst wordt geschud door de cryptografische generator van je browser, <code>crypto.getRandomValues()</code>, en daarna worden de namen om de beurt over de teams verdeeld. Voor elk team heeft iedereen dezelfde kans."
      },
      {
        "title": "Even grote teams",
        "text": "De teams verschillen nooit meer dan één persoon in grootte. Kies je een aantal personen per team, dan blijft niemand alleen over: 13 mensen in tweetallen worden vijf duo’s en één trio."
      },
      {
        "title": "Toeval, geen niveau",
        "text": "De tool weet niets van leeftijd of niveau: hij loot, hij maakt de teams niet even sterk. Verderop lees je hoe je de sterkste spelers verdeelt."
      },
      {
        "title": "Je namen blijven bij jou",
        "text": "De lijst wordt in je browser bewaard en nergens naartoe gestuurd. De deellink zet de uitslag achter het #-teken, en dat deel van een adres sturen browsers niet naar de server."
      }
    ],
    "usesTitle": "Waarvoor je willekeurige teams gebruikt",
    "uses": [
      {
        "title": "Gymles en sportclub",
        "text": "Teams in tien seconden, zonder dat moment waarop de aanvoerders om de beurt kiezen en iemand als laatste overblijft."
      },
      {
        "title": "Groepswerk",
        "text": "Tweetallen, drietallen of groepjes van vier voor een werkstuk, een presentatie of een practicum. De loting doorbreekt de vaste groepjes in de klas."
      },
      {
        "title": "Toernooien en spelavonden",
        "text": "Zaalvoetbal, padel, klaverjassen, een pubquiz: plak de namen, kies het aantal teams en zet de uitslag op het scherm."
      },
      {
        "title": "Teamuitjes en heidagen",
        "text": "Even grote tafels voor een workshop of een ijsbreker, met mensen die normaal niet samenwerken."
      }
    ],
    "textTitle": "De sterkste spelers verdelen: loten uit potten",
    "text": [
      "Een loting die puur op toeval draait, kan je drie beste spelers in hetzelfde team zetten. Telt het niveau mee, doe dan wat ze bij de loting van grote toernooien doen: één pot per niveau. Eerst worden de geplaatste spelers geloot, één per team, daarna de rest van de groep.",
      "Met deze tool gaat dat zo: plak alleen de sterkste spelers, evenveel als er teams zijn, en maak de teams; elk team krijgt er één. Noteer de uitslag, loot daarna de overige spelers met hetzelfde aantal teams en voeg de twee lotingen samen. Elk team heeft zijn sterke speler, en de rest is aan het toeval overgelaten."
    ],
    "faqTitle": "Vragen over teams maken",
    "faq": [
      {
        "q": "Hoe maak ik willekeurige teams?",
        "a": "Plak één naam per regel, kies een aantal teams of een aantal personen per team en druk op ‘Teams maken’. De lijst wordt geschud en de namen worden één voor één uitgedeeld. Gratis en zonder account."
      },
      {
        "q": "Wat als het aantal niet precies uitkomt?",
        "a": "De teams verschillen hooguit één persoon in grootte. Kies je een aantal personen per team, dan sluiten de overgebleven mensen aan bij de teams, of vormen ze een extra team als het er genoeg zijn: niemand blijft alleen over. De regel boven de teams toont de groottes al vóór de loting."
      },
      {
        "q": "Zijn de teams even sterk?",
        "a": "Nee. De loting is puur toeval en houdt geen rekening met niveau of leeftijd. Wil je de sterkste spelers verdelen, loot die dan eerst apart, één per team, en loot daarna de rest van de groep."
      },
      {
        "q": "Kan de tool aanvoerders aanwijzen?",
        "a": "Ja: zet ‘Per team een aanvoerder aanwijzen’ aan. De eerste naam die aan elk team wordt uitgedeeld, wordt als aanvoerder gemarkeerd. Omdat de lijst vóór het uitdelen wordt geschud, heeft iedereen evenveel kans om aanvoerder te worden."
      },
      {
        "q": "Hoe bewaar of deel ik de uitslag?",
        "a": "‘Kopiëren’ zet de teams als tekst op het klembord, klaar om in een bericht te plakken. ‘Link kopiëren’ geeft een adres dat deze uitslag met datum en tijd weer opent. ‘Afdrukken’ drukt alleen de teams af."
      },
      {
        "q": "Bewijst de link dat de loting eerlijk was?",
        "a": "Nee: de link bevat de uitslag, maar zegt niet hoeveel lotingen eraan voorafgingen. Staat er iets op het spel, loot dan waar de betrokkenen bij zijn."
      },
      {
        "q": "Worden mijn namen bewaard?",
        "a": "Alleen in je browser, zodat je ze bij je volgende bezoek terugvindt, ook in de andere tools om te loten. Er wordt niets naar een server gestuurd; ‘Wissen’ maakt de lijst leeg."
      }
    ],
    "linksTitle": "Meer manieren om te loten",
    "links": [
      {
        "href": "/willekeurige-volgorde",
        "title": "Willekeurige volgorde",
        "desc": "Dezelfde lijst, gehusseld en genummerd."
      },
      {
        "href": "/random-nummer-generator",
        "title": "Random nummer generator",
        "desc": "Eén of meer getallen tussen twee grenzen."
      },
      {
        "href": "/nl",
        "title": "Draai aan het rad",
        "desc": "Het rad: één winnaar, willekeurig gekozen uit je lijst."
      },
      {
        "href": "/rad-van-fortuin",
        "title": "Rad van fortuin",
        "desc": "Eén naam tegelijk, voor de hele klas."
      },
      {
        "href": "/lootjes-trekken",
        "title": "Lootjes trekken",
        "desc": "Wie koopt voor wie: één privélink per persoon."
      },
      {
        "href": "/classroom-picker",
        "title": "Leerling kiezen in de klas",
        "desc": "Roep leerlingen één voor één op, niemand twee keer (Engels)."
      }
    ]
  },
  "willekeurige-volgorde": {
    "lang": "nl",
    "tool": "order",
    "path": "/willekeurige-volgorde",
    "locale": "nl_NL",
    "title": "Willekeurige volgorde: hussel een lijst met namen",
    "description": "Plak een lijst en loot een willekeurige volgorde: namen gehusseld en genummerd, voor spreekbeurten, presentaties en toernooien. Kopiëren, delen, printen.",
    "h1": "Willekeurige volgorde",
    "sub": "Hussel een lijst, krijg een genummerde volgorde",
    "homeLabel": "Home",
    "crumb": "Willekeurige volgorde",
    "stepsTitle": "Zo loot je een willekeurige volgorde",
    "steps": [
      {
        "title": "Plak je lijst",
        "text": "Eén naam per regel: leerlingen, sprekers, teams, onderwerpen. Je kunt ook een Excel-, CSV- of tekstbestand importeren."
      },
      {
        "title": "Loot de volgorde",
        "text": "Druk op ‘Volgorde loten’. De hele lijst wordt gehusseld en elke naam krijgt zijn plek."
      },
      {
        "title": "Laat zien, kopieer, druk af",
        "text": "De volgorde is goed te lezen op het digibord. ‘Kopiëren’ geeft de genummerde lijst, ‘Link kopiëren’ een adres dat deze uitslag weer opent, ‘Afdrukken’ een vel om op te hangen."
      }
    ],
    "factsTitle": "Zo wordt de volgorde geloot",
    "factsLede": "Eén volledige schudbeurt, geen reeks losse trekkingen.",
    "facts": [
      {
        "title": "Geschud volgens Fisher-Yates",
        "text": "De tool schudt de lijst met het Fisher-Yates-algoritme en de cryptografische generator van de browser, <code>crypto.getRandomValues()</code>. Elke mogelijke volgorde is even waarschijnlijk: 120 volgordes bij 5 namen, ruim 3,6 miljoen bij 10."
      },
      {
        "title": "Elke naam precies één keer",
        "text": "Het is een trekking zonder terugleggen: niemand komt twee keer aan de beurt, niemand wordt vergeten. Twee gelijke regels tellen als twee personen; staat een naam er dubbel in, dan verschijnt er een knop om de dubbele namen te verwijderen."
      },
      {
        "title": "Geen enkele plek bevoordeeld",
        "text": "Bovenaan of onderaan je lijst staan maakt niets uit: iedereen heeft dezelfde kans op elke plek, de eerste net zo goed als de laatste."
      },
      {
        "title": "Je namen blijven bij jou",
        "text": "De lijst wordt in je browser bewaard en nergens naartoe gestuurd. De deellink zet de uitslag achter het #-teken, en dat deel van een adres sturen browsers niet naar de server."
      }
    ],
    "usesTitle": "Wanneer je een willekeurige volgorde loot",
    "uses": [
      {
        "title": "Spreekbeurten en presentaties",
        "text": "De volgorde, geloot waar de hele klas bij is: geen discussie meer over wie als eerste moet."
      },
      {
        "title": "Corvee en taakjes",
        "text": "Wie wanneer de vaatwasser uitruimt, koffie haalt of klassendienst heeft: een rooster dat iedereen heeft zien loten."
      },
      {
        "title": "Spellen en toernooien",
        "text": "Wie mag beginnen, wie serveert eerst, wie krijgt welke baan: zonder opgevouwen briefjes."
      },
      {
        "title": "Vergaderingen",
        "text": "De volgorde van een rondje langs de velden, zodat niet altijd dezelfde persoon begint."
      }
    ],
    "textTitle": "De hele volgorde in één keer, of één naam tegelijk?",
    "text": [
      "Twee manieren van loten, allebei even willekeurig. De hele volgorde in één keer loten past als je hem vooraf moet aankondigen of ophangen: iedereen weet wanneer hij aan de beurt is. Eén naam tegelijk trekken, met het <a class=\"link-ink\" href=\"/rad-van-fortuin\">rad van fortuin</a> en de knop ‘Winnaar verwijderen en draaien’, houdt de spanning erin: niemand weet wie de volgende is.",
      "Wiskundig is het dezelfde trekking zonder terugleggen: in beide gevallen is elke volledige volgorde even waarschijnlijk. Kies dus op de sfeer die je wilt, niet op eerlijkheid."
    ],
    "faqTitle": "Vragen over een willekeurige volgorde",
    "faq": [
      {
        "q": "Hoe zet ik een lijst in willekeurige volgorde?",
        "a": "Plak één naam per regel en druk op ‘Volgorde loten’. De hele lijst wordt gehusseld en genummerd. Gratis, zonder account, en de lijst blijft in je browser."
      },
      {
        "q": "Is de volgorde echt willekeurig?",
        "a": "Ja. Het husselen gebeurt met crypto.getRandomValues(), de cryptografische generator van de browser, volgens de methode van Fisher-Yates: elke mogelijke volgorde heeft precies dezelfde kans."
      },
      {
        "q": "Kan ik de volgorde van meerdere groepen loten?",
        "a": "Ja, één groep tegelijk: plak de lijst van de eerste groep, loot, kopieer of druk de uitslag af en ga door met de volgende. Wil je mensen eerst in groepen verdelen, <a class=\"link-ink\" href=\"/teams-maken\">maak dan willekeurige teams</a>."
      },
      {
        "q": "Kan ik onderwerpen willekeurig verdelen?",
        "a": "Ja: loot eerst de volgorde van de leerlingen, dan die van de onderwerpen, en leg de twee lijsten plek voor plek naast elkaar. De eerste leerling krijgt het eerste onderwerp, enzovoort."
      },
      {
        "q": "Hoe laat ik de volgorde op het digibord zien, of druk ik hem af?",
        "a": "De uitslag verschijnt als een genummerd vel, in twee kolommen als de lijst lang is. ‘Afdrukken’ drukt alleen dat vel af, zonder de rest van de pagina."
      },
      {
        "q": "Hoe laat ik zien dat er maar één keer is geloot?",
        "a": "Loot waar de betrokkenen bij zijn: dat is het enige echte bewijs. De deellink opent de uitslag opnieuw met datum en tijd, maar zegt niet hoeveel lotingen eraan voorafgingen."
      }
    ],
    "linksTitle": "Meer manieren om te loten",
    "links": [
      {
        "href": "/teams-maken",
        "title": "Teams maken",
        "desc": "Dezelfde lijst, verdeeld in even grote teams."
      },
      {
        "href": "/rad-van-fortuin",
        "title": "Rad van fortuin",
        "desc": "Eén naam tegelijk, voor de spanning."
      },
      {
        "href": "/nl",
        "title": "Draai aan het rad",
        "desc": "Het rad: één winnaar, willekeurig gekozen uit je lijst."
      },
      {
        "href": "/random-nummer-generator",
        "title": "Random nummer generator",
        "desc": "Eén of meer getallen tussen twee grenzen."
      },
      {
        "href": "/lootjes-trekken",
        "title": "Lootjes trekken",
        "desc": "Wie koopt voor wie: één privélink per persoon."
      },
      {
        "href": "/classroom-picker",
        "title": "Leerling kiezen in de klas",
        "desc": "Roep leerlingen één voor één op, niemand twee keer (Engels)."
      }
    ]
  },
  "random-nummer-generator": {
    "lang": "nl",
    "tool": "numbers",
    "path": "/random-nummer-generator",
    "locale": "nl_NL",
    "title": "Random nummer generator: trek een willekeurig getal",
    "description": "Trek één of meer willekeurige getallen tussen twee grenzen, met of zonder herhaling: voor een verloting, een winnend nummer of dobbelstenen. Gratis.",
    "h1": "Random nummer generator",
    "sub": "Eén of meer getallen tussen twee grenzen",
    "homeLabel": "Home",
    "crumb": "Random nummer generator",
    "stepsTitle": "Zo trek je willekeurige getallen",
    "steps": [
      {
        "title": "Kies het bereik",
        "text": "Het laagste en het hoogste getal dat kan vallen, allebei inbegrepen: 1 t/m 100, 1 t/m 6 voor een dobbelsteen, 1 t/m het aantal verkochte loten bij een verloting."
      },
      {
        "title": "Kies hoeveel getallen",
        "text": "Van 1 tot en met 100 getallen per trekking. ‘Zonder herhaling’ zorgt ervoor dat hetzelfde getal niet twee keer valt."
      },
      {
        "title": "Trek",
        "text": "Druk op ‘Getallen trekken’: de ballen rollen er één voor één uit. Staat ‘Van laag naar hoog sorteren’ aan, dan komen ze op volgorde; ‘Kopiëren’ geeft de lijst, ‘Link kopiëren’ een adres dat deze uitslag weer opent."
      }
    ],
    "factsTitle": "Zo worden de getallen getrokken",
    "factsLede": "Waarom elk getal dezelfde kans heeft.",
    "facts": [
      {
        "title": "Een cryptografische generator",
        "text": "Elk getal komt uit <code>crypto.getRandomValues()</code>, de cryptografische generator van de browser, en niet uit een voorspelbare formule."
      },
      {
        "title": "Geen enkel getal voorgetrokken",
        "text": "De tool gooit de waarden weg die de trekking scheef zouden trekken (de zogeheten modulo-bias): elk getal in het bereik heeft precies dezelfde kans."
      },
      {
        "title": "Met of zonder terugleggen",
        "text": "‘Zonder herhaling’ is een trekking zonder terugleggen: een getal dat gevallen is, kan niet nog eens vallen. Zet die optie uit voor een trekking met terugleggen, zoals een dobbelsteen die je een paar keer gooit."
      },
      {
        "title": "Er wordt niets verstuurd",
        "text": "De trekking gebeurt in je browser. Je instellingen worden daar bewaard voor je volgende bezoek."
      }
    ],
    "usesTitle": "Waarvoor je willekeurige getallen trekt",
    "uses": [
      {
        "title": "Verloting bij club of school",
        "text": "Nummer de loten, stel het bereik in van 1 tot en met het laatste verkochte lot en trek evenveel getallen als er prijzen zijn."
      },
      {
        "title": "Winnaar van een winactie",
        "text": "Nummer de inzendingen in de volgorde waarin ze binnenkwamen en trek één getal: dat nummer wijst de winnaar aan."
      },
      {
        "title": "Dobbelstenen en spellen",
        "text": "Vijf dobbelstenen voor Yahtzee, een twintigzijdige voor een rollenspel: stel het bereik in en zet ‘Zonder herhaling’ uit om meerdere dobbelstenen tegelijk te gooien."
      },
      {
        "title": "Bingo thuis",
        "text": "Van 1 t/m 75 of 1 t/m 90, afhankelijk van je bingokaarten: vraag evenveel getallen als er ballen zijn, met ‘Zonder herhaling’ aan en ‘Van laag naar hoog sorteren’ uit, en roep ze één voor één af in de volgorde waarin ze vielen."
      }
    ],
    "textTitle": "Met of zonder terugleggen: welke kies je?",
    "text": [
      "Bij een trekking zonder terugleggen kan elk getal maar één keer vallen: denk aan een verloting, waar één lot één prijs wint. Bij een trekking met terugleggen gaat het getrokken getal terug in de pot, zoals bij een dobbelsteen: drie keer achter elkaar een 6 gooien kan gewoon.",
      "Dat verschil verandert de kansen. Trek je 6 getallen zonder herhaling uit 1 t/m 49, dan zijn er 13.983.816 mogelijke combinaties, allemaal even waarschijnlijk. Met terugleggen staat elke trekking los van de vorige: een getal dat net gevallen is, heeft net zoveel kans om opnieuw te vallen als elk ander getal."
    ],
    "faqTitle": "Vragen over de random nummer generator",
    "faq": [
      {
        "q": "Hoe trek ik een willekeurig getal?",
        "a": "Vul het laagste en het hoogste getal in, laat ‘Aantal’ op 1 staan en druk op ‘Getallen trekken’. Beide grenzen doen mee in de trekking."
      },
      {
        "q": "Is het echt willekeurig?",
        "a": "Ja. De getallen komen uit crypto.getRandomValues(), de cryptografische generator van de browser, en de tool corrigeert de modulo-bias: elk getal in het bereik heeft precies dezelfde kans."
      },
      {
        "q": "Kan ik meerdere getallen zonder herhaling trekken?",
        "a": "Ja, tot 100 per trekking. Met ‘Zonder herhaling’ valt elk getal maar één keer, dus het bereik moet minstens zoveel getallen bevatten als je vraagt."
      },
      {
        "q": "Kan ik negatieve of heel grote getallen gebruiken?",
        "a": "Ja: hele getallen, ook negatieve, in een bereik van hooguit een miljard waarden. Kommagetallen worden niet ondersteund."
      },
      {
        "q": "Hoe wijs ik met een getal de winnaar van een winactie aan?",
        "a": "Nummer de deelnemers in een volgorde die iedereen kan controleren, bijvoorbeeld die van de reacties, maak de regel vooraf bekend en trek een getal tussen 1 en het aantal deelnemers. Wil je direct uit namen loten, gebruik dan het <a class=\"link-ink\" href=\"/rad-van-fortuin\">rad van fortuin</a>."
      },
      {
        "q": "Kan deze tool lottogetallen voorspellen?",
        "a": "Nee. Hij trekt willekeurige getallen: geen enkele tool kan een toekomstige trekking voorzien, en een getal dat al gevallen is, heeft bij de volgende trekking niet meer en niet minder kans."
      }
    ],
    "linksTitle": "Meer manieren om te loten",
    "links": [
      {
        "href": "/nl",
        "title": "Draai aan het rad",
        "desc": "Het rad: één winnaar, willekeurig gekozen uit je lijst."
      },
      {
        "href": "/teams-maken",
        "title": "Teams maken",
        "desc": "Een lijst, verdeeld in even grote teams."
      },
      {
        "href": "/willekeurige-volgorde",
        "title": "Willekeurige volgorde",
        "desc": "Een lijst, gehusseld en genummerd."
      },
      {
        "href": "/rad-van-fortuin",
        "title": "Rad van fortuin",
        "desc": "Vul de namen in en draai."
      },
      {
        "href": "/lootjes-trekken",
        "title": "Lootjes trekken",
        "desc": "Wie koopt voor wie: één privélink per persoon."
      },
      {
        "href": "/coin-flip",
        "title": "Kop of munt",
        "desc": "Een munt die opgegooid wordt, precies 50/50 (Engels)."
      }
    ]
  }
  // </draw-lang nl>
  // <draw-lang ja> Japanese
  ,"chiimu-wake": {
    "lang": "ja",
    "tool": "teams",
    "path": "/chiimu-wake",
    "locale": "ja_JP",
    "title": "チーム分けツール｜人数をそろえてランダムにグループ分け",
    "description": "名前を貼り付けて、チーム数か1チームの人数を選ぶだけ。人数の差が最大1人のチームをランダムに作ります。体育や班分け、ゲーム大会に。結果はコピー・共有・印刷できます。無料・登録不要。",
    "h1": "チーム分け",
    "sub": "人数をそろえて、ランダムにチームを作る",
    "homeLabel": "ホーム",
    "crumb": "チーム分け",
    "stepsTitle": "ランダムにチーム分けする方法",
    "steps": [
      {
        "title": "名前を貼り付ける",
        "text": "1行に1人ずつ名前を入力します。「読み込み」を押せば、Excel、CSV、テキストファイルからも取り込めます。リストには500人まで入ります。"
      },
      {
        "title": "分け方を選ぶ",
        "text": "「チーム数」か「1チームの人数」を選びます。チームの上の行には、抽選の前から各チームの人数が出ます。たとえば13人で4チームなら「13人を4チームに分けます（4人・3人・3人・3人）」と表示されます。"
      },
      {
        "title": "チームを分ける",
        "text": "「チームを分ける」を押すと、名前がシャッフルされ、トランプを配るように1人ずつ各チームに配られます。「チームを分け直す」を押せば、最初から抽選し直します。"
      },
      {
        "title": "結果を残す",
        "text": "「コピー」でチームをテキストにして LINE のグループに貼り付けたり、「リンクをコピー」でこの結果を開けるURLを送ったり、「印刷」で紙に出したりできます。"
      }
    ],
    "factsTitle": "チームの決まり方",
    "factsLede": "ボタンを押したときに、ツールがしていること。",
    "facts": [
      {
        "title": "シャッフルしてから配る",
        "text": "リスト全体を、ブラウザの暗号学的乱数生成器（<code>crypto.getRandomValues()</code>）でシャッフルしてから、名前を順番に各チームへ配ります。誰がどのチームに入る確率も同じです。"
      },
      {
        "title": "人数の差は最大1人",
        "text": "チームの人数の差が1人を超えることはありません。「1チームの人数」で分けたときも、1人だけ余ることはありません。13人を2人ずつに分けると、2人組が5つと3人組が1つになります。"
      },
      {
        "title": "実力ではなく、運で決まる",
        "text": "ツールは年齢も実力も知りません。ランダムに分けるだけで、戦力のバランスは考えません。上手な人をばらけさせる方法は、このページの下で紹介しています。"
      },
      {
        "title": "名前は手元に残る",
        "text": "リストはこのブラウザに保存され、外部には送信されません。共有リンクでは結果が # の後ろに入っていて、URLのこの部分はブラウザがサーバーに送らない決まりになっています。"
      }
    ],
    "usesTitle": "チーム分けが役立つ場面",
    "uses": [
      {
        "title": "体育や部活",
        "text": "グーパーで何度もやり直さなくても、10秒でチームが決まります。代表が1人ずつ選んでいくやり方と違って、最後まで名前を呼ばれない人も出ません。"
      },
      {
        "title": "班分けとグループワーク",
        "text": "調べ学習や実験の班、2〜4人のグループワークに。いつも同じ顔ぶれで固まるのを防げます。"
      },
      {
        "title": "イベントやゲーム大会",
        "text": "フットサル、ボウリング、ボードゲーム、eスポーツ。名前を貼り付けてチーム数を決め、結果をスクリーンに映すだけです。"
      },
      {
        "title": "研修やワークショップ",
        "text": "新人研修や社内ワークショップのテーブル分けに。部署に関係なく混ざった、同じ人数のグループができます。"
      }
    ],
    "textTitle": "上手な人をばらけさせる：ワールドカップ式のポット分け",
    "text": [
      "完全なランダムだと、上手な3人が同じチームに集まることもあります。実力が大事なら、ワールドカップの組み合わせ抽選と同じように、レベルごとにポットを分けましょう。まずシード（いちばん上手な人たち）を1チームに1人ずつ割り振り、そのあとで残りの人を抽選します。",
      "このツールなら、上手な人をチーム数と同じ人数だけ貼り付けて「チームを分ける」を押します。各チームに1人ずつ入ります。結果を「コピー」で控えたら、残りの人を同じチーム数でもう一度分け、2つの結果を合わせます。どのチームにも上手な人が1人いて、あとはすべて運で決まります。"
    ],
    "faqTitle": "チーム分けのよくある質問",
    "faq": [
      {
        "q": "ランダムにチーム分けするには？",
        "a": "1行に1人ずつ名前を入力し、「チーム数」か「1チームの人数」を決めて「チームを分ける」を押します。リストがシャッフルされ、名前が1人ずつ配られます。無料で、登録も要りません。"
      },
      {
        "q": "人数が割り切れないときはどうなりますか？",
        "a": "チームの人数の差は最大1人です。「1チームの人数」で分けると、余った人はどこかのチームに加わるか、十分な人数がいればもう1チームを作ります。1人だけ取り残されることはありません。チームの上の行で、抽選の前に人数を確認できます。"
      },
      {
        "q": "実力が均等になるように分けられますか？",
        "a": "いいえ。抽選は完全にランダムで、実力も年齢も考えません。上手な人をばらけさせたいときは、先にその人たちだけを1チームに1人ずつ分け、そのあとで残りの人を分けてください。"
      },
      {
        "q": "リーダーも決められますか？",
        "a": "はい。「各チームのリーダーを決める」をオンにすると、各チームに最初に配られた名前に「リーダー」と表示されます。配る前にリストをシャッフルするので、誰がリーダーになる確率も同じです。"
      },
      {
        "q": "結果を保存したり共有したりするには？",
        "a": "「コピー」でチームがテキストとしてクリップボードに入り、LINE やメールにそのまま貼り付けられます。「リンクをコピー」では、この結果を抽選日時つきで開けるURLがコピーされます。「印刷」ではチームだけが印刷されます。"
      },
      {
        "q": "リンクがあれば、公平な抽選だった証明になりますか？",
        "a": "いいえ。リンクに入っているのは結果だけで、その前に何回抽選したかはわかりません。景品や役割がかかった抽選は、参加者の目の前で行ってください。"
      },
      {
        "q": "入力した名前は保存されますか？",
        "a": "このブラウザの中にだけ保存されます。次に開いたときも、順番決めのページでも、同じリストが出てきます。サーバーには何も送られません。「すべて消去」でリストを空にできます。"
      }
    ],
    "linksTitle": "ほかの抽選ツール",
    "links": [
      {
        "href": "/junban-kime",
        "title": "順番決め",
        "desc": "同じリストをシャッフルして、番号順に並べます。"
      },
      {
        "href": "/ransu-seisei",
        "title": "乱数生成",
        "desc": "範囲を決めて、数字を1つまたは複数引きます。"
      },
      {
        "href": "/ja",
        "title": "抽選ルーレット",
        "desc": "ルーレットを回して、リストから1人を選びます。"
      },
      {
        "href": "/classroom-picker",
        "title": "授業用の指名ルーレット",
        "desc": "生徒を1人ずつ、同じ人が二度当たらないように指名します（英語）。"
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "公式抽選（証明書つき）",
        "desc": "回す前にハッシュを表示し、誰でも確かめられる証明書を作ります（英語）。"
      }
    ]
  },
  "junban-kime": {
    "lang": "ja",
    "tool": "order",
    "path": "/junban-kime",
    "locale": "ja_JP",
    "title": "順番決めツール｜名前をシャッフルして発表順をランダムに決定",
    "description": "名前のリストを貼り付けて、順番をランダムに決めます。発表順や面接の順番、ゲームの手番に。番号つきのリストをコピー・共有・印刷できます。無料・登録不要で、名前はどこにも送信されません。",
    "h1": "順番決め",
    "sub": "リストをシャッフルして、番号順に並べる",
    "homeLabel": "ホーム",
    "crumb": "順番決め",
    "stepsTitle": "ランダムに順番を決める方法",
    "steps": [
      {
        "title": "リストを貼り付ける",
        "text": "1行に1つずつ入力します。生徒、発表者、チーム、テーマなど、何でもかまいません。「読み込み」を押せば、Excel、CSV、テキストファイルからも取り込めます。"
      },
      {
        "title": "順番を決める",
        "text": "「順番を決める」を押すと、リスト全体がシャッフルされ、すべての名前に順位がつきます。"
      },
      {
        "title": "映す、コピーする、印刷する",
        "text": "結果はプロジェクターに映しても読みやすい表示です。「コピー」で番号つきのリストを、「リンクをコピー」でこの結果を開けるURLをコピーでき、「印刷」で掲示用の紙を作れます。"
      }
    ],
    "factsTitle": "順番の決まり方",
    "factsLede": "1つずつ引くのではなく、まとめて1回シャッフルします。",
    "facts": [
      {
        "title": "フィッシャー–イェーツのシャッフル",
        "text": "ブラウザの暗号学的乱数生成器（<code>crypto.getRandomValues()</code>）を使い、フィッシャー–イェーツ法でシャッフルします。ありうる順番はすべて同じ確率で出ます。5人なら120通り、10人なら3,628,800通りです。"
      },
      {
        "title": "全員がちょうど1回ずつ",
        "text": "引いたものを戻さない非復元抽出なので、2回出る人も、抜ける人もいません。同じ名前が2行あれば2人として数えます。名前が重複しているときは、重複を削除するボタンが出ます。"
      },
      {
        "title": "どの位置も有利にならない",
        "text": "リストの上にいても下にいても関係ありません。1番目から最後まで、どの順位になる確率も全員同じです。"
      },
      {
        "title": "名前は手元に残る",
        "text": "リストはこのブラウザに保存され、外部には送信されません。共有リンクでは結果が # の後ろに入っていて、URLのこの部分はブラウザがサーバーに送らない決まりになっています。"
      }
    ],
    "usesTitle": "順番決めが役立つ場面",
    "uses": [
      {
        "title": "発表やスピーチの順番",
        "text": "クラスのみんなの前でランダムに決めれば、誰が1番目かでもめることはありません。"
      },
      {
        "title": "席替え",
        "text": "名前をシャッフルしたら、座席番号の順に座るだけ。くじを作って配る手間がかかりません。"
      },
      {
        "title": "ゲームやカラオケの順番",
        "text": "ボードゲームの手番も、カラオケで歌う順番も。あみだくじを書かなくても、すぐに決まります。"
      },
      {
        "title": "会議や当番",
        "text": "会議の発言順や掃除当番の順番に。いつも同じ人から始まることがなくなります。"
      }
    ],
    "textTitle": "まとめて決める？1人ずつ引く？",
    "text": [
      "どちらの決め方でも、ランダムさは変わりません。順番を前もって発表したり貼り出したりするなら、まとめて決めるのが便利です。全員が自分の番を把握できます。1人ずつ引くなら、<a class=\"link-ink\" href=\"/ja\">抽選ルーレット</a>の「当選者を外してもう一度」を使いましょう。次に誰が呼ばれるかわからないドキドキが続きます。",
      "数学的には、どちらも同じ非復元抽出で、できあがる順番の確率はすべて同じです。公平さではなく、その場の雰囲気で選んでください。"
    ],
    "faqTitle": "順番決めのよくある質問",
    "faq": [
      {
        "q": "ランダムに順番を決めるには？",
        "a": "1行に1つずつ名前を入力して「順番を決める」を押します。リスト全体がシャッフルされ、番号がつきます。無料・登録不要で、リストはこのブラウザに残ります。"
      },
      {
        "q": "本当にランダムですか？",
        "a": "はい。ブラウザの暗号学的乱数生成器（crypto.getRandomValues()）と、フィッシャー–イェーツ法でシャッフルしています。ありうる順番はすべて、まったく同じ確率で出ます。"
      },
      {
        "q": "いくつかのグループの順番を決められますか？",
        "a": "はい、1グループずつ決めます。最初のグループのリストを貼り付けて順番を決め、結果をコピーか印刷してから、次のグループに移ってください。先にメンバーをグループに分けるなら、<a class=\"link-ink\" href=\"/chiimu-wake\">チーム分け</a>を使います。"
      },
      {
        "q": "テーマをランダムに割り当てられますか？",
        "a": "はい。生徒の順番を決めてから、テーマの順番を決め、2つのリストを同じ番号どうしで組み合わせます。1番の生徒が1番のテーマを担当する、という具合です。"
      },
      {
        "q": "順番をプロジェクターに映したり、印刷したりできますか？",
        "a": "結果は番号つきの一覧で表示され、リストが長いときは2列になります。「印刷」を押すと、ページのほかの部分は印刷されず、この一覧だけが印刷されます。"
      },
      {
        "q": "1回しか抽選していないことを示すには？",
        "a": "当事者の前で順番を決めるのが、いちばん確かな方法です。共有リンクで結果を抽選日時つきで開けますが、その前に何回抽選したかはわかりません。"
      }
    ],
    "linksTitle": "ほかの抽選ツール",
    "links": [
      {
        "href": "/chiimu-wake",
        "title": "チーム分け",
        "desc": "同じリストを、同じ人数のチームに分けます。"
      },
      {
        "href": "/ja",
        "title": "抽選ルーレット",
        "desc": "1人ずつ引いて、ドキドキを楽しみたいときに。"
      },
      {
        "href": "/ransu-seisei",
        "title": "乱数生成",
        "desc": "範囲を決めて、数字を1つまたは複数引きます。"
      },
      {
        "href": "/classroom-picker",
        "title": "授業用の指名ルーレット",
        "desc": "生徒を1人ずつ、同じ人が二度当たらないように指名します（英語）。"
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "公式抽選（証明書つき）",
        "desc": "回す前にハッシュを表示し、誰でも確かめられる証明書を作ります（英語）。"
      }
    ]
  },
  "ransu-seisei": {
    "lang": "ja",
    "tool": "numbers",
    "path": "/ransu-seisei",
    "locale": "ja_JP",
    "title": "乱数生成ツール｜範囲を指定してランダムな数字を抽選",
    "description": "最小値と最大値を決めて、ランダムな整数を1つまたは複数引きます。重複なしも選べます。ビンゴ大会、抽選会の当選番号、サイコロに。暗号学的な乱数を使う無料ツールで、登録も要りません。",
    "h1": "乱数生成",
    "sub": "範囲を決めて、数字を1つでも複数でも",
    "homeLabel": "ホーム",
    "crumb": "乱数生成",
    "stepsTitle": "ランダムな数字を引く方法",
    "steps": [
      {
        "title": "範囲を決める",
        "text": "「最小値」と「最大値」を入力します。どちらの数字も抽選に含まれます。たとえば1〜100、サイコロなら1〜6、抽選会なら1から配った番号札の最後の番号までです。"
      },
      {
        "title": "個数を選ぶ",
        "text": "1回に1〜100個まで引けます。「重複なし」をオンにすると、同じ数字は二度出ません。"
      },
      {
        "title": "抽選する",
        "text": "「数字を抽選する」を押すと、ボールが1つずつ出てきます。並べ替えたいときは「小さい順に並べる」をオンにします。「コピー」で数字を、「リンクをコピー」でこの結果を開けるURLをコピーできます。"
      }
    ],
    "factsTitle": "数字の決まり方",
    "factsLede": "どの数字にも同じチャンスがある理由。",
    "facts": [
      {
        "title": "暗号学的な乱数",
        "text": "数字はすべて、ブラウザの暗号学的乱数生成器（<code>crypto.getRandomValues()</code>）から作られます。予測できる計算式は使っていません。"
      },
      {
        "title": "どの数字も有利にならない",
        "text": "抽選にかたよりが出る原因になる値は捨てて、引き直します（いわゆるモジュロバイアス対策）。範囲内のどの数字も、まったく同じ確率で出ます。"
      },
      {
        "title": "復元抽出と非復元抽出",
        "text": "「重複なし」は非復元抽出で、一度出た数字はもう出ません。オフにすると復元抽出になり、サイコロを何回も振るのと同じです。"
      },
      {
        "title": "何も送信されない",
        "text": "抽選はブラウザの中で行われます。設定はこのブラウザに保存され、次に開いたときもそのままです。"
      }
    ],
    "usesTitle": "乱数生成が役立つ場面",
    "uses": [
      {
        "title": "ビンゴ大会",
        "text": "忘年会や新年会のビンゴに。1〜75で「重複なし」をオンにして75個引けば、出た順番がそのまま読み上げる順番になります（「小さい順に並べる」はオフのまま）。"
      },
      {
        "title": "抽選会",
        "text": "番号札を配っておき、1から最後の番号までを範囲にして、景品の数だけ引きます。"
      },
      {
        "title": "出席番号で指名",
        "text": "1からクラスの人数までで1つ引けば、その出席番号の人が次の発表者です。日付で当てるのと違って、誰にも予想できません。"
      },
      {
        "title": "サイコロやゲーム",
        "text": "6面、20面、100面のサイコロに。範囲を決めて「重複なし」をオフにすれば、サイコロを何個もまとめて振れます。"
      }
    ],
    "textTitle": "重複あり・なし、どちらを選ぶ？",
    "text": [
      "重複なしの抽選では、どの数字も一度しか出ません。抽選会と同じで、1枚の番号札が当たるのは1回だけです。重複ありの抽選では、出た数字がまた候補に戻ります。サイコロと同じで、6が3回続けて出ることもあります。",
      "この違いで確率が変わります。1〜43から重複なしで6個選ぶ組み合わせは、ロト6と同じ6,096,454通りで、どれも同じ確率です。重複ありでは毎回の抽選が前の結果と無関係なので、さっき出た数字がまた出る確率も、ほかの数字と変わりません。"
    ],
    "faqTitle": "乱数生成のよくある質問",
    "faq": [
      {
        "q": "ランダムな数字を1つだけ引くには？",
        "a": "最小値と最大値を入力し、「個数」を1にして「数字を抽選する」を押します。最小値と最大値の数字も抽選の対象です。"
      },
      {
        "q": "本当にランダムですか？",
        "a": "はい。数字はブラウザの暗号学的乱数生成器（crypto.getRandomValues()）から作られ、モジュロバイアスも補正しています。範囲内のどの数字も、まったく同じ確率で出ます。"
      },
      {
        "q": "重複なしで複数の数字を引けますか？",
        "a": "はい、1回に100個まで引けます。「重複なし」では同じ数字が一度しか出ないので、範囲に入っている数字の数が、引く個数以上である必要があります。"
      },
      {
        "q": "マイナスの数や大きな数も使えますか？",
        "a": "はい。マイナスを含む整数を使えます。範囲に入る数字は最大10億個です。小数には対応していません。"
      },
      {
        "q": "プレゼント企画の当選者を番号で決めるには？",
        "a": "応募者に、誰でも確認できる順番（たとえばコメントの順）で番号をつけ、ルールを先に告知してから、1から応募者数までの範囲で1つ引きます。名前から直接選ぶなら<a class=\"link-ink\" href=\"/ja\">抽選ルーレット</a>を使ってください。"
      },
      {
        "q": "ロトや宝くじの当選番号を予想できますか？",
        "a": "いいえ。数字をランダムに引くだけです。これからの抽選を予想できるツールはなく、前に出た数字が次に出やすくなったり、出にくくなったりすることもありません。"
      }
    ],
    "linksTitle": "ほかの抽選ツール",
    "links": [
      {
        "href": "/ja",
        "title": "抽選ルーレット",
        "desc": "ルーレットを回して、リストから1人を選びます。"
      },
      {
        "href": "/chiimu-wake",
        "title": "チーム分け",
        "desc": "リストを同じ人数のチームに分けます。"
      },
      {
        "href": "/junban-kime",
        "title": "順番決め",
        "desc": "リストをシャッフルして、番号順に並べます。"
      },
      {
        "href": "/coin-flip",
        "title": "コイントス",
        "desc": "表か裏か、確率はちょうど半々です（英語）。"
      },
      {
        "href": "/yes-no-wheel",
        "title": "はい・いいえルーレット",
        "desc": "迷ったときは、ルーレットに決めてもらいましょう（英語）。"
      }
    ]
  }
  // </draw-lang ja>
  // <draw-lang ko> Korean
  ,"tim-nanugi": {
    "lang": "ko",
    "tool": "teams",
    "path": "/tim-nanugi",
    "locale": "ko_KR",
    "title": "팀 나누기 | 인원을 맞춰 랜덤으로 팀 짜기·조 편성",
    "description": "이름을 붙여 넣고 팀 수나 팀당 인원을 고르면 인원 차이가 1명 이하인 팀을 무작위로 만들어 줍니다. 체육 시간, 모둠 활동, 조별 과제에 쓰세요. 결과는 복사·공유·인쇄할 수 있습니다. 무료, 가입 없음.",
    "h1": "팀 나누기",
    "sub": "인원을 맞춰 무작위로 팀을 짭니다",
    "homeLabel": "홈",
    "crumb": "팀 나누기",
    "stepsTitle": "랜덤으로 팀 나누는 방법",
    "steps": [
      {
        "title": "이름 붙여 넣기",
        "text": "한 줄에 하나씩 이름을 적습니다. ‘가져오기’를 누르면 엑셀, CSV, 텍스트 파일에서 이름을 불러올 수도 있습니다. 목록에는 500명까지 들어갑니다."
      },
      {
        "title": "나누는 방식 고르기",
        "text": "‘팀 수’나 ‘팀당 인원’을 고릅니다. 팀 위의 줄에는 추첨 전부터 팀별 인원이 표시됩니다. 13명으로 4팀을 만들면 ‘13명을 4팀으로 나눕니다 (4명, 3명, 3명, 3명)’처럼 나옵니다."
      },
      {
        "title": "팀 나누기",
        "text": "‘팀 나누기’를 누르면 이름을 섞은 뒤 카드를 돌리듯 한 명씩 팀마다 배정합니다. ‘다시 나누기’를 누르면 처음부터 새로 추첨합니다."
      },
      {
        "title": "결과 남기기",
        "text": "‘복사’를 누르면 팀이 텍스트로 복사되어 카카오톡 단톡방에 바로 붙여 넣을 수 있습니다. ‘링크 복사’는 이 결과를 다시 여는 주소를 복사하고, ‘인쇄’는 결과를 종이로 뽑아 줍니다."
      }
    ],
    "factsTitle": "팀이 정해지는 방식",
    "factsLede": "버튼을 누르면 도구가 하는 일입니다.",
    "facts": [
      {
        "title": "섞은 다음 나눠 주기",
        "text": "브라우저의 암호학적 난수 생성기(<code>crypto.getRandomValues()</code>)로 목록 전체를 섞은 다음, 이름을 차례로 팀마다 나눠 줍니다. 누구나 어느 팀에든 들어갈 확률이 같습니다."
      },
      {
        "title": "인원 차이는 많아야 1명",
        "text": "팀끼리 인원 차이가 1명을 넘지 않습니다. ‘팀당 인원’으로 나눌 때도 혼자 남는 사람은 없습니다. 13명을 2명씩 나누면 2인조 5개와 3인조 1개가 됩니다."
      },
      {
        "title": "실력이 아니라 운",
        "text": "이 도구는 나이도 실력도 모릅니다. 무작위로 나눌 뿐 전력을 맞춰 주지는 않습니다. 잘하는 사람을 고르게 나누는 방법은 아래에서 소개합니다."
      },
      {
        "title": "이름은 내 기기에",
        "text": "목록은 이 브라우저에 저장되고 어디로도 보내지지 않습니다. 공유 링크는 결과를 # 뒤에 담는데, 주소의 이 부분은 브라우저가 서버로 보내지 않습니다."
      }
    ],
    "usesTitle": "팀 나누기가 필요한 순간",
    "uses": [
      {
        "title": "체육 시간과 동아리",
        "text": "‘엎어라 뒤집어라’를 몇 번씩 다시 하지 않아도 10초면 팀이 정해집니다. 주장이 한 명씩 뽑아 가는 방식과 달리 마지막까지 남는 사람도 생기지 않습니다."
      },
      {
        "title": "모둠 활동과 조별 과제",
        "text": "2~4명 모둠이나 대학 조별 과제의 조 편성에. 늘 같은 친구들끼리만 뭉치는 일을 막아 줍니다."
      },
      {
        "title": "운동 경기와 게임 대회",
        "text": "풋살, 족구, 볼링, 보드게임, e스포츠까지. 이름을 붙여 넣고 팀 수를 정한 뒤 결과를 화면에 띄우면 끝입니다."
      },
      {
        "title": "워크숍과 MT",
        "text": "회사 워크숍이나 대학 MT의 조 편성에. 부서나 학번에 상관없이 섞인, 인원이 같은 조가 만들어집니다."
      }
    ],
    "textTitle": "잘하는 사람 고르게 나누기: 월드컵식 포트 추첨",
    "text": [
      "완전한 무작위 추첨에서는 가장 잘하는 세 명이 한 팀에 몰릴 수도 있습니다. 실력이 중요하다면 월드컵 조 추첨처럼 수준별로 포트를 나누세요. 먼저 시드 선수를 팀마다 한 명씩 배정하고, 나머지는 그다음에 추첨합니다.",
      "이 도구에서는 가장 잘하는 사람들만 팀 수만큼 붙여 넣고 ‘팀 나누기’를 누르세요. 팀마다 한 명씩 들어갑니다. ‘복사’로 결과를 저장해 둔 다음, 나머지 사람들을 같은 팀 수로 다시 나누고 두 결과를 합칩니다. 팀마다 실력자가 한 명씩 있고, 나머지는 모두 운으로 정해집니다."
    ],
    "faqTitle": "팀 나누기 자주 묻는 질문",
    "faq": [
      {
        "q": "랜덤으로 팀을 나누려면 어떻게 하나요?",
        "a": "한 줄에 하나씩 이름을 적고 ‘팀 수’나 ‘팀당 인원’을 정한 뒤 ‘팀 나누기’를 누르세요. 목록이 섞이고 이름이 한 명씩 배정됩니다. 무료이고 가입도 필요 없습니다."
      },
      {
        "q": "인원이 딱 나누어떨어지지 않으면 어떻게 되나요?",
        "a": "팀끼리 인원 차이는 많아야 1명입니다. ‘팀당 인원’으로 나누면 남는 사람은 기존 팀에 한 명씩 들어가거나, 남는 사람이 충분히 많으면 팀을 하나 더 만듭니다. 혼자 남는 사람은 없습니다. 팀 위의 줄에서 추첨 전에 인원을 확인할 수 있습니다."
      },
      {
        "q": "실력이 비슷하게 나뉘나요?",
        "a": "아니요. 추첨은 순전히 무작위이며 실력이나 나이는 고려하지 않습니다. 잘하는 사람을 고르게 나누려면 그 사람들만 먼저 팀마다 한 명씩 나눈 다음 나머지 인원을 나누세요."
      },
      {
        "q": "팀장도 정할 수 있나요?",
        "a": "네. ‘팀마다 팀장 정하기’를 켜면 팀마다 처음 배정된 이름 옆에 ‘팀장’이 표시됩니다. 배정하기 전에 목록을 섞기 때문에 누구나 팀장이 될 확률이 같습니다."
      },
      {
        "q": "결과를 저장하거나 공유할 수 있나요?",
        "a": "‘복사’를 누르면 팀이 텍스트로 클립보드에 복사되어 카카오톡이나 메일에 바로 붙여 넣을 수 있습니다. ‘링크 복사’는 이 결과를 추첨 일시와 함께 다시 여는 주소를 복사합니다. ‘인쇄’는 팀만 인쇄합니다."
      },
      {
        "q": "링크가 공정한 추첨의 증거가 되나요?",
        "a": "아니요. 링크에는 결과만 담겨 있고, 그 전에 몇 번 추첨했는지는 알 수 없습니다. 경품이나 역할이 걸린 추첨이라면 참가자들 앞에서 하세요."
      },
      {
        "q": "입력한 이름이 저장되나요?",
        "a": "이 브라우저에만 저장됩니다. 다음에 열 때도, 순서 정하기 페이지에서도 같은 목록이 그대로 나옵니다. 서버로는 아무것도 보내지 않으며, ‘모두 지우기’를 누르면 목록이 비워집니다."
      }
    ],
    "linksTitle": "다른 추첨 도구",
    "links": [
      {
        "href": "/sunseo-jeonghagi",
        "title": "순서 정하기",
        "desc": "같은 목록을 섞어서 번호를 매깁니다."
      },
      {
        "href": "/raendeom-sutja-saengseonggi",
        "title": "랜덤 숫자 생성기",
        "desc": "범위를 정해 숫자를 하나 또는 여러 개 뽑습니다."
      },
      {
        "href": "/ko",
        "title": "추첨 돌림판",
        "desc": "돌림판을 돌려 목록에서 한 명을 뽑습니다."
      },
      {
        "href": "/classroom-picker",
        "title": "수업용 발표자 뽑기",
        "desc": "학생을 한 명씩, 같은 사람이 두 번 걸리지 않게 뽑습니다 (영어)."
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "공식 추첨 (인증서 포함)",
        "desc": "돌리기 전에 해시를 보여 주고, 누구나 확인할 수 있는 인증서를 만듭니다 (영어)."
      }
    ]
  },
  "sunseo-jeonghagi": {
    "lang": "ko",
    "tool": "order",
    "path": "/sunseo-jeonghagi",
    "locale": "ko_KR",
    "title": "순서 정하기 | 이름을 섞어 발표 순서를 랜덤으로 결정",
    "description": "이름 목록을 붙여 넣으면 순서를 무작위로 정해 줍니다. 발표 순서, 면접 순서, 게임 차례를 정할 때 쓰세요. 번호가 매겨진 목록을 복사·공유·인쇄할 수 있습니다. 무료이며 가입도 필요 없습니다.",
    "h1": "순서 정하기",
    "sub": "목록을 섞어 번호를 매깁니다",
    "homeLabel": "홈",
    "crumb": "순서 정하기",
    "stepsTitle": "랜덤으로 순서 정하는 방법",
    "steps": [
      {
        "title": "목록 붙여 넣기",
        "text": "한 줄에 하나씩 적습니다. 학생, 발표자, 팀, 주제 등 무엇이든 됩니다. ‘가져오기’를 누르면 엑셀, CSV, 텍스트 파일에서 불러올 수도 있습니다."
      },
      {
        "title": "순서 정하기",
        "text": "‘순서 정하기’를 누르면 목록 전체가 섞이고 이름마다 순위가 매겨집니다."
      },
      {
        "title": "띄우기, 복사, 인쇄",
        "text": "결과는 프로젝터로 띄워도 잘 보입니다. ‘복사’는 번호가 매겨진 목록을, ‘링크 복사’는 이 결과를 다시 여는 주소를 복사하고, ‘인쇄’는 게시판에 붙일 종이를 뽑아 줍니다."
      }
    ],
    "factsTitle": "순서가 정해지는 방식",
    "factsLede": "하나씩 뽑는 것이 아니라 한 번에 전부 섞습니다.",
    "facts": [
      {
        "title": "피셔-예이츠 셔플",
        "text": "브라우저의 암호학적 난수 생성기(<code>crypto.getRandomValues()</code>)로 피셔-예이츠 셔플을 합니다. 나올 수 있는 모든 순서의 확률이 같습니다. 5명이면 120가지, 10명이면 3,628,800가지입니다."
      },
      {
        "title": "모두 딱 한 번씩",
        "text": "뽑은 것을 되돌려 놓지 않는 비복원 추출이라서 두 번 나오는 사람도, 빠지는 사람도 없습니다. 같은 이름이 두 줄 있으면 두 사람으로 셉니다. 이름이 중복되면 중복을 지우는 버튼이 나타납니다."
      },
      {
        "title": "유리한 자리는 없습니다",
        "text": "목록의 위에 있든 아래에 있든 상관없습니다. 첫 번째부터 마지막까지, 누구나 각 순위가 될 확률이 같습니다."
      },
      {
        "title": "이름은 내 기기에",
        "text": "목록은 이 브라우저에 저장되고 어디로도 보내지지 않습니다. 공유 링크는 결과를 # 뒤에 담는데, 주소의 이 부분은 브라우저가 서버로 보내지 않습니다."
      }
    ],
    "usesTitle": "순서 정하기가 필요한 순간",
    "uses": [
      {
        "title": "발표 순서",
        "text": "반 친구들 앞에서 무작위로 정하면 누가 먼저 할지 다툴 일이 없습니다."
      },
      {
        "title": "자리 바꾸기",
        "text": "이름을 섞은 뒤 자리 번호 순서대로 앉으면 끝입니다. 제비를 만들어 나눠 줄 필요가 없습니다."
      },
      {
        "title": "게임과 노래방 순서",
        "text": "보드게임 차례도, 노래방에서 부를 순서도. 사다리타기를 그리지 않아도 바로 정해집니다."
      },
      {
        "title": "회의와 당번",
        "text": "회의 발언 순서나 청소 당번 순서에. 늘 같은 사람부터 시작하는 일이 없어집니다."
      }
    ],
    "textTitle": "한 번에 전부? 한 명씩?",
    "text": [
      "두 방법 모두 무작위성은 같습니다. 순서를 미리 발표하거나 게시해야 한다면 한 번에 정하는 편이 편리합니다. 모두가 자기 차례를 알 수 있으니까요. 한 명씩 뽑고 싶다면 <a class=\"link-ink\" href=\"/ko\">추첨 돌림판</a>의 ‘당첨자 빼고 다시 돌리기’를 쓰세요. 다음에 누가 나올지 모르는 긴장감이 이어집니다.",
      "수학적으로는 둘 다 같은 비복원 추출이라서, 어느 방법이든 완성된 순서가 나올 확률은 모두 같습니다. 공정성이 아니라 원하는 분위기에 맞춰 고르세요."
    ],
    "faqTitle": "순서 정하기 자주 묻는 질문",
    "faq": [
      {
        "q": "랜덤으로 순서를 정하려면 어떻게 하나요?",
        "a": "한 줄에 하나씩 이름을 적고 ‘순서 정하기’를 누르세요. 목록 전체가 섞이고 번호가 매겨집니다. 무료이고 가입이 필요 없으며, 목록은 이 브라우저에 남습니다."
      },
      {
        "q": "정말 무작위인가요?",
        "a": "네. 브라우저의 암호학적 난수 생성기(crypto.getRandomValues())와 피셔-예이츠 방식으로 섞습니다. 나올 수 있는 모든 순서가 정확히 같은 확률로 나옵니다."
      },
      {
        "q": "여러 그룹의 순서를 정할 수 있나요?",
        "a": "네, 한 그룹씩 정하면 됩니다. 첫 그룹의 목록을 붙여 넣고 순서를 정한 뒤 결과를 복사하거나 인쇄하고, 다음 그룹으로 넘어가세요. 먼저 사람들을 그룹으로 나누려면 <a class=\"link-ink\" href=\"/tim-nanugi\">팀 나누기</a>를 쓰세요."
      },
      {
        "q": "주제를 무작위로 배정할 수 있나요?",
        "a": "네. 학생들의 순서를 정하고, 이어서 주제의 순서를 정한 뒤 두 목록을 같은 번호끼리 짝지으세요. 1번 학생이 1번 주제를 맡는 식입니다."
      },
      {
        "q": "순서를 프로젝터로 띄우거나 인쇄할 수 있나요?",
        "a": "결과는 번호가 매겨진 목록으로 나오고, 목록이 길면 2단으로 나뉩니다. ‘인쇄’를 누르면 페이지의 다른 부분은 빼고 이 목록만 인쇄됩니다."
      },
      {
        "q": "한 번만 추첨했다는 것을 어떻게 보여 주나요?",
        "a": "당사자들 앞에서 순서를 정하는 것이 가장 확실한 방법입니다. 공유 링크는 결과를 추첨 일시와 함께 다시 열어 주지만, 그 전에 몇 번 추첨했는지는 알려 주지 않습니다."
      }
    ],
    "linksTitle": "다른 추첨 도구",
    "links": [
      {
        "href": "/tim-nanugi",
        "title": "팀 나누기",
        "desc": "같은 목록을 인원이 같은 팀으로 나눕니다."
      },
      {
        "href": "/ko",
        "title": "추첨 돌림판",
        "desc": "한 명씩 뽑으며 긴장감을 즐기고 싶을 때."
      },
      {
        "href": "/raendeom-sutja-saengseonggi",
        "title": "랜덤 숫자 생성기",
        "desc": "범위를 정해 숫자를 하나 또는 여러 개 뽑습니다."
      },
      {
        "href": "/classroom-picker",
        "title": "수업용 발표자 뽑기",
        "desc": "학생을 한 명씩, 같은 사람이 두 번 걸리지 않게 뽑습니다 (영어)."
      },
      {
        "href": "/wheel-spinner-for-presentations",
        "title": "공식 추첨 (인증서 포함)",
        "desc": "돌리기 전에 해시를 보여 주고, 누구나 확인할 수 있는 인증서를 만듭니다 (영어)."
      }
    ]
  },
  "raendeom-sutja-saengseonggi": {
    "lang": "ko",
    "tool": "numbers",
    "path": "/raendeom-sutja-saengseonggi",
    "locale": "ko_KR",
    "title": "랜덤 숫자 생성기 | 범위를 정해 숫자 뽑기, 중복 없이도 가능",
    "description": "최솟값과 최댓값을 정해 무작위 정수를 하나 또는 여러 개 뽑습니다. 중복 없이 뽑을 수도 있습니다. 경품 추첨 번호, 발표자 번호, 주사위에 쓰세요. 암호학적 난수를 쓰는 무료 도구이며 가입도 필요 없습니다.",
    "h1": "랜덤 숫자 생성기",
    "sub": "범위를 정해 숫자를 하나 또는 여러 개 뽑습니다",
    "homeLabel": "홈",
    "crumb": "랜덤 숫자 생성기",
    "stepsTitle": "랜덤 숫자 뽑는 방법",
    "steps": [
      {
        "title": "범위 정하기",
        "text": "‘최소’와 ‘최대’를 입력합니다. 두 숫자 모두 추첨에 들어갑니다. 예를 들어 1~100, 주사위라면 1~6, 경품 추첨이라면 1부터 나눠 준 마지막 번호표까지입니다."
      },
      {
        "title": "개수 고르기",
        "text": "한 번에 1~100개까지 뽑을 수 있습니다. ‘중복 없이’를 켜면 같은 숫자가 두 번 나오지 않습니다."
      },
      {
        "title": "뽑기",
        "text": "‘숫자 뽑기’를 누르면 공이 하나씩 나옵니다. 정렬하고 싶다면 ‘작은 수부터 정렬’을 켜 두세요. ‘복사’는 숫자를, ‘링크 복사’는 이 결과를 다시 여는 주소를 복사합니다."
      }
    ],
    "factsTitle": "숫자가 정해지는 방식",
    "factsLede": "모든 숫자의 확률이 같은 이유입니다.",
    "facts": [
      {
        "title": "암호학적 난수 생성기",
        "text": "모든 숫자는 브라우저의 암호학적 난수 생성기(<code>crypto.getRandomValues()</code>)에서 나옵니다. 예측 가능한 공식은 쓰지 않습니다."
      },
      {
        "title": "유리한 숫자는 없습니다",
        "text": "추첨을 한쪽으로 치우치게 하는 값은 버리고 다시 뽑습니다(이른바 모듈로 편향 보정). 범위 안의 모든 숫자가 정확히 같은 확률로 나옵니다."
      },
      {
        "title": "복원 추출과 비복원 추출",
        "text": "‘중복 없이’는 비복원 추출이라서 한 번 나온 숫자는 다시 나오지 않습니다. 끄면 복원 추출이 되어 주사위를 여러 번 던지는 것과 같습니다."
      },
      {
        "title": "아무것도 전송되지 않습니다",
        "text": "추첨은 브라우저 안에서 이루어집니다. 설정은 이 브라우저에 저장되어 다음에 열 때도 그대로입니다."
      }
    ],
    "usesTitle": "랜덤 숫자가 필요한 순간",
    "uses": [
      {
        "title": "경품 추첨",
        "text": "번호표를 나눠 주고, 1부터 마지막 번호까지를 범위로 정해 경품 수만큼 뽑습니다."
      },
      {
        "title": "번호로 발표자 정하기",
        "text": "1부터 반 학생 수까지의 범위에서 하나를 뽑으면 그 번호 학생이 발표합니다. 날짜로 번호를 부를 때와 달리 아무도 미리 짐작할 수 없습니다."
      },
      {
        "title": "SNS 이벤트 당첨자",
        "text": "참여한 순서대로 번호를 매기고 숫자 하나를 뽑으면, 그 번호의 참여자가 당첨자입니다."
      },
      {
        "title": "주사위와 게임",
        "text": "6면, 20면, 100면 주사위로. 범위를 정하고 ‘중복 없이’를 끄면 주사위 여러 개를 한꺼번에 던질 수 있습니다."
      }
    ],
    "textTitle": "중복 허용과 중복 없이, 무엇을 고를까요?",
    "text": [
      "중복 없이 뽑으면 각 숫자는 한 번만 나올 수 있습니다. 경품 추첨처럼 번호표 한 장은 한 번만 당첨됩니다. 중복을 허용하면 나온 숫자가 다시 후보로 돌아갑니다. 주사위를 다시 던질 때처럼 6이 세 번 연속 나올 수도 있습니다.",
      "이 차이가 확률을 바꿉니다. 1~45에서 중복 없이 6개를 고르는 조합은 로또 6/45와 같은 8,145,060가지이고, 모두 같은 확률입니다. 중복을 허용하면 매번의 추첨이 앞의 결과와 무관해서, 방금 나온 숫자가 다시 나올 확률도 다른 숫자와 같습니다."
    ],
    "faqTitle": "랜덤 숫자 생성기 자주 묻는 질문",
    "faq": [
      {
        "q": "랜덤 숫자를 하나만 뽑으려면 어떻게 하나요?",
        "a": "최소와 최대를 입력하고 ‘개수’를 1로 둔 채 ‘숫자 뽑기’를 누르세요. 최소와 최대에 적은 숫자도 추첨에 들어갑니다."
      },
      {
        "q": "정말 무작위인가요?",
        "a": "네. 숫자는 브라우저의 암호학적 난수 생성기(crypto.getRandomValues())에서 나오고, 모듈로 편향도 바로잡습니다. 범위 안의 모든 숫자가 정확히 같은 확률로 나옵니다."
      },
      {
        "q": "여러 숫자를 중복 없이 뽑을 수 있나요?",
        "a": "네, 한 번에 100개까지 뽑을 수 있습니다. ‘중복 없이’를 켜면 한 숫자가 한 번만 나오므로, 범위 안의 숫자가 뽑으려는 개수보다 적으면 안 됩니다."
      },
      {
        "q": "음수나 아주 큰 수도 쓸 수 있나요?",
        "a": "네. 음수를 포함한 정수를 쓸 수 있고, 범위에 들어가는 숫자는 최대 10억 개입니다. 소수는 지원하지 않습니다."
      },
      {
        "q": "번호로 당첨자를 정하려면 어떻게 하나요?",
        "a": "누구나 확인할 수 있는 순서(예를 들어 댓글 순서)로 참여자에게 번호를 매기고, 규칙을 미리 알린 뒤 1부터 참여자 수까지의 범위에서 하나를 뽑으세요. 이름 중에서 바로 뽑으려면 <a class=\"link-ink\" href=\"/ko\">추첨 돌림판</a>을 쓰세요."
      },
      {
        "q": "로또 번호를 예측할 수 있나요?",
        "a": "아니요. 숫자를 무작위로 뽑을 뿐입니다. 앞으로의 추첨을 예측할 수 있는 도구는 없고, 이미 나온 숫자가 다음에 더 잘 나오거나 덜 나오지도 않습니다."
      }
    ],
    "linksTitle": "다른 추첨 도구",
    "links": [
      {
        "href": "/ko",
        "title": "추첨 돌림판",
        "desc": "돌림판을 돌려 목록에서 한 명을 뽑습니다."
      },
      {
        "href": "/tim-nanugi",
        "title": "팀 나누기",
        "desc": "목록을 인원이 같은 팀으로 나눕니다."
      },
      {
        "href": "/sunseo-jeonghagi",
        "title": "순서 정하기",
        "desc": "목록을 섞어서 번호를 매깁니다."
      },
      {
        "href": "/coin-flip",
        "title": "동전 던지기",
        "desc": "앞면 아니면 뒷면, 확률은 정확히 반반입니다 (영어)."
      },
      {
        "href": "/yes-no-wheel",
        "title": "예/아니오 돌림판",
        "desc": "고민될 때는 돌림판에게 맡겨 보세요 (영어)."
      }
    ]
  }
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
