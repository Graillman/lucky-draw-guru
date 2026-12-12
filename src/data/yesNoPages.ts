// The yes or no wheel in French, Spanish, Portuguese, German and Italian: the
// texts of each page (components/YesNoPage.astro). The English page has its own
// file (pages/yes-no-wheel.astro) and shares the hreflang cluster below.
//
// Every page says the same things as the English one: even odds, the browser's
// cryptographic generator, a question that is never stored or sent. The names
// of the buttons and modes quoted here are the ones the wheel shows
// (components/YesNoWheelIsland.tsx).

export type YesNoLang = 'fr' | 'es' | 'pt' | 'de' | 'it';

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface Link { href: string; title: string; desc: string }

export interface YesNoPage {
  path: string;
  locale: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  /** Home page of the language, for the breadcrumb. */
  homeLabel: string;
  crumb: string;
  stepsTitle: string;
  steps: Item[];
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  researchTitle: string;
  research: string[];
  usesTitle: string;
  uses: Item[];
  faqTitle: string;
  faq: QA[];
  linksTitle: string;
  links: Link[];
}

const SITE = 'https://realwheelpicker.com';
const LEVITT = 'href="https://www.nber.org/papers/w22487" rel="noopener" hreflang="en"';

export const YESNO_PAGES: Record<YesNoLang, YesNoPage> = {
  fr: {
    path: '/roue-oui-ou-non',
    locale: 'fr_FR',
    title: 'Roue oui ou non\u202F: posez votre question, réponse à 50/50',
    description: 'Vous hésitez\u202F? Posez votre question, lancez la roue\u202F: oui ou non à chances égales. Soulagement ou déception\u202F? Votre réaction peut être un indice. Gratuit.',
    h1: 'Roue oui ou non',
    sub: 'Posez, lancez, laissez le hasard répondre',
    homeLabel: 'Accueil',
    crumb: 'Roue oui ou non',
    stepsTitle: 'Comment utiliser la roue oui ou non',
    steps: [
      { title: 'Posez votre question', text: 'Écrivez-la dans le champ à côté de la roue, ou gardez-la en tête. Elle s\'affiche avec la réponse.' },
      { title: 'Lancez la roue', text: 'Appuyez sur le bouton, cliquez sur la roue, appuyez sur Espace, ou sur Entrée dans le champ de la question.' },
      { title: 'Lisez la réponse', text: 'OUI, NON ou PEUT-ÊTRE s\'affiche en grand, puis s\'ajoute au compteur à côté de la roue, avec votre question.' },
    ],
    factsTitle: 'Pourquoi la réponse est équitable',
    factsLede: 'Ce qui se passe entre votre clic et la réponse.',
    facts: [
      { title: 'Exactement équilibrée', text: 'En mode «\u202FOui ou non\u202F», la moitié des parts dit OUI et l\'autre moitié dit NON. Avec «\u202Fpeut-être\u202F», chaque réponse occupe un tiers de la roue.' },
      { title: 'Un hasard cryptographique', text: 'Chaque tirage utilise crypto.getRandomValues(), le générateur cryptographique du navigateur. Personne, pas même nous, ne peut prévoir ni orienter la réponse.' },
      { title: 'Chaque tour repart de zéro', text: 'Trois NON d\'affilée ne rendent pas le OUI plus probable au tour suivant. Sur un grand nombre de tours, le compteur s\'équilibre.' },
      { title: 'Votre question reste chez vous', text: 'Elle n\'est ni enregistrée ni envoyée\u202F: fermez la page et elle disparaît.' },
    ],
    researchTitle: 'Ce que dit la recherche sur les décisions confiées au hasard',
    research: [
      `L'économiste Steven Levitt a proposé à des milliers de personnes bloquées devant une décision de la jouer à pile ou face. Pour les grands choix, comme quitter un emploi ou mettre fin à une relation, celles à qui la pièce disait de changer ont plus souvent sauté le pas, se disaient plus satisfaites de leur décision et plus heureuses six mois plus tard que celles à qui elle disait de ne rien changer. Sa conclusion\u202F: nous sommes souvent trop prudents devant les choix qui changent une vie. L'étude a paru en 2021 dans <a ${LEVITT}>The Review of Economic Studies</a>.`,
      'Une vieille astuce marche avec n\'importe quelle roue\u202F: lancez-la, puis observez ce que vous ressentez devant la réponse. Le soulagement ou la déception vous dit quelle réponse vous espériez avant que la roue s\'arrête.',
    ],
    usesTitle: 'Quand une roue oui ou non rend service',
    uses: [
      { title: 'Les petits choix du quotidien', text: 'Dessert ou pas, courir maintenant ou ce soir, répondre aujourd\'hui ou demain\u202F: le genre de choix où les deux réponses conviennent.' },
      { title: 'Sortir d\'une impasse', text: 'Deux personnes, deux avis, personne pour trancher. La roue tranche, et nul ne peut dire qu\'elle a pris parti.' },
      { title: 'Jeux et soirées', text: 'Le joueur a-t-il droit à un tour de plus\u202F? Action ou vérité\u202F? La roue décide sur-le-champ.' },
      { title: 'Savoir ce que vous voulez vraiment', text: 'Lancez la roue avant un choix que vous repoussez. Si la réponse vous déçoit, vous savez laquelle vous espériez.' },
    ],
    faqTitle: 'Questions sur la roue oui ou non',
    faq: [
      { q: 'La roue oui ou non est-elle vraiment à 50/50\u202F?', a: 'Oui. En mode «\u202FOui ou non\u202F», la roue compte autant de parts OUI que de parts NON, et la part gagnante est tirée avec crypto.getRandomValues(). Sur un grand nombre de tours, le compteur s\'approche de moitié-moitié\u202F; sur quelques tours, les séries sont normales.' },
      { q: 'Peut-on ajouter «\u202Fpeut-être\u202F»\u202F?', a: 'Oui\u202F: choisissez «\u202FOui, non ou peut-être\u202F» à côté de la roue. Chaque réponse a alors une chance sur trois.' },
      { q: 'Peut-on changer les chances, par exemple 70\u202F% de oui\u202F?', a: 'Pas sur cette roue, qui est faite pour être équilibrée. Pour vos propres chances, utilisez la <a class="link-ink" href="/tirage-au-sort-pondere">roue avec pourcentage</a>\u202F: saisissez Oui et Non et donnez un pourcentage à chacun.' },
      { q: 'Est-ce la même chose qu\'un pile ou face\u202F?', a: 'Les chances sont les mêmes\u202F: une sur deux. La roue ajoute «\u202Fpeut-être\u202F», un compteur et votre question à l\'écran. Pour tirer à pile ou face avec une pièce, utilisez le <a class="link-ink" href="/pile-ou-face">pile ou face en ligne</a>.' },
      { q: 'Ma question est-elle enregistrée\u202F?', a: 'Non. Elle reste sur la page jusqu\'à ce que vous la fermiez, et n\'est jamais envoyée à un serveur.' },
      { q: 'Faut-il laisser une roue prendre une décision importante\u202F?', a: 'Servez-vous-en pour départager des options qui vous conviennent toutes les deux. La recherche suggère qu\'un coup de pouce vers le changement tourne souvent bien, mais vous connaissez votre situation, pas la roue.' },
    ],
    linksTitle: 'D\'autres façons de décider',
    links: [
      { href: '/pile-ou-face', title: 'Pile ou face', desc: 'Une pièce qui tourne en l\'air, exactement 50/50.' },
      { href: '/roue-de-decision', title: 'Roue de décision', desc: 'Plus de deux options\u202F? Écrivez-les et lancez la roue.' },
      { href: '/tirage-au-sort', title: 'Tirage au sort', desc: 'Une roue pour n\'importe quelle liste, avec tous les réglages.' },
      { href: '/tirage-au-sort-pondere', title: 'Roue avec pourcentage', desc: 'Vos propres chances, par exemple 70\u202F% de oui et 30\u202F% de non.' },
      { href: '/roue-des-noms', title: 'Roue des noms', desc: 'Tirez un prénom au hasard, en classe ou entre amis.' },
      { href: '/tirage-aleatoire', title: 'Tirage aléatoire', desc: 'Une liste, un nom, en un clic.' },
      { href: '/jeu-de-la-bouteille', title: 'Jeu de la bouteille', desc: 'Faites tourner la bouteille pour désigner quelqu\'un.' },
      { href: '/tirage-au-sort-nombres', title: 'Tirage au sort de nombres', desc: 'Un ou plusieurs nombres entre deux bornes, avec ou sans doublon.' },
      { href: '/ordre-de-passage-aleatoire', title: 'Ordre de passage aléatoire', desc: 'Une liste mélangée et numérotée, pour savoir qui commence.' },
    ],
  },

  es: {
    path: '/ruleta-si-o-no',
    locale: 'es_ES',
    title: 'Ruleta sí o no: haz tu pregunta y gira, respuesta 50/50',
    description: '¿No te decides? Haz tu pregunta y gira: sí o no con la misma probabilidad. ¿Alivio o decepción? Tu reacción puede ser una pista. Gratis, sin apuestas.',
    h1: 'Ruleta sí o no',
    sub: 'Pregunta, gira y deja que responda el azar',
    homeLabel: 'Inicio',
    crumb: 'Ruleta sí o no',
    stepsTitle: 'Cómo usar la ruleta sí o no',
    steps: [
      { title: 'Haz tu pregunta', text: 'Escríbela en el campo junto a la ruleta, o simplemente piénsala. Se muestra junto a la respuesta.' },
      { title: 'Gira la ruleta', text: 'Pulsa el botón, haz clic en la ruleta, pulsa Espacio, o Intro en el campo de la pregunta.' },
      { title: 'Lee la respuesta', text: 'SÍ, NO o QUIZÁS aparece en grande y se suma al marcador junto a la ruleta, con tu pregunta.' },
    ],
    factsTitle: 'Por qué la respuesta es justa',
    factsLede: 'Lo que ocurre entre tu clic y la respuesta.',
    facts: [
      { title: 'Exactamente equilibrada', text: 'En el modo «Sí o no», la mitad de las porciones dice SÍ y la otra mitad dice NO. Con «quizás», cada respuesta ocupa un tercio de la ruleta.' },
      { title: 'Azar criptográfico', text: 'Cada giro se sortea con crypto.getRandomValues(), el generador criptográfico del navegador. Nadie, ni siquiera nosotros, puede predecir ni dirigir la respuesta.' },
      { title: 'Cada giro empieza de cero', text: 'Tres NO seguidos no hacen que el SÍ sea más probable en el siguiente giro. A lo largo de muchos giros, el marcador se equilibra.' },
      { title: 'Tu pregunta se queda contigo', text: 'No se guarda ni se envía a ningún sitio: cierra la página y desaparece.' },
    ],
    researchTitle: 'Qué dice la investigación sobre dejar decidir al azar',
    research: [
      `El economista Steven Levitt propuso a miles de personas atascadas ante una decisión que la echaran a cara o cruz. En las grandes decisiones, como dejar un trabajo o terminar una relación, quienes recibieron de la moneda la indicación de cambiar dieron el paso con más frecuencia, estaban más satisfechos con su decisión y eran más felices seis meses después que quienes recibieron la indicación de seguir igual. Su conclusión: solemos ser demasiado prudentes ante las decisiones que cambian la vida. El estudio se publicó en 2021 en <a ${LEVITT}>The Review of Economic Studies</a>.`,
      'Un viejo truco funciona con cualquier ruleta: gira y fíjate en lo que sientes ante la respuesta. El alivio o la decepción te dicen qué respuesta querías antes de que la ruleta se detuviera.',
    ],
    usesTitle: 'Cuándo ayuda una ruleta sí o no',
    uses: [
      { title: 'Pequeñas decisiones del día', text: 'Postre o no, salir a correr ahora o esta noche, responder hoy o mañana: el tipo de decisión en que cualquiera de las dos respuestas vale.' },
      { title: 'Salir de un empate', text: 'Dos personas, dos opiniones, nadie que desempate. La ruleta lo hace, y nadie puede decir que tomó partido.' },
      { title: 'Juegos y fiestas', text: '¿El jugador tiene un turno extra? ¿Verdad o reto? Que la ruleta decida en el momento.' },
      { title: 'Saber lo que quieres de verdad', text: 'Gira antes de una decisión que llevas tiempo aplazando. Si la respuesta te decepciona, ya sabes cuál esperabas.' },
    ],
    faqTitle: 'Preguntas sobre la ruleta sí o no',
    faq: [
      { q: '¿La ruleta sí o no es realmente 50/50?', a: 'Sí. En el modo «Sí o no», la ruleta tiene tantas porciones SÍ como porciones NO, y la porción ganadora se sortea con crypto.getRandomValues(). A lo largo de muchos giros el marcador se acerca a mitad y mitad; en pocos giros, las rachas son normales.' },
      { q: '¿Puedo añadir «quizás»?', a: 'Sí: elige «Sí, no o quizás» junto a la ruleta. Cada respuesta tiene entonces una posibilidad entre tres.' },
      { q: '¿Puedo cambiar las probabilidades, por ejemplo un 70\u00A0% de sí?', a: 'No en esta ruleta, que está hecha para ser equilibrada. Para tus propias probabilidades, usa la <a class="link-ink" href="/ruleta-con-porcentajes">ruleta con porcentajes</a>: escribe Sí y No y dale un porcentaje a cada uno.' },
      { q: '¿Es lo mismo que lanzar una moneda?', a: 'Las probabilidades son las mismas: una entre dos. La ruleta añade «quizás», un marcador y tu pregunta en pantalla. Para jugar a cara o cruz con una moneda, usa el <a class="link-ink" href="/cara-o-cruz">cara o cruz online</a>.' },
      { q: '¿Se guarda mi pregunta?', a: 'No. Se queda en la página hasta que la cierras y nunca se envía a un servidor.' },
      { q: '¿Debería una ruleta tomar una decisión importante?', a: 'Úsala para desempatar entre opciones que te valen por igual. La investigación sugiere que un empujón hacia el cambio suele salir bien, pero tú conoces tu situación y la ruleta no.' },
    ],
    linksTitle: 'Otras formas de decidir',
    links: [
      { href: '/cara-o-cruz', title: 'Cara o cruz', desc: 'Una moneda que gira en el aire, exactamente 50/50.' },
      { href: '/ruleta-de-decisiones', title: 'Ruleta de decisiones', desc: '¿Más de dos opciones? Escríbelas y gira la ruleta.' },
      { href: '/sorteo-online', title: 'Sorteo online', desc: 'Una ruleta para cualquier lista, con todos los ajustes.' },
      { href: '/ruleta-con-porcentajes', title: 'Ruleta con porcentajes', desc: 'Tus propias probabilidades, como 70\u00A0% de sí y 30\u00A0% de no.' },
      { href: '/rueda-de-la-suerte', title: 'Ruleta de nombres', desc: 'Elige un nombre al azar, en clase o entre amigos.' },
      { href: '/amigo-invisible', title: 'Amigo invisible', desc: 'Un enlace privado por persona, sin correo ni registro.' },
    ],
  },

  pt: {
    path: '/roleta-sim-ou-nao',
    locale: 'pt_BR',
    title: 'Roleta sim ou não: faça a pergunta e gire, resposta 50/50',
    description: 'Não consegue decidir? Faça a pergunta e gire: sim ou não com a mesma chance. Alívio ou decepção? Sua reação pode ser uma pista. Grátis, sem apostas.',
    h1: 'Roleta sim ou não',
    sub: 'Pergunte, gire e deixe o acaso responder',
    homeLabel: 'Início',
    crumb: 'Roleta sim ou não',
    stepsTitle: 'Como usar a roleta sim ou não',
    steps: [
      { title: 'Faça sua pergunta', text: 'Digite no campo ao lado da roleta, ou apenas pense nela. Ela aparece junto com a resposta.' },
      { title: 'Gire a roleta', text: 'Clique no botão, clique na roleta, aperte Espaço, ou Enter no campo da pergunta.' },
      { title: 'Leia a resposta', text: 'SIM, NÃO ou TALVEZ aparece em letras grandes e entra no placar ao lado da roleta, com a sua pergunta.' },
    ],
    factsTitle: 'Por que a resposta é justa',
    factsLede: 'O que acontece entre o seu clique e a resposta.',
    facts: [
      { title: 'Exatamente equilibrada', text: 'No modo “Sim ou não”, metade das fatias diz SIM e metade diz NÃO. Com “talvez”, cada resposta ocupa um terço da roleta.' },
      { title: 'Acaso criptográfico', text: 'Cada giro é sorteado com crypto.getRandomValues(), o gerador criptográfico do navegador. Ninguém, nem nós, consegue prever ou direcionar a resposta.' },
      { title: 'Cada giro começa do zero', text: 'Três NÃO seguidos não tornam o SIM mais provável no giro seguinte. Ao longo de muitos giros, o placar se equilibra.' },
      { title: 'Sua pergunta fica com você', text: 'Ela não é salva nem enviada a lugar nenhum: feche a página e ela some.' },
    ],
    researchTitle: 'O que a pesquisa diz sobre deixar o acaso decidir',
    research: [
      `O economista Steven Levitt propôs a milhares de pessoas travadas diante de uma decisão que deixassem um cara ou coroa resolver. Nas grandes escolhas, como pedir demissão ou terminar um relacionamento, quem ouviu da moeda que devia mudar mudou com mais frequência, ficou mais satisfeito com a decisão e estava mais feliz seis meses depois do que quem ouviu que devia deixar tudo como estava. A conclusão dele: costumamos ser cautelosos demais diante de escolhas que mudam a vida. O estudo saiu em 2021 na <a ${LEVITT}>The Review of Economic Studies</a>.`,
      'Um truque antigo funciona com qualquer roleta: gire e repare no que você sente diante da resposta. O alívio ou a decepção mostram qual resposta você queria antes de a roleta parar.',
    ],
    usesTitle: 'Quando uma roleta sim ou não ajuda',
    uses: [
      { title: 'Pequenas escolhas do dia a dia', text: 'Sobremesa ou não, correr agora ou à noite, responder hoje ou amanhã: o tipo de escolha em que qualquer resposta serve.' },
      { title: 'Sair de um impasse', text: 'Duas pessoas, duas opiniões, ninguém para desempatar. A roleta desempata, e ninguém pode dizer que ela tomou partido.' },
      { title: 'Jogos e festas', text: 'O jogador ganha uma rodada extra? Verdade ou desafio? Deixe a roleta decidir na hora.' },
      { title: 'Descobrir o que você quer de verdade', text: 'Gire antes de uma escolha que você vive adiando. Se a resposta decepcionar, você já sabe qual esperava.' },
    ],
    faqTitle: 'Perguntas sobre a roleta sim ou não',
    faq: [
      { q: 'A roleta sim ou não é mesmo 50/50?', a: 'Sim. No modo “Sim ou não”, a roleta tem tantas fatias SIM quanto fatias NÃO, e a fatia vencedora é sorteada com crypto.getRandomValues(). Ao longo de muitos giros, o placar chega perto de meio a meio; em poucos giros, sequências são normais.' },
      { q: 'Posso adicionar “talvez”?', a: 'Sim: escolha “Sim, não ou talvez” ao lado da roleta. Cada resposta passa a ter uma chance em três.' },
      { q: 'Posso mudar as chances, como 70% de sim?', a: 'Não nesta roleta, feita para ser equilibrada. Para definir suas próprias chances, use a <a class="link-ink" href="/roleta-com-porcentagem">roleta com porcentagem</a>: digite Sim e Não e dê uma porcentagem a cada um.' },
      { q: 'É a mesma coisa que jogar uma moeda?', a: 'As chances são as mesmas: uma em duas. A roleta acrescenta o “talvez”, um placar e a sua pergunta na tela. Para um cara ou coroa com moeda, use o <a class="link-ink" href="/cara-ou-coroa">cara ou coroa online</a>.' },
      { q: 'Minha pergunta fica salva?', a: 'Não. Ela fica na página até você fechá-la e nunca é enviada a um servidor.' },
      { q: 'Uma roleta deveria tomar uma decisão importante?', a: 'Use-a para desempatar entre opções que servem igualmente para você. A pesquisa sugere que um empurrão em direção à mudança costuma dar certo, mas quem conhece a sua situação é você, não a roleta.' },
    ],
    linksTitle: 'Outras formas de decidir',
    links: [
      { href: '/cara-ou-coroa', title: 'Cara ou coroa', desc: 'Uma moeda que gira no ar, exatamente 50/50.' },
      { href: '/roleta-de-decisoes', title: 'Roleta de decisões', desc: 'Mais de duas opções? Escreva todas e gire a roleta.' },
      { href: '/sorteio-online', title: 'Sorteio online', desc: 'Uma roleta para qualquer lista, com todos os ajustes.' },
      { href: '/roleta-com-porcentagem', title: 'Roleta com porcentagem', desc: 'Suas próprias chances, como 70% de sim e 30% de não.' },
      { href: '/roleta-de-nomes', title: 'Roleta de nomes', desc: 'Sorteie um nome, na sala de aula ou entre amigos.' },
      { href: '/amigo-secreto', title: 'Amigo secreto', desc: 'Um link privado por pessoa, sem e-mail nem cadastro.' },
    ],
  },

  de: {
    path: '/ja-oder-nein',
    locale: 'de_DE',
    title: 'Ja-oder-Nein-Rad: Frage stellen, drehen, Chance 50/50',
    description: 'Unentschlossen? Frage stellen, Rad drehen: Ja oder Nein bei gleicher Chance. Erleichtert oder enttäuscht? Deine Reaktion kann ein Hinweis sein. Kostenlos.',
    h1: 'Ja-oder-Nein-Rad',
    sub: 'Fragen, drehen, den Zufall antworten lassen',
    homeLabel: 'Startseite',
    crumb: 'Ja oder Nein',
    stepsTitle: 'So benutzt du das Ja-oder-Nein-Rad',
    steps: [
      { title: 'Stell deine Frage', text: 'Tipp sie in das Feld neben dem Rad, oder behalte sie einfach im Kopf. Sie wird zusammen mit der Antwort angezeigt.' },
      { title: 'Dreh das Rad', text: 'Klick auf den Knopf oder auf das Rad, drück die Leertaste, oder Enter im Fragefeld.' },
      { title: 'Lies die Antwort', text: 'JA, NEIN oder VIELLEICHT erscheint in großer Schrift und kommt mit deiner Frage in den Zähler neben dem Rad.' },
    ],
    factsTitle: 'Warum die Antwort fair ist',
    factsLede: 'Was zwischen deinem Klick und der Antwort passiert.',
    facts: [
      { title: 'Genau ausgeglichen', text: 'Im Modus „Ja oder Nein“ steht auf der Hälfte der Felder JA und auf der anderen Hälfte NEIN. Mit „Vielleicht“ hat jede Antwort ein Drittel des Rads.' },
      { title: 'Kryptografischer Zufall', text: 'Jede Drehung wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator des Browsers. Niemand, auch wir nicht, kann die Antwort vorhersagen oder lenken.' },
      { title: 'Jede Drehung beginnt bei null', text: 'Dreimal NEIN in Folge macht JA bei der nächsten Drehung nicht wahrscheinlicher. Über viele Drehungen gleicht sich der Zähler aus.' },
      { title: 'Deine Frage bleibt bei dir', text: 'Sie wird weder gespeichert noch irgendwohin gesendet: Schließ die Seite, und sie ist weg.' },
    ],
    researchTitle: 'Was die Forschung über Zufallsentscheidungen sagt',
    research: [
      `Der Ökonom Steven Levitt bat Tausende Menschen, die vor einer Entscheidung feststeckten, einen Münzwurf entscheiden zu lassen. Bei großen Entscheidungen, etwa einen Job zu kündigen oder eine Beziehung zu beenden, setzten diejenigen, denen die Münze zur Veränderung riet, diese häufiger um, waren zufriedener mit ihrer Entscheidung und ein halbes Jahr später glücklicher als diejenigen, denen sie riet, alles beim Alten zu lassen. Sein Fazit: Bei lebensverändernden Entscheidungen sind Menschen oft zu vorsichtig. Die Studie erschien 2021 in <a ${LEVITT}>The Review of Economic Studies</a>.`,
      'Ein alter Trick funktioniert mit jedem Rad: Dreh es und achte darauf, wie du dich bei der Antwort fühlst. Erleichterung oder Enttäuschung verraten dir, welche Antwort du dir gewünscht hast, bevor das Rad stehen blieb.',
    ],
    usesTitle: 'Wann ein Ja-oder-Nein-Rad hilft',
    uses: [
      { title: 'Kleine Alltagsfragen', text: 'Nachtisch oder nicht, jetzt laufen gehen oder heute Abend, heute antworten oder morgen: Fragen, bei denen beide Antworten in Ordnung sind.' },
      { title: 'Ein Patt auflösen', text: 'Zwei Leute, zwei Meinungen, niemand, der entscheidet. Das Rad entscheidet, und keiner kann sagen, es habe Partei ergriffen.' },
      { title: 'Spiele und Partys', text: 'Gibt es eine Extrarunde? Wahrheit oder Pflicht? Lass das Rad auf der Stelle entscheiden.' },
      { title: 'Herausfinden, was du wirklich willst', text: 'Dreh das Rad vor einer Entscheidung, die du immer wieder aufschiebst. Wenn dich die Antwort enttäuscht, weißt du, auf welche du gehofft hast.' },
    ],
    faqTitle: 'Fragen zum Ja-oder-Nein-Rad',
    faq: [
      { q: 'Ist das Ja-oder-Nein-Rad wirklich 50/50?', a: 'Ja. Im Modus „Ja oder Nein“ hat das Rad genauso viele JA-Felder wie NEIN-Felder, und das Gewinnfeld wird mit crypto.getRandomValues() ausgelost. Über viele Drehungen nähert sich der Zähler der Hälfte; bei wenigen Drehungen sind Serien normal.' },
      { q: 'Kann ich „Vielleicht“ hinzufügen?', a: 'Ja: Wähle neben dem Rad „Ja, Nein oder Vielleicht“. Dann hat jede Antwort eine Chance von einem Drittel.' },
      { q: 'Kann ich die Chancen ändern, etwa 70\u00A0% Ja?', a: 'Nicht auf diesem Rad, das bewusst ausgeglichen ist. Für eigene Chancen nimm das <a class="link-ink" href="/gluecksrad-mit-prozent">Glücksrad mit Prozent</a>: Trag Ja und Nein ein und gib jedem einen Prozentsatz.' },
      { q: 'Ist das dasselbe wie ein Münzwurf?', a: 'Die Chancen sind dieselben: 50\u00A0%. Das Rad bietet zusätzlich „Vielleicht“, einen Zähler und deine Frage auf dem Bildschirm. Für Kopf oder Zahl mit einer Münze nimm den <a class="link-ink" href="/kopf-oder-zahl">Münzwurf online</a>.' },
      { q: 'Wird meine Frage gespeichert?', a: 'Nein. Sie bleibt auf der Seite, bis du sie schließt, und wird nie an einen Server gesendet.' },
      { q: 'Sollte ein Rad eine wichtige Entscheidung treffen?', a: 'Nutz es, um zwischen Optionen zu entscheiden, mit denen du gleich gut leben könntest. Die Forschung legt nahe, dass ein Anstoß zur Veränderung oft gut ausgeht, aber du kennst deine Lage, das Rad nicht.' },
    ],
    linksTitle: 'Andere Wege zu entscheiden',
    links: [
      { href: '/kopf-oder-zahl', title: 'Kopf oder Zahl', desc: 'Eine Münze, die durch die Luft wirbelt, exakt 50/50.' },
      { href: '/entscheidungsrad', title: 'Entscheidungsrad', desc: 'Mehr als zwei Optionen? Trag sie ein und dreh das Rad.' },
      { href: '/zufallsgenerator', title: 'Glücksrad online', desc: 'Ein Rad für jede Liste, mit allen Einstellungen.' },
      { href: '/gluecksrad-mit-prozent', title: 'Glücksrad mit Prozent', desc: 'Eigene Chancen, zum Beispiel 70\u00A0% Ja und 30\u00A0% Nein.' },
      { href: '/namenrad', title: 'Glücksrad mit Namen', desc: 'Einen Namen auslosen, im Unterricht oder unter Freunden.' },
      { href: '/wichteln-auslosen', title: 'Wichteln auslosen', desc: 'Ein privater Link pro Person, ohne E-Mail und ohne Anmeldung.' },
    ],
  },

  it: {
    path: '/ruota-si-o-no',
    locale: 'it_IT',
    title: 'Ruota sì o no: fai la domanda e gira, risposta 50/50',
    description: 'Non sai decidere? Fai la domanda e gira: sì o no con la stessa probabilità. Sollievo o delusione? La tua reazione può essere un indizio. Gratis.',
    h1: 'Ruota sì o no',
    sub: 'Chiedi, gira e lascia rispondere il caso',
    homeLabel: 'Home',
    crumb: 'Ruota sì o no',
    stepsTitle: 'Come usare la ruota sì o no',
    steps: [
      { title: 'Fai la tua domanda', text: 'Scrivila nel campo accanto alla ruota, oppure tienila a mente. Viene mostrata insieme alla risposta.' },
      { title: 'Gira la ruota', text: 'Premi il pulsante, clicca sulla ruota, premi Spazio, oppure Invio nel campo della domanda.' },
      { title: 'Leggi la risposta', text: 'SÌ, NO o FORSE appare a grandi lettere e si aggiunge al conteggio accanto alla ruota, insieme alla tua domanda.' },
    ],
    factsTitle: 'Perché la risposta è equa',
    factsLede: 'Che cosa succede tra il tuo clic e la risposta.',
    facts: [
      { title: 'Esattamente equilibrata', text: 'In modalità «Sì o no», metà degli spicchi dice SÌ e metà dice NO. Con «forse», ogni risposta occupa un terzo della ruota.' },
      { title: 'Casualità crittografica', text: 'Ogni giro è estratto con crypto.getRandomValues(), il generatore crittografico del browser. Nessuno, nemmeno noi, può prevedere o pilotare la risposta.' },
      { title: 'Ogni giro riparte da zero', text: 'Tre NO di fila non rendono il SÌ più probabile al giro successivo. Su molti giri, il conteggio si riequilibra.' },
      { title: 'La tua domanda resta con te', text: 'Non viene salvata né inviata da nessuna parte: chiudi la pagina e sparisce.' },
    ],
    researchTitle: 'Cosa dice la ricerca sul lasciar decidere il caso',
    research: [
      `L'economista Steven Levitt ha proposto a migliaia di persone bloccate davanti a una decisione di affidarla a un testa o croce. Per le grandi scelte, come lasciare un lavoro o chiudere una relazione, chi si è sentito dire dalla moneta di cambiare lo ha fatto più spesso, era più soddisfatto della decisione e più felice sei mesi dopo rispetto a chi si è sentito dire di lasciare tutto com'era. La sua conclusione: davanti alle scelte che cambiano la vita tendiamo a essere troppo prudenti. Lo studio è uscito nel 2021 su <a ${LEVITT}>The Review of Economic Studies</a>.`,
      'Un vecchio trucco funziona con qualsiasi ruota: gira, poi osserva che cosa provi davanti alla risposta. Il sollievo o la delusione ti dicono quale risposta volevi prima che la ruota si fermasse.',
    ],
    usesTitle: 'Quando serve una ruota sì o no',
    uses: [
      { title: 'Piccole scelte di ogni giorno', text: 'Dolce o no, correre adesso o stasera, rispondere oggi o domani: il tipo di scelta in cui vanno bene entrambe le risposte.' },
      { title: 'Uscire da uno stallo', text: 'Due persone, due opinioni, nessuno che faccia da arbitro. La ruota decide, e nessuno può dire che abbia preso le parti di qualcuno.' },
      { title: 'Giochi e feste', text: 'Il giocatore ha diritto a un turno in più? Obbligo o verità? Lascia decidere la ruota sul momento.' },
      { title: 'Capire che cosa vuoi davvero', text: 'Gira prima di una scelta che continui a rimandare. Se la risposta ti delude, sai già quale speravi.' },
    ],
    faqTitle: 'Domande sulla ruota sì o no',
    faq: [
      { q: 'La ruota sì o no è davvero 50/50?', a: 'Sì. In modalità «Sì o no» la ruota ha tanti spicchi SÌ quanti spicchi NO, e lo spicchio vincente è estratto con crypto.getRandomValues(). Su molti giri il conteggio si avvicina a metà e metà; su pochi giri, le serie sono normali.' },
      { q: 'Posso aggiungere «forse»?', a: 'Sì: scegli «Sì, no o forse» accanto alla ruota. Ogni risposta ha allora una probabilità su tre.' },
      { q: 'Posso cambiare le probabilità, per esempio 70% di sì?', a: 'Non su questa ruota, pensata per essere equilibrata. Per probabilità tue, usa la <a class="link-ink" href="/ruota-con-percentuali">ruota con percentuali</a>: inserisci Sì e No e assegna una percentuale a ciascuno.' },
      { q: 'È come lanciare una moneta?', a: 'Le probabilità sono le stesse: una su due. La ruota aggiunge «forse», un conteggio e la tua domanda sullo schermo. Per un testa o croce con una moneta, usa il <a class="link-ink" href="/testa-o-croce">testa o croce online</a>.' },
      { q: 'La mia domanda viene salvata?', a: 'No. Resta sulla pagina finché non la chiudi e non viene mai inviata a un server.' },
      { q: 'Una ruota dovrebbe prendere una decisione importante?', a: 'Usala per scegliere tra opzioni che ti vanno bene allo stesso modo. La ricerca suggerisce che una spinta verso il cambiamento spesso va a finire bene, ma la tua situazione la conosci tu, non la ruota.' },
    ],
    linksTitle: 'Altri modi per decidere',
    links: [
      { href: '/testa-o-croce', title: 'Testa o croce', desc: 'Una moneta che ruota in aria, esattamente 50/50.' },
      { href: '/ruota-delle-decisioni', title: 'Ruota delle decisioni', desc: 'Più di due opzioni? Scrivile e gira la ruota.' },
      { href: '/sorteggio-online', title: 'Sorteggio online', desc: 'Una ruota per qualsiasi elenco, con tutte le impostazioni.' },
      { href: '/ruota-con-percentuali', title: 'Ruota con percentuali', desc: 'Probabilità tue, per esempio 70% di sì e 30% di no.' },
      { href: '/ruota-dei-nomi', title: 'Ruota dei nomi', desc: 'Estrai un nome a caso, in classe o tra amici.' },
      { href: '/babbo-natale-segreto', title: 'Babbo Natale segreto', desc: 'Un link privato a testa, senza email né registrazione.' },
    ],
  },
};

/** The same wheel in six languages: every page of the cluster names all the others. */
export const YESNO_HREFLANG = [
  { hreflang: 'en', href: `${SITE}/yes-no-wheel` },
  ...(Object.keys(YESNO_PAGES) as YesNoLang[]).map((lang) => ({ hreflang: lang, href: SITE + YESNO_PAGES[lang].path })),
  { hreflang: 'x-default', href: `${SITE}/yes-no-wheel` },
];
