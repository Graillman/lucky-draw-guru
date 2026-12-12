// The yes or no wheel in French, Spanish, Portuguese, German and Italian: the
// texts of each page (components/YesNoPage.astro). The English page has its own
// file (pages/yes-no-wheel.astro) and shares the hreflang cluster below.
//
// Every page says the same things as the English one, in the same order: how
// it works (three steps), why the answer is fair (four facts), six questions in
// an accordion (how it works, is it random, examples of questions, what to do
// with an answer you do not like, wheel or coin, important decisions), then
// the other tools, the decision wheel first. People scan: the conclusion comes
// first, a paragraph is three lines at most, the long answers are folded.
// The names of the buttons and options quoted here are the ones the wheel
// shows (i18n/yesNoWords.ts).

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
    title: 'Roue oui ou non : posez votre question, réponse à 50/50',
    description: 'Vous hésitez ? Posez votre question, lancez la roue : oui ou non à chances égales. Soulagement ou déception ? Votre réaction peut être un indice. Gratuit.',
    h1: 'Roue oui ou non',
    sub: 'Posez, lancez, laissez le hasard répondre',
    homeLabel: 'Accueil',
    crumb: 'Roue oui ou non',
    stepsTitle: 'Comment utiliser la roue oui ou non',
    steps: [
      { title: 'Posez votre question', text: 'Écrivez-la dans le champ, ou gardez-la en tête : le champ est facultatif.' },
      { title: 'Lancez la roue', text: 'Touchez la roue ou le bouton, ou appuyez sur Espace. La réponse est tirée à chances égales.' },
      { title: 'Lisez la réponse, puis votre réaction', text: 'OUI ou NON s\'affiche en très grand. Observez ensuite votre première réaction : le soulagement ou la déception peut être un indice.' },
    ],
    factsTitle: 'Pourquoi la réponse est équitable',
    factsLede: 'Ce qui se passe entre votre geste et la réponse.',
    facts: [
      { title: 'Exactement équilibrée', text: 'Quatre parts disent OUI, quatre disent NON. Avec « peut-être », chaque réponse a trois parts sur neuf : une chance sur trois.' },
      { title: 'Un tirage cryptographique', text: 'Une part est tirée avec crypto.getRandomValues(), le générateur cryptographique du navigateur, avant que la roue tourne. Personne, pas même nous, ne peut la prévoir ni l\'orienter.' },
      { title: 'Chaque lancer repart de zéro', text: 'Trois NON d\'affilée ne rendent pas le OUI plus probable. Sur beaucoup de lancers, le compteur s\'équilibre ; sur quelques-uns, les séries sont normales.' },
      { title: 'Votre question reste chez vous', text: 'Elle n\'est ni enregistrée ni envoyée : fermez la page et elle disparaît.' },
    ],
    faqTitle: 'Questions sur la roue oui ou non',
    faq: [
      { q: 'Comment fonctionne la roue oui ou non ?', a: 'Écrivez votre question si vous le souhaitez, puis touchez la roue ou appuyez sur Espace. Une part est tirée au hasard et la roue s\'arrête dessus : la moitié des parts dit OUI, l\'autre moitié dit NON. La réponse s\'affiche en très grand, et vous pouvez relancer aussitôt.' },
      { q: 'La roue oui ou non est-elle vraiment aléatoire, à 50/50 ?', a: 'Oui. La roue compte autant de parts OUI que de parts NON, et la part est tirée avec crypto.getRandomValues(), le générateur cryptographique du navigateur. Sur un grand nombre de lancers, le compteur s\'approche de moitié-moitié ; sur quelques lancers, les séries sont normales. Avec l\'option « peut-être », chacune des trois réponses a une chance sur trois.' },
      { q: 'Quelles questions poser à la roue oui ou non ?', a: 'Toute question à laquelle on répond par oui ou par non.<br><strong>Au quotidien :</strong> je commande à manger ce soir ? Je vais courir maintenant ? Je l\'achète ?<br><strong>Entre amis :</strong> on sort ce soir ? Une dernière partie ? Le perdant fait le café ?<br><strong>En classe ou en jeu :</strong> l\'équipe gagne-t-elle un point bonus ? On commence par le quiz ?<br>Pour choisir entre plus de deux options, utilisez la <a class="link-ink" href="/roue-de-decision">roue de décision</a>.' },
      { q: 'Que faire si la réponse ne me plaît pas ?', a: 'Alors la roue a déjà servi à quelque chose. C\'est une vieille astuce, avec une pièce comme avec une roue : lancez, puis observez ce que vous ressentez. Le soulagement ou la déception peut être un indice de la réponse que vous espériez ; les boutons sous la réponse servent à cela. Vous restez libre de décider autrement, ou de relancer.' },
      { q: 'Roue oui ou non ou pile ou face : quelle différence ?', a: 'Aucune pour les chances : une sur deux dans les deux cas. La roue affiche votre question avec la réponse, tient un compteur, peut ajouter « peut-être » et vous demande votre première réaction. Pour une pièce, utilisez le <a class="link-ink" href="/pile-ou-face">pile ou face en ligne</a> ; pour vos propres chances, par exemple 70 % de oui, la <a class="link-ink" href="/tirage-au-sort-pondere">roue avec pourcentage</a>.' },
      { q: 'Peut-on laisser une roue décider d\'une chose importante ?', a: `Servez-vous-en pour départager deux options qui vous conviennent, pas pour votre santé, votre argent ou votre sécurité. L'économiste Steven Levitt a proposé à des milliers de personnes bloquées devant une décision de la jouer à pile ou face : celles à qui la pièce disait de changer ont plus souvent sauté le pas et se disaient plus heureuses six mois plus tard (<a ${LEVITT}>The Review of Economic Studies</a>, 2021). Vous connaissez votre situation, pas la roue.` },
    ],
    linksTitle: 'D\'autres façons de décider',
    links: [
      { href: '/roue-de-decision', title: 'Roue de décision', desc: 'Plus de deux options ? Écrivez-les et lancez la roue.' },
      { href: '/pile-ou-face', title: 'Pile ou face', desc: 'Une pièce qui tourne en l\'air, exactement 50/50.' },
      { href: '/tirage-au-sort-pondere', title: 'Roue avec pourcentage', desc: 'Vos propres chances, par exemple 70 % de oui et 30 % de non.' },
      { href: '/tirage-au-sort', title: 'Tirage au sort', desc: 'Une roue pour n\'importe quelle liste, avec tous les réglages.' },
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
      { title: 'Haz tu pregunta', text: 'Escríbela en el campo o piénsala: el campo es opcional.' },
      { title: 'Gira la ruleta', text: 'Toca la ruleta o el botón, o pulsa Espacio. La respuesta se sortea con la misma probabilidad.' },
      { title: 'Lee la respuesta y tu reacción', text: 'SÍ o NO aparece en letras muy grandes. Fíjate después en tu primera reacción: el alivio o la decepción puede ser una pista.' },
    ],
    factsTitle: 'Por qué la respuesta es justa',
    factsLede: 'Lo que ocurre entre tu toque y la respuesta.',
    facts: [
      { title: 'Exactamente equilibrada', text: 'Cuatro porciones dicen SÍ y cuatro dicen NO. Con «quizás», cada respuesta tiene tres porciones de nueve: una posibilidad entre tres.' },
      { title: 'Un sorteo criptográfico', text: 'Se sortea una porción con crypto.getRandomValues(), el generador criptográfico del navegador, antes de que la ruleta gire. Nadie, ni siquiera nosotros, puede predecirla ni dirigirla.' },
      { title: 'Cada giro empieza de cero', text: 'Tres NO seguidos no hacen más probable el SÍ. En muchos giros el marcador se equilibra; en pocos, las rachas son normales.' },
      { title: 'Tu pregunta se queda contigo', text: 'No se guarda ni se envía a ningún sitio: cierra la página y desaparece.' },
    ],
    faqTitle: 'Preguntas sobre la ruleta sí o no',
    faq: [
      { q: '¿Cómo funciona la ruleta sí o no?', a: 'Escribe tu pregunta si quieres y toca la ruleta o pulsa Espacio. Se sortea una porción al azar y la ruleta se detiene en ella: la mitad de las porciones dice SÍ y la otra mitad dice NO. La respuesta aparece en letras muy grandes y puedes girar de nuevo al instante.' },
      { q: '¿La ruleta sí o no es realmente aleatoria y 50/50?', a: 'Sí. La ruleta tiene tantas porciones SÍ como porciones NO, y la porción se sortea con crypto.getRandomValues(), el generador criptográfico del navegador. En muchos giros el marcador se acerca a mitad y mitad; en pocos giros, las rachas son normales. Con la opción «quizás», cada una de las tres respuestas tiene una posibilidad entre tres.' },
      { q: '¿Qué preguntas puedo hacerle a la ruleta sí o no?', a: 'Cualquier pregunta que se responda con sí o con no.<br><strong>Del día a día:</strong> ¿pido comida esta noche? ¿Salgo a correr ahora? ¿Me lo compro?<br><strong>Entre amigos:</strong> ¿salimos esta noche? ¿Otra partida? ¿El que pierde hace el café?<br><strong>En clase o en un juego:</strong> ¿el equipo gana un punto extra? ¿Empezamos por el cuestionario?<br>Para elegir entre más de dos opciones, usa la <a class="link-ink" href="/ruleta-de-decisiones">ruleta de decisiones</a>.' },
      { q: '¿Y si la respuesta no me gusta?', a: 'Entonces la ruleta ya ha servido de algo. Es un viejo truco, con una moneda o con una ruleta: gira y fíjate en lo que sientes. El alivio o la decepción puede ser una pista de la respuesta que esperabas; para eso están los botones bajo la respuesta. Sigues siendo libre de decidir otra cosa, o de girar de nuevo.' },
      { q: 'Ruleta sí o no o cara o cruz: ¿hay diferencia?', a: 'En las probabilidades, ninguna: una entre dos en ambos casos. La ruleta muestra tu pregunta junto a la respuesta, lleva un marcador, puede añadir «quizás» y te pregunta por tu primera reacción. Para una moneda, usa el <a class="link-ink" href="/cara-o-cruz">cara o cruz online</a>; para tus propias probabilidades, como un 70 % de sí, la <a class="link-ink" href="/ruleta-con-porcentajes">ruleta con porcentajes</a>.' },
      { q: '¿Puede una ruleta decidir algo importante?', a: `Úsala para desempatar entre dos opciones que te valen, no para tu salud, tu dinero o tu seguridad. El economista Steven Levitt propuso a miles de personas atascadas ante una decisión que la echaran a cara o cruz: quienes recibieron de la moneda la indicación de cambiar dieron el paso con más frecuencia y decían ser más felices seis meses después (<a ${LEVITT}>The Review of Economic Studies</a>, 2021). Tú conoces tu situación; la ruleta, no.` },
    ],
    linksTitle: 'Otras formas de decidir',
    links: [
      { href: '/ruleta-de-decisiones', title: 'Ruleta de decisiones', desc: '¿Más de dos opciones? Escríbelas y gira la ruleta.' },
      { href: '/cara-o-cruz', title: 'Cara o cruz', desc: 'Una moneda que gira en el aire, exactamente 50/50.' },
      { href: '/ruleta-con-porcentajes', title: 'Ruleta con porcentajes', desc: 'Tus propias probabilidades, como 70 % de sí y 30 % de no.' },
      { href: '/sorteo-online', title: 'Sorteo online', desc: 'Una ruleta para cualquier lista, con todos los ajustes.' },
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
      { title: 'Faça sua pergunta', text: 'Digite no campo ou apenas pense nela: o campo é opcional.' },
      { title: 'Gire a roleta', text: 'Toque na roleta ou no botão, ou aperte Espaço. A resposta é sorteada com a mesma chance.' },
      { title: 'Leia a resposta e a sua reação', text: 'SIM ou NÃO aparece em letras bem grandes. Depois, repare na sua primeira reação: o alívio ou a decepção pode ser uma pista.' },
    ],
    factsTitle: 'Por que a resposta é justa',
    factsLede: 'O que acontece entre o seu toque e a resposta.',
    facts: [
      { title: 'Exatamente equilibrada', text: 'Quatro fatias dizem SIM e quatro dizem NÃO. Com “talvez”, cada resposta tem três fatias de nove: uma chance em três.' },
      { title: 'Um sorteio criptográfico', text: 'Uma fatia é sorteada com crypto.getRandomValues(), o gerador criptográfico do navegador, antes de a roleta girar. Ninguém, nem nós, consegue prever ou direcionar o resultado.' },
      { title: 'Cada giro começa do zero', text: 'Três NÃO seguidos não tornam o SIM mais provável. Em muitos giros o placar se equilibra; em poucos, sequências são normais.' },
      { title: 'Sua pergunta fica com você', text: 'Ela não é salva nem enviada a lugar nenhum: feche a página e ela some.' },
    ],
    faqTitle: 'Perguntas sobre a roleta sim ou não',
    faq: [
      { q: 'Como funciona a roleta sim ou não?', a: 'Digite sua pergunta, se quiser, e toque na roleta ou aperte Espaço. Uma fatia é sorteada ao acaso e a roleta para nela: metade das fatias diz SIM e metade diz NÃO. A resposta aparece em letras bem grandes, e dá para girar de novo na hora.' },
      { q: 'A roleta sim ou não é mesmo aleatória e 50/50?', a: 'Sim. A roleta tem tantas fatias SIM quanto fatias NÃO, e a fatia é sorteada com crypto.getRandomValues(), o gerador criptográfico do navegador. Em muitos giros o placar chega perto de meio a meio; em poucos giros, sequências são normais. Com a opção “talvez”, cada uma das três respostas tem uma chance em três.' },
      { q: 'Que perguntas posso fazer à roleta sim ou não?', a: 'Qualquer pergunta que se responda com sim ou não.<br><strong>No dia a dia:</strong> peço comida hoje à noite? Vou correr agora? Eu compro?<br><strong>Entre amigos:</strong> a gente sai hoje? Mais uma partida? Quem perde faz o café?<br><strong>Na aula ou no jogo:</strong> o time ganha um ponto extra? Começamos pelo quiz?<br>Para escolher entre mais de duas opções, use a <a class="link-ink" href="/roleta-de-decisoes">roleta de decisões</a>.' },
      { q: 'E se eu não gostar da resposta?', a: 'Então a roleta já serviu para alguma coisa. É um truque antigo, com moeda ou com roleta: gire e repare no que você sente. O alívio ou a decepção pode ser uma pista da resposta que você esperava; os botões abaixo da resposta servem para isso. Você continua livre para decidir outra coisa, ou para girar de novo.' },
      { q: 'Roleta sim ou não ou cara ou coroa: tem diferença?', a: 'Nas chances, nenhuma: uma em duas nos dois casos. A roleta mostra a sua pergunta com a resposta, mantém um placar, pode incluir o “talvez” e pergunta qual foi a sua primeira reação. Para uma moeda, use o <a class="link-ink" href="/cara-ou-coroa">cara ou coroa online</a>; para definir suas próprias chances, como 70% de sim, a <a class="link-ink" href="/roleta-com-porcentagem">roleta com porcentagem</a>.' },
      { q: 'Uma roleta pode decidir algo importante?', a: `Use-a para desempatar entre duas opções que servem para você, não para a sua saúde, o seu dinheiro ou a sua segurança. O economista Steven Levitt propôs a milhares de pessoas travadas diante de uma decisão que deixassem um cara ou coroa resolver: quem ouviu da moeda que devia mudar mudou com mais frequência e dizia estar mais feliz seis meses depois (<a ${LEVITT}>The Review of Economic Studies</a>, 2021). Quem conhece a sua situação é você, não a roleta.` },
    ],
    linksTitle: 'Outras formas de decidir',
    links: [
      { href: '/roleta-de-decisoes', title: 'Roleta de decisões', desc: 'Mais de duas opções? Escreva todas e gire a roleta.' },
      { href: '/cara-ou-coroa', title: 'Cara ou coroa', desc: 'Uma moeda que gira no ar, exatamente 50/50.' },
      { href: '/roleta-com-porcentagem', title: 'Roleta com porcentagem', desc: 'Suas próprias chances, como 70% de sim e 30% de não.' },
      { href: '/sorteio-online', title: 'Sorteio online', desc: 'Uma roleta para qualquer lista, com todos os ajustes.' },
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
    stepsTitle: 'So benutzt du das Ja\u2011oder\u2011Nein\u2011Rad',
    steps: [
      { title: 'Stell deine Frage', text: 'Tipp sie ins Feld oder behalte sie im Kopf: Das Feld ist optional.' },
      { title: 'Dreh das Rad', text: 'Tipp auf das Rad oder den Knopf, oder drück die Leertaste. Die Antwort wird mit gleicher Chance ausgelost.' },
      { title: 'Lies die Antwort, dann deine Reaktion', text: 'JA oder NEIN erscheint in sehr großer Schrift. Achte danach auf deine erste Reaktion: Erleichterung oder Enttäuschung kann ein Hinweis sein.' },
    ],
    factsTitle: 'Warum die Antwort fair ist',
    factsLede: 'Was zwischen deinem Tippen und der Antwort passiert.',
    facts: [
      { title: 'Genau ausgeglichen', text: 'Auf vier Feldern steht JA, auf vier NEIN. Mit „Vielleicht“ hat jede Antwort drei von neun Feldern: eine Chance von einem Drittel.' },
      { title: 'Kryptografisch ausgelost', text: 'Ein Feld wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator des Browsers, bevor sich das Rad dreht. Niemand, auch wir nicht, kann es vorhersagen oder lenken.' },
      { title: 'Jede Drehung beginnt bei null', text: 'Dreimal NEIN in Folge macht JA nicht wahrscheinlicher. Über viele Drehungen gleicht sich der Zähler aus; bei wenigen sind Serien normal.' },
      { title: 'Deine Frage bleibt bei dir', text: 'Sie wird weder gespeichert noch irgendwohin gesendet: Schließ die Seite, und sie ist weg.' },
    ],
    faqTitle: 'Fragen zum Ja\u2011oder\u2011Nein\u2011Rad',
    faq: [
      { q: 'Wie funktioniert das Ja-oder-Nein-Rad?', a: 'Tipp deine Frage ein, wenn du magst, und tipp dann auf das Rad oder drück die Leertaste. Ein Feld wird zufällig ausgelost, und das Rad bleibt darauf stehen: Auf der Hälfte der Felder steht JA, auf der anderen NEIN. Die Antwort erscheint in sehr großer Schrift, und du kannst sofort noch einmal drehen.' },
      { q: 'Ist das Ja-oder-Nein-Rad wirklich zufällig und 50/50?', a: 'Ja. Das Rad hat genauso viele JA-Felder wie NEIN-Felder, und das Feld wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator des Browsers. Über viele Drehungen nähert sich der Zähler der Hälfte; bei wenigen Drehungen sind Serien normal. Mit der Option „Vielleicht“ hat jede der drei Antworten eine Chance von einem Drittel.' },
      { q: 'Welche Fragen kann ich dem Ja-oder-Nein-Rad stellen?', a: 'Jede Frage, die sich mit Ja oder Nein beantworten lässt.<br><strong>Im Alltag:</strong> Bestelle ich heute Abend Essen? Gehe ich jetzt laufen? Kaufe ich es?<br><strong>Unter Freunden:</strong> Gehen wir heute aus? Noch eine Runde? Macht der Verlierer den Kaffee?<br><strong>Im Unterricht oder im Spiel:</strong> Bekommt das Team einen Bonuspunkt? Fangen wir mit dem Quiz an?<br>Für mehr als zwei Optionen nimm das <a class="link-ink" href="/entscheidungsrad">Entscheidungsrad</a>.' },
      { q: 'Was, wenn mir die Antwort nicht gefällt?', a: 'Dann hat das Rad schon geholfen. Es ist ein alter Trick, mit Münze oder Rad: Dreh und achte darauf, was du fühlst. Erleichterung oder Enttäuschung kann ein Hinweis darauf sein, auf welche Antwort du gehofft hast; dafür sind die Knöpfe unter der Antwort da. Du bleibst frei, anders zu entscheiden oder noch einmal zu drehen.' },
      { q: 'Ja-oder-Nein-Rad oder Münzwurf: Gibt es einen Unterschied?', a: 'Bei den Chancen nicht: jeweils 50 %. Das Rad zeigt deine Frage zur Antwort, führt einen Zähler, kann „Vielleicht“ hinzunehmen und fragt nach deiner ersten Reaktion. Für eine Münze nimm den <a class="link-ink" href="/kopf-oder-zahl">Münzwurf online</a>; für eigene Chancen, etwa 70 % Ja, das <a class="link-ink" href="/gluecksrad-mit-prozent">Glücksrad mit Prozent</a>.' },
      { q: 'Sollte ein Rad etwas Wichtiges entscheiden?', a: `Nutz es, um zwischen zwei Optionen zu entscheiden, mit denen du gut leben könntest, nicht für deine Gesundheit, dein Geld oder deine Sicherheit. Der Ökonom Steven Levitt bat Tausende Menschen, die vor einer Entscheidung feststeckten, einen Münzwurf entscheiden zu lassen: Wem die Münze zur Veränderung riet, der setzte sie häufiger um und bezeichnete sich ein halbes Jahr später als glücklicher (<a ${LEVITT}>The Review of Economic Studies</a>, 2021). Du kennst deine Lage, das Rad nicht.` },
    ],
    linksTitle: 'Andere Wege zu entscheiden',
    links: [
      { href: '/entscheidungsrad', title: 'Entscheidungsrad', desc: 'Mehr als zwei Optionen? Trag sie ein und dreh das Rad.' },
      { href: '/kopf-oder-zahl', title: 'Kopf oder Zahl', desc: 'Eine Münze, die durch die Luft wirbelt, exakt 50/50.' },
      { href: '/gluecksrad-mit-prozent', title: 'Glücksrad mit Prozent', desc: 'Eigene Chancen, zum Beispiel 70 % Ja und 30 % Nein.' },
      { href: '/zufallsgenerator', title: 'Glücksrad online', desc: 'Ein Rad für jede Liste, mit allen Einstellungen.' },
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
      { title: 'Fai la tua domanda', text: 'Scrivila nel campo oppure tienila a mente: il campo è facoltativo.' },
      { title: 'Gira la ruota', text: 'Tocca la ruota o il pulsante, oppure premi Spazio. La risposta è estratta con la stessa probabilità.' },
      { title: 'Leggi la risposta, poi la tua reazione', text: 'SÌ o NO appare a lettere molto grandi. Poi osserva la tua prima reazione: il sollievo o la delusione può essere un indizio.' },
    ],
    factsTitle: 'Perché la risposta è equa',
    factsLede: 'Che cosa succede tra il tuo tocco e la risposta.',
    facts: [
      { title: 'Esattamente equilibrata', text: 'Quattro spicchi dicono SÌ e quattro dicono NO. Con «forse», ogni risposta ha tre spicchi su nove: una probabilità su tre.' },
      { title: 'Un\'estrazione crittografica', text: 'Uno spicchio è estratto con crypto.getRandomValues(), il generatore crittografico del browser, prima che la ruota giri. Nessuno, nemmeno noi, può prevederlo o pilotarlo.' },
      { title: 'Ogni giro riparte da zero', text: 'Tre NO di fila non rendono il SÌ più probabile. Su molti giri il conteggio si riequilibra; su pochi, le serie sono normali.' },
      { title: 'La tua domanda resta con te', text: 'Non viene salvata né inviata da nessuna parte: chiudi la pagina e sparisce.' },
    ],
    faqTitle: 'Domande sulla ruota sì o no',
    faq: [
      { q: 'Come funziona la ruota sì o no?', a: 'Scrivi la tua domanda, se vuoi, poi tocca la ruota o premi Spazio. Uno spicchio è estratto a caso e la ruota si ferma lì: metà degli spicchi dice SÌ e metà dice NO. La risposta appare a lettere molto grandi, e puoi girare di nuovo subito.' },
      { q: 'La ruota sì o no è davvero casuale e 50/50?', a: 'Sì. La ruota ha tanti spicchi SÌ quanti spicchi NO, e lo spicchio è estratto con crypto.getRandomValues(), il generatore crittografico del browser. Su molti giri il conteggio si avvicina a metà e metà; su pochi giri, le serie sono normali. Con l\'opzione «forse», ognuna delle tre risposte ha una probabilità su tre.' },
      { q: 'Quali domande posso fare alla ruota sì o no?', a: 'Qualsiasi domanda a cui si risponde con un sì o con un no.<br><strong>Ogni giorno:</strong> ordino da mangiare stasera? Vado a correre adesso? Lo compro?<br><strong>Tra amici:</strong> usciamo stasera? Un\'altra partita? Chi perde fa il caffè?<br><strong>In classe o in un gioco:</strong> la squadra prende un punto bonus? Cominciamo dal quiz?<br>Per scegliere tra più di due opzioni, usa la <a class="link-ink" href="/ruota-delle-decisioni">ruota delle decisioni</a>.' },
      { q: 'E se la risposta non mi piace?', a: 'Allora la ruota è già servita a qualcosa. È un vecchio trucco, con una moneta o con una ruota: gira, poi osserva che cosa provi. Il sollievo o la delusione può essere un indizio della risposta che speravi; i pulsanti sotto la risposta servono a questo. Puoi sempre decidere diversamente, o girare di nuovo.' },
      { q: 'Ruota sì o no o testa o croce: c\'è differenza?', a: 'Nelle probabilità no: una su due in entrambi i casi. La ruota mostra la tua domanda insieme alla risposta, tiene il conteggio, può aggiungere «forse» e ti chiede la tua prima reazione. Per una moneta, usa il <a class="link-ink" href="/testa-o-croce">testa o croce online</a>; per probabilità tue, per esempio 70% di sì, la <a class="link-ink" href="/ruota-con-percentuali">ruota con percentuali</a>.' },
      { q: 'Una ruota può decidere una cosa importante?', a: `Usala per scegliere tra due opzioni che ti vanno bene entrambe, non per la tua salute, i tuoi soldi o la tua sicurezza. L'economista Steven Levitt ha proposto a migliaia di persone bloccate davanti a una decisione di affidarla a un testa o croce: chi si è sentito dire dalla moneta di cambiare lo ha fatto più spesso e si diceva più felice sei mesi dopo (<a ${LEVITT}>The Review of Economic Studies</a>, 2021). La tua situazione la conosci tu, non la ruota.` },
    ],
    linksTitle: 'Altri modi per decidere',
    links: [
      { href: '/ruota-delle-decisioni', title: 'Ruota delle decisioni', desc: 'Più di due opzioni? Scrivile e gira la ruota.' },
      { href: '/testa-o-croce', title: 'Testa o croce', desc: 'Una moneta che ruota in aria, esattamente 50/50.' },
      { href: '/ruota-con-percentuali', title: 'Ruota con percentuali', desc: 'Probabilità tue, per esempio 70% di sì e 30% di no.' },
      { href: '/sorteggio-online', title: 'Sorteggio online', desc: 'Una ruota per qualsiasi elenco, con tutte le impostazioni.' },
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
