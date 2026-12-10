// The decision wheel in French, Spanish, Portuguese, German and Italian: the
// texts of each page (components/DecisionWheelPage.astro). The English page has
// its own file (pages/decision-wheel.astro) and shares the hreflang cluster
// below.
//
// Every page describes the same tool as the English one (SEOPageIsland with
// slug "decision-wheel": equal slices, crypto.getRandomValues, a list kept in
// the browser), but each is written for its own readers: its own examples and
// its own questions. The names of the buttons and options quoted here are the
// ones the tool shows in that language (components/SEOPageIsland.tsx,
// WinnerResult.tsx, ParticipantInput.tsx and lib/i18n.ts).
//
// Addresses: the name competing tools and app stores give this wheel in each
// language ("roue de décision", "ruleta de decisiones", "roleta de decisões",
// "Entscheidungsrad", "ruota delle decisioni").

export type DecisionLang = 'fr' | 'es' | 'pt' | 'de' | 'it';

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface Link { href: string; title: string; desc: string }

export interface DecisionPage {
  path: string;
  locale: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  /** Home page of the language, for the breadcrumb. */
  homeLabel: string;
  crumb: string;
  /** The options the wheel opens with: six dinner ideas, as on the English page. */
  options: string[];
  stepsTitle: string;
  steps: Item[];
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  whyTitle: string;
  why: string[];
  usesTitle: string;
  uses: Item[];
  faqTitle: string;
  faq: QA[];
  linksTitle: string;
  links: Link[];
}

const SITE = 'https://realwheelpicker.com';
// Jaffé, Reutner & Greifeneder, "Catalyzing decisions: How a coin flip
// strengthens affective reactions", PLOS ONE 14(8), 2019.
const JAFFE = 'href="https://doi.org/10.1371/journal.pone.0220736" rel="noopener" hreflang="en"';

export const DECISION_PAGES: Record<DecisionLang, DecisionPage> = {
  fr: {
    path: '/roue-de-decision',
    locale: 'fr_FR',
    title: 'Roue de décision\u202F: lancez la roue pour faire un choix',
    description: 'Écrivez vos options et lancez la roue\u202F: elle en tire une au hasard, à chances égales. Repas, film, corvée, sortie… Gratuit, sans inscription.',
    h1: 'Roue de décision',
    sub: 'Écrivez vos options, lancez, c\'est tranché',
    homeLabel: 'Accueil',
    crumb: 'Roue de décision',
    options: ['Pizza', 'Sushis', 'Burger', 'Pâtes', 'Crêpes', 'Couscous'],
    stepsTitle: 'Comment utiliser la roue de décision',
    steps: [
      { title: 'Écrivez vos options', text: 'Une par ligne, dans la liste à côté de la roue (en dessous sur un téléphone). Pour partir de zéro, videz les exemples avec la corbeille, ou collez votre liste par-dessus\u202F: elle les remplace.' },
      { title: 'Lancez la roue', text: 'Appuyez sur «\u202FLancer la roue\u202F», ou directement sur la roue. Sur un téléphone, un glissement du doigt vers la gauche ou la droite la lance aussi.' },
      { title: 'Lisez le résultat', text: 'L\'option tirée s\'affiche sur un ticket, avec la date et l\'heure. «\u202FRelancer\u202F» refait un tour\u202F; «\u202FRetirer le gagnant et relancer\u202F» écarte cette option et tire parmi les autres.' },
    ],
    factsTitle: 'Un tirage net entre vos options',
    factsLede: 'Ce que fait la roue, et les réglages qui valent le détour.',
    facts: [
      { title: 'La même chance pour chaque option', text: 'Chaque ligne occupe une part de même taille, et l\'endroit où la roue s\'arrête est tiré avec crypto.getRandomValues(), le générateur cryptographique du navigateur. Chaque lancer est indépendant des précédents.' },
      { title: 'Plusieurs options d\'un seul lancer', text: 'Passez «\u202FNombre de gagnants\u202F» à 2 ou plus pour tirer, par exemple, trois films d\'un coup, sans doublon. L\'animation devient alors une roulette, avec une boule par choix\u202F; «\u202FAnimation\u202F» permet de revenir à la roue.' },
      { title: 'Une liste qui se vide au fil des lancers', text: 'Activez «\u202FRetirer chaque gagnant de la roue\u202F»\u202F: chaque option tirée quitte la roue, pratique pour répartir des corvées ou fixer un ordre. «\u202FRemettre tout le monde\u202F» les fait toutes revenir.' },
      { title: 'Votre liste reste chez vous', text: 'Elle est enregistrée dans votre navigateur, sur cet appareil, et vous attend à la prochaine visite. Elle n\'arrive sur nos serveurs que si vous la partagez, par un lien court qui en garde une copie. Sous la roue, «\u202FDerniers tirages\u202F» garde les cinq derniers résultats.' },
    ],
    whyTitle: 'Quand laisser le hasard décider',
    why: [
      'Plus deux options se valent, plus il est difficile de choisir, et moins le choix a d\'importance. Marvin Minsky rapporte ce paradoxe dans <em>The Society of Mind</em> (1986) et l\'attribue à l\'informaticien et physicien Edward Fredkin\u202F: on risque de passer le plus de temps sur les décisions qui comptent le moins. C\'est l\'histoire de l\'âne de Buridan, mort de faim et de soif entre son picotin d\'avoine et son seau d\'eau, faute de savoir par lequel commencer. Quand toutes les options vous conviennent, tirer au sort n\'est pas une démission\u202F: c\'est la façon la moins coûteuse de trancher.',
      `Le tirage a un second effet, que des chercheurs de l'université de Bâle ont mesuré dans deux expériences (<a ${JAFFE}>PLOS ONE, 2019</a>). Les participants choisissaient entre deux plats, pour chaque service d'un menu de restaurant. Quand une pièce ou un dé désignait d'abord l'un des deux, sans les engager, ils ressentaient plus nettement lequel ils préféraient\u202F; leurs choix, eux, ne dépendaient pas de ce que le hasard avait désigné. Faites de même\u202F: si la roue s'arrête sur «\u202FPâtes\u202F» et que vous êtes déçu, vous venez d'apprendre que vous vouliez autre chose, et rien ne vous oblige à lui obéir.`,
      'Deux règles évitent les mauvaises surprises. Ne mettez sur la roue que des options que vous êtes prêt à suivre\u202F: celle que vous avez ajoutée «\u202Fpour voir\u202F» peut sortir dès le premier lancer. Et à plusieurs, décidez avant de lancer si le premier résultat fait foi, sinon chacun relancera jusqu\'à obtenir le sien. Pour ce qui engage votre santé, votre argent ou quelqu\'un d\'autre, la roue peut départager deux pistes déjà mûries, pas réfléchir à votre place.',
    ],
    usesTitle: 'À quoi sert une roue de décision',
    uses: [
      { title: 'Le repas de ce soir', text: 'Pizza, sushis, crêpes ou restes du frigo\u202F: notez l\'idée de chacun et laissez la roue clore le débat.' },
      { title: 'Le film ou la série', text: 'Collez votre liste de films à voir et tirez celui de ce soir, au lieu de faire défiler le catalogue toute la soirée.' },
      { title: 'Les corvées', text: 'Mettez les tâches sur la roue et lancez chacun votre tour\u202F: avec «\u202FRetirer chaque gagnant de la roue\u202F», une tâche déjà tirée ne peut plus tomber sur quelqu\'un d\'autre.' },
      { title: 'Par quoi commencer', text: 'Trop de choses à faire ou de matières à réviser\u202F? Listez-les et laissez la roue désigner la première\u202F: le plus dur est souvent de s\'y mettre.' },
      { title: 'La sortie du week-end', text: 'Rando, plage, musée ou ciné\u202F: chacun propose une idée, la roue en retient une et personne n\'a imposé la sienne.' },
      { title: 'Le jeu de la soirée', text: 'Jeu de société, jeu vidéo ou gage\u202F: tirez le prochain jeu, ou la personne qui commence.' },
    ],
    faqTitle: 'Questions sur la roue de décision',
    faq: [
      { q: 'Qu\'est-ce qu\'une roue de décision\u202F?', a: 'Une roue divisée en parts, une par option que vous écrivez. Vous la lancez, elle s\'arrête sur une part au hasard\u202F: c\'est votre réponse. On s\'en sert pour trancher quand plusieurs options conviennent, seul ou à plusieurs.' },
      { q: 'Le résultat est-il vraiment dû au hasard\u202F?', a: 'Oui. L\'endroit où la roue s\'arrête est tiré avec crypto.getRandomValues(), le générateur cryptographique du navigateur, et toutes les options occupent des parts égales. Chaque lancer est indépendant\u202F: qu\'une option sorte deux fois de suite n\'a rien d\'anormal.' },
      { q: 'Combien d\'options peut-on mettre sur la roue\u202F?', a: 'Il n\'y a pas de limite fixe\u202F; il en faut au moins deux pour lancer. Avec beaucoup d\'options, les parts rétrécissent et les textes longs sont abrégés sur la roue, mais le ticket du résultat affiche l\'option en entier.' },
      { q: 'Peut-on donner plus de chances à une option\u202F?', a: 'Pas sur cette roue\u202F: toutes les parts sont égales, et deux lignes identiques ne comptent qu\'une fois. Pour qu\'une option pèse plus lourd, utilisez la <a class="link-ink" href="/tirage-au-sort-pondere">roue avec pourcentage</a>, où chaque part reçoit son propre pourcentage.' },
      { q: 'Ma liste est-elle enregistrée\u202F?', a: 'Oui, dans votre navigateur\u202F: vous la retrouvez à la prochaine visite sur le même appareil, sans créer de compte. Elle n\'arrive sur nos serveurs que si vous la partagez\u202F: «\u202FPartager\u202F» en garde une copie derrière un lien court et propose aussi un lien qui n\'enregistre rien. Pour l\'effacer, videz la liste avec la corbeille.' },
      { q: 'La roue fonctionne-t-elle sur téléphone\u202F?', a: 'Oui, sans application à installer\u202F: elle s\'ouvre dans le navigateur du téléphone, de la tablette ou de l\'ordinateur, gratuitement et sans inscription.' },
      { q: 'Et pour une question à laquelle on répond par oui ou par non\u202F?', a: 'Écrivez seulement Oui et Non\u202F: une chance sur deux pour chacun. La <a class="link-ink" href="/roue-oui-ou-non">roue oui ou non</a> est faite pour cela, avec «\u202Fpeut-être\u202F» en option et un compteur des réponses\u202F; pour un simple tirage à deux, il y a aussi le <a class="link-ink" href="/pile-ou-face">pile ou face en ligne</a>.' },
      { q: 'Quelle différence avec une roue de la chance ou un tirage au sort\u202F?', a: 'Le principe est le même\u202F: une roue tourne et s\'arrête au hasard. On parle de roue de décision quand les parts portent des options, et de tirage au sort quand il faut désigner des personnes ou attribuer des lots. Pour tirer des noms, des équipes ou un ordre de passage, partez du <a class="link-ink" href="/tirage-au-sort">tirage au sort</a>.' },
    ],
    linksTitle: 'D\'autres façons de trancher',
    links: [
      { href: '/roue-oui-ou-non', title: 'Roue oui ou non', desc: 'Une question, une réponse\u202F: oui ou non à chances égales, avec «\u202Fpeut-être\u202F» si vous voulez.' },
      { href: '/pile-ou-face', title: 'Pile ou face', desc: 'Deux options seulement\u202F? Une pièce, exactement 50/50.' },
      { href: '/tirage-au-sort-pondere', title: 'Roue avec pourcentage', desc: 'Donnez à chaque option son propre poids, par exemple 60\u202F% et 40\u202F%.' },
      { href: '/tirage-au-sort', title: 'Tirage au sort', desc: 'Une roue pour n\'importe quelle liste, avec un lien pour la partager.' },
      { href: '/roue-des-noms', title: 'Roue des noms', desc: 'Pour désigner une personne plutôt qu\'une option\u202F: qui commence, qui paie, qui passe au tableau.' },
      { href: '/ordre-de-passage-aleatoire', title: 'Ordre de passage aléatoire', desc: 'Toute votre liste dans un ordre tiré au sort, numéroté.' },
    ],
  },

  es: {
    path: '/ruleta-de-decisiones',
    locale: 'es_ES',
    title: 'Ruleta de decisiones: gira la ruleta y decide al azar',
    description: 'Escribe tus opciones y gira: la ruleta elige una al azar, con la misma probabilidad para todas. Qué cenar, qué ver, a quién le toca… Gratis, sin registro.',
    h1: 'Ruleta de decisiones',
    sub: 'Escribe tus opciones, gira y asunto resuelto',
    homeLabel: 'Inicio',
    crumb: 'Ruleta de decisiones',
    options: ['Pizza', 'Tapas', 'Sushi', 'Hamburguesa', 'Pasta', 'Tacos'],
    stepsTitle: 'Cómo usar la ruleta de decisiones',
    steps: [
      { title: 'Escribe tus opciones', text: 'Una por línea, en la lista que hay junto a la ruleta (debajo, en el móvil). Para empezar de cero, vacía los ejemplos con la papelera o pega tu lista encima: los sustituye.' },
      { title: 'Gira la ruleta', text: 'Pulsa «Girar la ruleta» o toca la propia ruleta. En el móvil también vale deslizar el dedo hacia un lado sobre ella.' },
      { title: 'Mira qué ha salido', text: 'La opción elegida aparece en un ticket, con la fecha y la hora. «Girar de nuevo» repite el giro; «Eliminar ganador y volver a girar» descarta esa opción y sortea entre las demás.' },
    ],
    factsTitle: 'Un sorteo limpio entre tus opciones',
    factsLede: 'Lo que hace la ruleta y los ajustes que conviene conocer.',
    facts: [
      { title: 'La misma probabilidad para cada opción', text: 'Cada línea ocupa una porción del mismo tamaño, y el punto donde se detiene la ruleta se sortea con crypto.getRandomValues(), el generador criptográfico del navegador. Cada giro es independiente de los anteriores.' },
      { title: 'Varias opciones de un solo giro', text: 'Sube «Número de ganadores» a 2 o más para sacar, por ejemplo, tres películas de una vez, sin repetir. La animación pasa entonces a un tablero con una bola por elección; en «Animación» puedes volver a «Rueda».' },
      { title: 'Una lista que se va vaciando', text: 'Activa «Quitar a cada ganador de la ruleta»: cada opción que sale abandona la ruleta, útil para repartir tareas o fijar un orden. «Volver a poner a todos» las recupera.' },
      { title: 'Tu lista se queda contigo', text: 'Se guarda en tu navegador, en este dispositivo, y te espera en la próxima visita. Solo llega a nuestros servidores si la compartes, con un enlace corto que guarda una copia. Debajo de la ruleta, «Sorteos recientes» conserva los cinco últimos resultados.' },
    ],
    whyTitle: 'Cuándo dejar que decida el azar',
    why: [
      'Echarlo a suertes es tan viejo como el «pito, pito, gorgorito» del recreo, con una diferencia: en la retahíla, quien cuenta puede saber dónde va a acabar; en la ruleta, nadie. Y tiene sentido recurrir a ella justo cuando más cuesta elegir. Marvin Minsky recoge la paradoja en <em>The Society of Mind</em> (1986) y se la atribuye al informático y físico Edward Fredkin: cuanto más se parecen dos opciones, más difícil resulta escoger y menos importa lo que escojas. Si todas te valen, sortear es la manera más barata de decidir.',
      `El sorteo tiene además un segundo efecto, que investigadores de la Universidad de Basilea midieron en dos experimentos (<a ${JAFFE}>PLOS ONE, 2019</a>). Los participantes componían un menú de restaurante eligiendo, para cada plato, entre dos opciones. Cuando una moneda o un dado señalaba antes una de las dos, sin obligarlos a nada, sentían con más claridad cuál preferían; sus elecciones, en cambio, no dependían de lo que hubiera salido. Haz lo mismo: si la ruleta se para en «Pasta» y te llevas un chasco, acabas de descubrir que querías otra cosa, y nada te obliga a obedecerla.`,
      'Dos reglas evitan disgustos. Pon en la ruleta solo opciones que estés dispuesto a aceptar: la que añadiste «por probar» puede salir a la primera. Y si sois varios, acordad antes de girar si vale el primer resultado; si no, cada uno girará hasta que salga lo suyo. Para lo que afecta a tu salud, a tu dinero o a otra persona, la ruleta puede desempatar entre dos caminos ya pensados, no pensar por ti.',
    ],
    usesTitle: 'Para qué sirve una ruleta de decisiones',
    uses: [
      { title: 'Qué cenamos hoy', text: 'Pizza, tapas, sushi o lo que haya en la nevera: apuntad lo que propone cada uno y que la ruleta cierre el debate.' },
      { title: 'Qué peli o serie ver', text: 'Pega tu lista de pendientes y sortea la de esta noche, en vez de pasar la velada repasando el catálogo.' },
      { title: 'A quién le toca', text: 'Fregar, bajar la basura, pagar la ronda: pon los nombres y gira. Con «Quitar a cada ganador de la ruleta», nadie repite hasta que vuelvas a poner a todos.' },
      { title: 'Por dónde empezar', text: '¿Demasiadas tareas o asignaturas por repasar? Haz la lista y deja que la ruleta elija la primera: lo que más cuesta suele ser arrancar.' },
      { title: 'El plan del finde', text: 'Playa, monte, museo o cine: cada uno propone un plan, la ruleta se queda con uno y nadie ha impuesto el suyo.' },
      { title: 'A qué jugamos', text: 'Juego de mesa, videojuego o prueba: sortea el siguiente juego, o quién empieza la partida.' },
    ],
    faqTitle: 'Preguntas sobre la ruleta de decisiones',
    faq: [
      { q: '¿Qué es una ruleta de decisiones?', a: 'Una ruleta dividida en porciones, una por cada opción que escribes. La giras y se detiene en una porción al azar: esa es tu respuesta. Sirve para decidir cuando varias opciones te valen, a solas o en grupo.' },
      { q: '¿El resultado es realmente aleatorio?', a: 'Sí. El punto donde se detiene la ruleta se sortea con crypto.getRandomValues(), el generador criptográfico del navegador, y todas las opciones ocupan porciones iguales. Cada giro es independiente: que una opción salga dos veces seguidas es normal.' },
      { q: '¿Cuántas opciones puedo poner?', a: 'No hay un límite fijo; hacen falta al menos dos para girar. Con muchas opciones las porciones se estrechan y los textos largos se abrevian en la ruleta, pero el ticket del resultado muestra la opción completa.' },
      { q: '¿Puedo dar más probabilidad a una opción?', a: 'En esta ruleta no: todas las porciones son iguales y dos líneas idénticas cuentan como una. Para que una opción pese más, usa la <a class="link-ink" href="/ruleta-con-porcentajes">ruleta con porcentajes</a>, donde cada porción tiene su propio porcentaje.' },
      { q: '¿Se guarda mi lista?', a: 'Sí, en tu navegador: la encuentras en la próxima visita desde el mismo dispositivo, sin crear una cuenta. Solo llega a nuestros servidores si la compartes: «Compartir» guarda una copia tras un enlace corto y también ofrece un enlace que no guarda nada. Para borrarla, vacía la lista con la papelera.' },
      { q: '¿Hay que registrarse o instalar algo?', a: 'No. La ruleta funciona en el navegador del móvil, de la tableta o del ordenador, gratis y sin registro.' },
      { q: '¿Y si la pregunta es de sí o no?', a: 'Escribe solo Sí y No: una posibilidad entre dos para cada uno. La <a class="link-ink" href="/ruleta-si-o-no">ruleta sí o no</a> está hecha para eso, con «quizás» opcional y un marcador de respuestas; para un simple cara o cruz, tienes el <a class="link-ink" href="/cara-o-cruz">cara o cruz online</a>.' },
      { q: '¿En qué se diferencia de una ruleta de la suerte?', a: 'En el mecanismo, en nada: las dos giran y se detienen al azar. En una ruleta de la suerte suele haber premios o nombres en las porciones; en la de decisiones están tus opciones. Para sortear entre personas, usa la <a class="link-ink" href="/rueda-de-la-suerte">ruleta de nombres</a>.' },
    ],
    linksTitle: 'Otras formas de echarlo a suertes',
    links: [
      { href: '/ruleta-si-o-no', title: 'Ruleta sí o no', desc: 'Una pregunta, una respuesta: sí o no con la misma probabilidad, y «quizás» si quieres.' },
      { href: '/cara-o-cruz', title: 'Cara o cruz', desc: '¿Solo dos opciones? Una moneda, exactamente 50/50.' },
      { href: '/ruleta-con-porcentajes', title: 'Ruleta con porcentajes', desc: 'Dale a cada opción su propio peso, por ejemplo 60\u00A0% y 40\u00A0%.' },
      { href: '/sorteo-online', title: 'Sorteo online', desc: 'Una ruleta para cualquier lista, con un enlace para compartirla.' },
      { href: '/rueda-de-la-suerte', title: 'Ruleta de nombres', desc: 'Para elegir a una persona en vez de una opción: quién empieza, quién paga, quién sale a la pizarra.' },
      { href: '/generador-de-nombres', title: 'Generador de nombres', desc: 'Una lista, un nombre al azar, en un giro.' },
    ],
  },

  pt: {
    path: '/roleta-de-decisoes',
    locale: 'pt_BR',
    title: 'Roleta de decisões: gire a roleta e decida na sorte',
    description: 'Escreva suas opções e gire: a roleta sorteia uma delas, com a mesma chance para todas. O que comer, o que assistir, de quem é a vez… Grátis, sem cadastro.',
    h1: 'Roleta de decisões',
    sub: 'Escreva as opções, gire e pronto: decidido',
    homeLabel: 'Início',
    crumb: 'Roleta de decisões',
    options: ['Pizza', 'Hambúrguer', 'Sushi', 'Churrasco', 'Lasanha', 'Pastel'],
    stepsTitle: 'Como usar a roleta de decisões',
    steps: [
      { title: 'Escreva suas opções', text: 'Uma por linha, na lista ao lado da roleta (embaixo dela, no celular). Para começar do zero, esvazie os exemplos com a lixeira ou cole sua lista por cima: ela substitui os exemplos.' },
      { title: 'Gire a roleta', text: 'Clique em “Girar a roleta” ou na própria roleta. No celular, também dá para deslizar o dedo para o lado em cima dela.' },
      { title: 'Veja o que saiu', text: 'A opção sorteada aparece em um bilhete, com data e hora. “Girar de novo” repete o giro; “Remover vencedor e girar novamente” tira essa opção e sorteia entre as outras.' },
    ],
    factsTitle: 'Um sorteio limpo entre as suas opções',
    factsLede: 'O que a roleta faz e os ajustes que vale a pena conhecer.',
    facts: [
      { title: 'A mesma chance para cada opção', text: 'Cada linha ocupa uma fatia do mesmo tamanho, e o ponto em que a roleta para é sorteado com crypto.getRandomValues(), o gerador criptográfico do navegador. Cada giro é independente dos anteriores.' },
      { title: 'Várias opções em um giro só', text: 'Aumente “Número de vencedores” para 2 ou mais e sorteie, por exemplo, três filmes de uma vez, sem repetir. A animação passa então para um tabuleiro com uma bola por escolha; em “Animação”, você volta para “Roda”.' },
      { title: 'Uma lista que vai esvaziando', text: 'Ative “Remover cada vencedor da roleta”: cada opção sorteada sai da roleta, bom para dividir tarefas ou definir uma ordem. “Colocar todos de volta” traz todas de novo.' },
      { title: 'Sua lista fica com você', text: 'Ela é salva no seu navegador, neste aparelho, e está lá na próxima visita. Ela só chega aos nossos servidores se você a compartilhar, com um link curto que guarda uma cópia. Embaixo da roleta, “Sorteios recentes” guarda os cinco últimos resultados.' },
    ],
    whyTitle: 'Quando deixar a sorte decidir',
    why: [
      'Decidir na sorte é coisa antiga: todo mundo já resolveu alguma disputa no par ou ímpar ou no uni-duni-tê. A roleta faz o mesmo com quantas opções você quiser, e sem que ninguém saiba de antemão onde a contagem vai parar. Faz sentido usá-la justamente quando escolher está difícil. Marvin Minsky registra o paradoxo em <em>The Society of Mind</em> (1986) e o atribui ao cientista da computação e físico Edward Fredkin: quanto mais parecidas duas opções, mais difícil é escolher e menos a escolha importa. Se todas servem, sortear é o jeito mais barato de decidir.',
      `O sorteio tem ainda um segundo efeito, medido por pesquisadores da Universidade de Basileia em dois experimentos (<a ${JAFFE}>PLOS ONE, 2019</a>). Os participantes escolhiam entre dois pratos em cada etapa de um menu de restaurante. Quando uma moeda ou um dado apontava antes para um dos dois, sem obrigar ninguém a nada, eles sentiam com mais clareza qual preferiam; já as escolhas não dependiam do que tinha saído. Faça o mesmo: se a roleta parar em “Lasanha” e bater uma decepção, você acabou de descobrir que queria outra coisa, e nada obriga você a obedecer.`,
      'Duas regras evitam dor de cabeça. Coloque na roleta só opções que você topa seguir: aquela que entrou “só para ver” pode sair logo no primeiro giro. E, em grupo, combinem antes de girar se vale o primeiro resultado; senão, cada um gira até sair o que queria. Para o que envolve sua saúde, seu dinheiro ou outra pessoa, a roleta pode desempatar entre dois caminhos já pensados, não pensar por você.',
    ],
    usesTitle: 'Para que serve uma roleta de decisões',
    uses: [
      { title: 'O que comer hoje', text: 'Pizza, hambúrguer, japonês ou o que tem na geladeira: anote a sugestão de cada um e deixe a roleta encerrar a discussão.' },
      { title: 'O que assistir', text: 'Cole sua lista de filmes e séries e sorteie o de hoje, em vez de passar a noite rolando o catálogo.' },
      { title: 'De quem é a vez', text: 'Lavar a louça, tirar o lixo, pagar a conta: coloque os nomes e gire. Com “Remover cada vencedor da roleta”, ninguém repete até você colocar todos de volta.' },
      { title: 'Por onde começar', text: 'Tarefas demais ou matérias para revisar? Faça a lista e deixe a roleta escolher a primeira: o mais difícil costuma ser começar.' },
      { title: 'O programa do fim de semana', text: 'Praia, trilha, cinema ou barzinho: cada um sugere um programa, a roleta fica com um e ninguém impôs o seu.' },
      { title: 'Qual jogo jogar', text: 'Jogo de tabuleiro, videogame ou desafio: sorteie o próximo jogo, ou quem começa a partida.' },
    ],
    faqTitle: 'Perguntas sobre a roleta de decisões',
    faq: [
      { q: 'O que é uma roleta de decisões?', a: 'É uma roleta dividida em fatias, uma para cada opção que você escreve. Você gira e ela para em uma fatia ao acaso: essa é a resposta. Também chamada de roleta da decisão, serve para escolher quando várias opções agradam, sozinho ou em grupo.' },
      { q: 'O resultado é mesmo aleatório? Dá para manipular?', a: 'É aleatório. O ponto em que a roleta para é sorteado com crypto.getRandomValues(), o gerador criptográfico do navegador, e todas as opções ocupam fatias iguais. Nesta roleta não existe ajuste para favorecer uma opção, e cada giro é independente: a mesma opção sair duas vezes seguidas é normal.' },
      { q: 'Quantas opções posso colocar?', a: 'Não há limite fixo; são necessárias pelo menos duas para girar. Com muitas opções, as fatias ficam estreitas e os textos longos são abreviados na roleta, mas o bilhete do resultado mostra a opção inteira.' },
      { q: 'Dá para dar mais chance a uma opção?', a: 'Nesta roleta, não: todas as fatias são iguais, e duas linhas idênticas contam como uma. Para uma opção pesar mais, use a <a class="link-ink" href="/roleta-com-porcentagem">roleta com porcentagem</a>, em que cada fatia tem a sua própria porcentagem.' },
      { q: 'Minha lista fica salva?', a: 'Sim, no seu navegador: ela aparece na próxima visita pelo mesmo aparelho, sem cadastro. Ela só chega aos nossos servidores se você a compartilhar: “Compartilhar” guarda uma cópia por trás de um link curto e também oferece um link que não salva nada. Para apagar, esvazie a lista com a lixeira.' },
      { q: 'Preciso instalar um aplicativo?', a: 'Não. A roleta abre direto no navegador do celular, do tablet ou do computador, grátis e sem cadastro.' },
      { q: 'E se a pergunta for de sim ou não?', a: 'Escreva só Sim e Não: uma chance em duas para cada. A <a class="link-ink" href="/roleta-sim-ou-nao">roleta sim ou não</a> foi feita para isso, com “talvez” opcional e um placar das respostas; para um simples cara ou coroa, use o <a class="link-ink" href="/cara-ou-coroa">cara ou coroa online</a>.' },
      { q: 'Esta roleta é um jogo de azar?', a: 'Não. Aqui não há apostas, dinheiro nem prêmios: a roleta só sorteia uma das opções que você mesmo escreveu. Não tem relação com a roleta de cassino nem com sites de apostas.' },
    ],
    linksTitle: 'Outras formas de decidir na sorte',
    links: [
      { href: '/roleta-sim-ou-nao', title: 'Roleta sim ou não', desc: 'Uma pergunta, uma resposta: sim ou não com a mesma chance, e “talvez” se quiser.' },
      { href: '/cara-ou-coroa', title: 'Cara ou coroa', desc: 'Só duas opções? Uma moeda, exatamente 50/50.' },
      { href: '/roleta-com-porcentagem', title: 'Roleta com porcentagem', desc: 'Dê a cada opção o seu próprio peso, como 60% e 40%.' },
      { href: '/sorteio-online', title: 'Sorteio online', desc: 'Uma roleta para qualquer lista, com um link para compartilhar.' },
      { href: '/roleta-de-nomes', title: 'Roleta de nomes', desc: 'Para sortear uma pessoa em vez de uma opção: quem começa, quem paga, quem apresenta.' },
      { href: '/amigo-secreto', title: 'Amigo secreto', desc: 'Um link privado por pessoa, sem e-mail nem cadastro.' },
    ],
  },

  de: {
    path: '/entscheidungsrad',
    locale: 'de_DE',
    title: 'Entscheidungsrad online: Rad drehen und entscheiden lassen',
    description: 'Trag deine Optionen ein und dreh das Rad: Es wählt eine per Zufall, mit gleicher Chance für alle. Essen, Film, Aufgaben, Ausflug … Kostenlos, ohne Anmeldung.',
    h1: 'Entscheidungsrad',
    sub: 'Optionen eintragen, drehen, entschieden',
    homeLabel: 'Startseite',
    crumb: 'Entscheidungsrad',
    options: ['Pizza', 'Döner', 'Sushi', 'Burger', 'Nudeln', 'Schnitzel'],
    stepsTitle: 'So benutzt du das Entscheidungsrad',
    steps: [
      { title: 'Trag deine Optionen ein', text: 'Eine pro Zeile, in die Liste neben dem Rad (auf dem Handy darunter). Für einen leeren Start lösch die Beispiele mit dem Papierkorb, oder füg deine Liste einfach darüber ein: Sie ersetzt die Beispiele.' },
      { title: 'Dreh das Rad', text: 'Klick auf „Rad drehen“ oder direkt auf das Rad. Auf dem Handy reicht auch ein Wisch nach links oder rechts über das Rad.' },
      { title: 'Lies das Ergebnis', text: 'Die gezogene Option erscheint auf einem Ticket, mit Datum und Uhrzeit. „Erneut drehen“ dreht noch einmal; „Gewinner entfernen und neu drehen“ nimmt diese Option heraus und lost unter den übrigen.' },
    ],
    factsTitle: 'Eine faire Auslosung unter deinen Optionen',
    factsLede: 'Was das Rad macht und welche Einstellungen sich lohnen.',
    facts: [
      { title: 'Gleiche Chance für jede Option', text: 'Jede Zeile bekommt ein gleich großes Feld, und die Stelle, an der das Rad stehen bleibt, wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator des Browsers. Jede Drehung ist unabhängig von den vorigen.' },
      { title: 'Mehrere Optionen mit einer Drehung', text: 'Stell „Anzahl der Gewinner“ auf 2 oder mehr und zieh zum Beispiel drei Filme auf einmal, ohne Wiederholung. Die Animation wechselt dann zu einem Roulette mit einer Kugel pro Wahl; unter „Animation“ kommst du zurück zum Rad.' },
      { title: 'Eine Liste, die sich leert', text: 'Schalt „Jeden Gewinner vom Rad nehmen“ ein: Jede gezogene Option verlässt das Rad, praktisch zum Verteilen von Aufgaben oder für eine Reihenfolge. „Alle zurück aufs Rad“ holt sie wieder.' },
      { title: 'Deine Liste bleibt bei dir', text: 'Sie wird in deinem Browser gespeichert, auf diesem Gerät, und ist beim nächsten Besuch wieder da. Auf unsere Server kommt sie nur, wenn du sie über einen kurzen Link teilst, der eine Kopie speichert. Unter dem Rad hält „Letzte Ziehungen“ die fünf letzten Ergebnisse fest.' },
    ],
    whyTitle: 'Wann der Zufall entscheiden darf',
    why: [
      'Wer die Wahl hat, hat die Qual, und zwar ausgerechnet dann, wenn es am wenigsten darauf ankommt. Marvin Minsky beschreibt dieses Paradox in <em>The Society of Mind</em> (1986) und schreibt es dem Informatiker und Physiker Edward Fredkin zu: Je ähnlicher sich zwei Möglichkeiten sind, desto schwerer fällt die Entscheidung und desto weniger hängt von ihr ab. So verhungert Buridans Esel zwischen zwei gleich großen Heuhaufen. Wenn dir alle Optionen recht sind, ist Auslosen kein Ausweichen, sondern der billigste Weg zu einer Entscheidung, und fairer als „Ene, mene, muh“, bei dem der Abzählende ausrechnen kann, wen es trifft.',
      `Das Auslosen hat noch eine zweite Wirkung, die Forschende der Universität Basel in zwei Experimenten gemessen haben (<a ${JAFFE}>PLOS ONE, 2019</a>). Die Teilnehmenden wählten bei jedem Gang eines Restaurantmenüs zwischen zwei Gerichten. Zeigte vorher eine Münze oder ein Würfel unverbindlich auf eines der beiden, spürten sie deutlicher, welches sie lieber wollten; ihre Wahl hing dabei nicht davon ab, worauf der Zufall gezeigt hatte. Mach es genauso: Bleibt das Rad auf „Nudeln“ stehen und du bist enttäuscht, weißt du jetzt, dass du etwas anderes wolltest, und nichts zwingt dich, dem Rad zu gehorchen.`,
      'Zwei Regeln ersparen Ärger. Schreib nur Optionen aufs Rad, mit denen du leben kannst: Was du „nur mal so“ eingetragen hast, kann gleich bei der ersten Drehung kommen. Und zu mehreren gilt: vor dem Drehen ausmachen, ob das erste Ergebnis zählt, sonst dreht jeder so lange, bis seins kommt. Bei allem, was deine Gesundheit, dein Geld oder andere Menschen betrifft, kann das Rad zwischen zwei durchdachten Wegen den Ausschlag geben, aber nicht für dich nachdenken.',
    ],
    usesTitle: 'Wofür ein Entscheidungsrad gut ist',
    uses: [
      { title: 'Was essen wir heute?', text: 'Pizza, Döner, Sushi oder Reste aus dem Kühlschrank: Jeder nennt eine Idee, und das Rad beendet die Diskussion.' },
      { title: 'Film oder Serie', text: 'Füg deine Merkliste ein und lose den Film für heute Abend aus, statt den ganzen Abend durch den Katalog zu scrollen.' },
      { title: 'Wer ist dran?', text: 'Abwasch, Müll rausbringen, die nächste Runde zahlen: Namen eintragen und drehen. Mit „Jeden Gewinner vom Rad nehmen“ kommt niemand zweimal dran, bis du alle zurück aufs Rad holst.' },
      { title: 'Womit anfangen?', text: 'Zu viele Aufgaben oder Fächer zum Lernen? Schreib sie auf und lass das Rad die erste bestimmen: Anfangen ist oft das Schwerste.' },
      { title: 'Ausflug am Wochenende', text: 'See, Wandern, Museum oder Kino: Jeder schlägt etwas vor, das Rad nimmt eins davon, und niemand hat sich durchgesetzt.' },
      { title: 'Was spielen wir?', text: 'Brettspiel, Videospiel oder Aufgabe: Lose das nächste Spiel aus, oder wer anfängt.' },
    ],
    faqTitle: 'Fragen zum Entscheidungsrad',
    faq: [
      { q: 'Was ist ein Entscheidungsrad?', a: 'Ein Rad mit einem Feld für jede Option, die du einträgst. Du drehst es, und es bleibt zufällig auf einem Feld stehen: Das ist deine Antwort. Man nutzt es, wenn mehrere Möglichkeiten in Ordnung sind, allein oder in der Gruppe.' },
      { q: 'Was ist der Unterschied zu einem Glücksrad?', a: 'Technisch keiner: Beide drehen sich und bleiben zufällig auf einem Feld stehen. Auf einem Glücksrad stehen meist Preise oder Namen, auf dem Entscheidungsrad deine Optionen. Für Namen und Verlosungen gibt es hier das <a class="link-ink" href="/zufallsgenerator">Glücksrad online</a>.' },
      { q: 'Ist das Entscheidungsrad fair?', a: 'Ja. Die Stelle, an der das Rad stehen bleibt, wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator des Browsers, und alle Optionen haben gleich große Felder. Jede Drehung ist unabhängig: Dass eine Option zweimal hintereinander kommt, ist normal.' },
      { q: 'Wie viele Optionen passen aufs Rad?', a: 'Es gibt keine feste Grenze; zum Drehen brauchst du mindestens zwei. Bei vielen Optionen werden die Felder schmal und lange Texte auf dem Rad gekürzt, das Ticket mit dem Ergebnis zeigt die Option aber vollständig.' },
      { q: 'Kann ich einer Option mehr Chancen geben?', a: 'Auf diesem Rad nicht: Alle Felder sind gleich groß, und zwei gleiche Zeilen zählen nur einmal. Soll eine Option mehr Gewicht haben, nimm das <a class="link-ink" href="/gluecksrad-mit-prozent">Glücksrad mit Prozent</a>, bei dem jedes Feld seinen eigenen Prozentsatz bekommt.' },
      { q: 'Wird meine Liste gespeichert?', a: 'Ja, in deinem Browser: Beim nächsten Besuch auf demselben Gerät ist sie wieder da, ohne Konto. Auf unsere Server kommt sie nur, wenn du sie teilst: „Teilen“ speichert eine Kopie hinter einem kurzen Link und bietet auch einen Link, der nichts speichert. Zum Löschen leere die Liste mit dem Papierkorb.' },
      { q: 'Gibt es das Entscheidungsrad als App?', a: 'Eine App brauchst du nicht: Das Rad läuft im Browser auf Handy, Tablet und Computer, kostenlos und ohne Anmeldung.' },
      { q: 'Und bei einer Ja-oder-Nein-Frage?', a: 'Trag einfach Ja und Nein ein: Jede Antwort hat dann eine Chance von 50\u00A0%. Dafür gemacht ist das <a class="link-ink" href="/ja-oder-nein">Ja-oder-Nein-Rad</a>, auf Wunsch mit „Vielleicht“ und einem Zähler; für Kopf oder Zahl gibt es den <a class="link-ink" href="/kopf-oder-zahl">Münzwurf online</a>.' },
    ],
    linksTitle: 'Andere Wege, den Zufall entscheiden zu lassen',
    links: [
      { href: '/ja-oder-nein', title: 'Ja-oder-Nein-Rad', desc: 'Eine Frage, eine Antwort: Ja oder Nein mit gleicher Chance, auf Wunsch mit „Vielleicht“.' },
      { href: '/kopf-oder-zahl', title: 'Kopf oder Zahl', desc: 'Nur zwei Optionen? Eine Münze, exakt 50/50.' },
      { href: '/gluecksrad-mit-prozent', title: 'Glücksrad mit Prozent', desc: 'Gib jeder Option ihr eigenes Gewicht, zum Beispiel 60\u00A0% und 40\u00A0%.' },
      { href: '/zufallsgenerator', title: 'Glücksrad online', desc: 'Ein Rad für jede Liste, mit einem Link zum Teilen.' },
      { href: '/namenrad', title: 'Glücksrad mit Namen', desc: 'Für eine Person statt einer Option: wer anfängt, wer zahlt, wer vorträgt.' },
      { href: '/wichteln-auslosen', title: 'Wichteln auslosen', desc: 'Ein privater Link pro Person, ohne E-Mail und ohne Anmeldung.' },
    ],
  },

  it: {
    path: '/ruota-delle-decisioni',
    locale: 'it_IT',
    title: 'Ruota delle decisioni: gira e lascia decidere il caso',
    description: 'Scrivi le tue opzioni e gira: la ruota ne estrae una a caso, con la stessa probabilità per tutte. Cena, film, turni, gita… Gratis, senza registrazione.',
    h1: 'Ruota delle decisioni',
    sub: 'Scrivi le opzioni, gira e la scelta è fatta',
    homeLabel: 'Home',
    crumb: 'Ruota delle decisioni',
    options: ['Pizza', 'Sushi', 'Hamburger', 'Carbonara', 'Piadina', 'Kebab'],
    stepsTitle: 'Come usare la ruota delle decisioni',
    steps: [
      { title: 'Scrivi le tue opzioni', text: 'Una per riga, nell\'elenco accanto alla ruota (sotto, sul telefono). Per partire da zero, svuota gli esempi con il cestino oppure incolla il tuo elenco sopra: li sostituisce.' },
      { title: 'Gira la ruota', text: 'Premi «Gira la ruota» oppure tocca la ruota stessa. Sul telefono puoi anche farla partire scorrendo il dito di lato.' },
      { title: 'Leggi che cosa è uscito', text: 'L\'opzione estratta compare su un biglietto, con data e ora. «Gira di nuovo» ripete il giro; «Rimuovi vincitore e rigira» toglie quell\'opzione ed estrae tra le altre.' },
    ],
    factsTitle: 'Un\'estrazione pulita tra le tue opzioni',
    factsLede: 'Che cosa fa la ruota e quali impostazioni conviene conoscere.',
    facts: [
      { title: 'La stessa probabilità per ogni opzione', text: 'Ogni riga occupa uno spicchio della stessa grandezza, e il punto in cui la ruota si ferma è estratto con crypto.getRandomValues(), il generatore crittografico del browser. Ogni giro è indipendente dai precedenti.' },
      { title: 'Più opzioni con un solo giro', text: 'Porta «Numero di vincitori» a 2 o più per estrarre, per esempio, tre film in una volta, senza ripetizioni. L\'animazione passa allora a una roulette con una pallina per scelta; in «Animazione» puoi tornare alla ruota.' },
      { title: 'Un elenco che si svuota', text: 'Attiva «Togli ogni vincitore dalla ruota»: ogni opzione estratta lascia la ruota, comodo per dividere le faccende o stabilire un ordine. «Rimetti tutti sulla ruota» le riporta tutte.' },
      { title: 'Il tuo elenco resta con te', text: 'Viene salvato nel tuo browser, su questo dispositivo, e lo ritrovi alla prossima visita. Arriva sui nostri server solo se lo condividi, con un link breve che ne conserva una copia. Sotto la ruota, «Estrazioni recenti» conserva gli ultimi cinque risultati.' },
    ],
    whyTitle: 'Quando lasciar decidere il caso',
    why: [
      'L\'imbarazzo della scelta pesa di più proprio quando conta di meno. Marvin Minsky riporta questo paradosso in <em>The Society of Mind</em> (1986) e lo attribuisce all\'informatico e fisico Edward Fredkin: più due alternative si somigliano, più è difficile scegliere e meno importa che cosa scegli. È la storia dell\'asino di Buridano, morto di fame tra due mucchi di fieno identici. Quando tutte le opzioni ti vanno bene, estrarre a sorte non è una resa: è il modo meno costoso di decidere, e più onesto di «ambarabà ciccì coccò», dove chi fa la conta può sapere su chi andrà a finire.',
      `L'estrazione ha anche un secondo effetto, misurato da ricercatori dell'Università di Basilea in due esperimenti (<a ${JAFFE}>PLOS ONE, 2019</a>). I partecipanti sceglievano tra due piatti per ogni portata di un menu di ristorante. Quando una moneta o un dado indicava prima uno dei due, senza alcun obbligo, sentivano con più chiarezza quale preferivano; le loro scelte, invece, non dipendevano da ciò che era uscito. Fai lo stesso: se la ruota si ferma su «Carbonara» e ci resti male, hai appena scoperto che volevi altro, e niente ti obbliga a obbedirle.`,
      'Due regole evitano discussioni. Metti sulla ruota solo opzioni che sei disposto a seguire: quella aggiunta «tanto per provare» può uscire al primo giro. E in gruppo, decidete prima di girare se vale il primo risultato; altrimenti ognuno rigira finché non esce il suo. Per ciò che riguarda la salute, i soldi o un\'altra persona, la ruota può fare da spareggio tra due strade già ragionate, non ragionare al posto tuo.',
    ],
    usesTitle: 'A che cosa serve una ruota delle decisioni',
    uses: [
      { title: 'Che cosa si mangia stasera', text: 'Pizza, sushi, carbonara o quello che c\'è in frigo: ognuno propone un\'idea e la ruota chiude la discussione.' },
      { title: 'Film o serie', text: 'Incolla la tua lista di titoli da vedere ed estrai quello di stasera, invece di passare la serata a scorrere il catalogo.' },
      { title: 'A chi tocca', text: 'Lavare i piatti, buttare la spazzatura, offrire il prossimo giro: inserisci i nomi e gira. Con «Togli ogni vincitore dalla ruota», nessuno esce due volte finché non rimetti tutti.' },
      { title: 'Da dove cominciare', text: 'Troppe cose da fare o materie da ripassare? Fai l\'elenco e lascia che la ruota scelga la prima: spesso il difficile è iniziare.' },
      { title: 'La gita del weekend', text: 'Mare, montagna, museo o cinema: ognuno propone una meta, la ruota ne tiene una e nessuno ha imposto la sua.' },
      { title: 'A che cosa giochiamo', text: 'Gioco da tavolo, videogioco o penitenza: estrai il prossimo gioco, o chi comincia.' },
    ],
    faqTitle: 'Domande sulla ruota delle decisioni',
    faq: [
      { q: 'Che cos\'è una ruota delle decisioni?', a: 'Una ruota divisa in spicchi, uno per ogni opzione che scrivi. La giri e si ferma su uno spicchio a caso: quella è la risposta. Serve a decidere quando più opzioni ti vanno bene, da solo o in gruppo.' },
      { q: 'Il risultato è davvero casuale?', a: 'Sì. Il punto in cui la ruota si ferma è estratto con crypto.getRandomValues(), il generatore crittografico del browser, e tutte le opzioni occupano spicchi uguali. Ogni giro è indipendente: che la stessa opzione esca due volte di fila è normale.' },
      { q: 'Quante opzioni posso inserire?', a: 'Non c\'è un limite fisso; ne servono almeno due per girare. Con molte opzioni gli spicchi si restringono e i testi lunghi vengono abbreviati sulla ruota, ma il biglietto del risultato mostra l\'opzione per intero.' },
      { q: 'Posso dare più probabilità a un\'opzione?', a: 'Su questa ruota no: tutti gli spicchi sono uguali e due righe identiche contano una volta sola. Per far pesare di più un\'opzione, usa la <a class="link-ink" href="/ruota-con-percentuali">ruota con percentuali</a>, dove ogni spicchio ha la sua percentuale.' },
      { q: 'Il mio elenco viene salvato?', a: 'Sì, nel tuo browser: lo ritrovi alla prossima visita dallo stesso dispositivo, senza account. Arriva sui nostri server solo se lo condividi: «Condividi» ne conserva una copia dietro un link breve e offre anche un link che non salva nulla. Per cancellarlo, svuota l\'elenco con il cestino.' },
      { q: 'Devo installare un\'app?', a: 'No. La ruota funziona nel browser del telefono, del tablet o del computer, gratis e senza registrazione.' },
      { q: 'E se la domanda è da sì o no?', a: 'Scrivi soltanto Sì e No: una probabilità su due per ciascuno. La <a class="link-ink" href="/ruota-si-o-no">ruota sì o no</a> è fatta apposta, con «forse» facoltativo e un conteggio delle risposte; per un semplice testa o croce c\'è il <a class="link-ink" href="/testa-o-croce">testa o croce online</a>.' },
      { q: 'Che differenza c\'è con una ruota della fortuna?', a: 'Nel meccanismo nessuna: entrambe girano e si fermano a caso. Su una ruota della fortuna di solito ci sono premi o nomi; sulla ruota delle decisioni ci sono le tue opzioni. Per estrarre una persona, usa la <a class="link-ink" href="/ruota-dei-nomi">ruota dei nomi</a>.' },
    ],
    linksTitle: 'Altri modi per lasciar decidere il caso',
    links: [
      { href: '/ruota-si-o-no', title: 'Ruota sì o no', desc: 'Una domanda, una risposta: sì o no con la stessa probabilità, e «forse» se vuoi.' },
      { href: '/testa-o-croce', title: 'Testa o croce', desc: 'Solo due opzioni? Una moneta, esattamente 50/50.' },
      { href: '/ruota-con-percentuali', title: 'Ruota con percentuali', desc: 'Dai a ogni opzione il suo peso, per esempio 60% e 40%.' },
      { href: '/sorteggio-online', title: 'Sorteggio online', desc: 'Una ruota per qualsiasi elenco, con un link per condividerla.' },
      { href: '/ruota-dei-nomi', title: 'Ruota dei nomi', desc: 'Per scegliere una persona invece di un\'opzione: chi comincia, chi paga, chi viene interrogato.' },
      { href: '/babbo-natale-segreto', title: 'Babbo Natale segreto', desc: 'Un link privato a testa, senza email né registrazione.' },
    ],
  },
};

/** The same wheel in six languages: every page of the cluster names all the others. */
export const DECISION_HREFLANG = [
  { hreflang: 'en', href: `${SITE}/decision-wheel` },
  ...(Object.keys(DECISION_PAGES) as DecisionLang[]).map((lang) => ({ hreflang: lang, href: SITE + DECISION_PAGES[lang].path })),
  { hreflang: 'x-default', href: `${SITE}/decision-wheel` },
];
