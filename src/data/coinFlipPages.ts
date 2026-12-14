// Heads or tails in Spanish, Portuguese, German and Italian: the texts of each
// page (components/CoinFlipPage.astro). The English and French pages have their
// own files (pages/coin-flip.astro, pages/pile-ou-face.astro) and share the
// hreflang cluster below.
//
// Every page says the same things as the English one: how the coin is drawn
// (crypto.getRandomValues, 50/50), the 2025 study on real coins, what is kept
// (the sound setting only). The names of the buttons quoted in the steps are
// the ones the coin shows (components/CoinFlipperIsland.tsx).

export type CoinLang = 'es' | 'pt' | 'de' | 'it';

interface Item { title: string; text: string }
interface QA { q: string; a: string }
interface Link { href: string; title: string; desc: string }

export interface CoinPage {
  path: string;
  locale: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  /** Home page of the language, for the breadcrumb. */
  homeLabel: string;
  crumb: string;
  /** Words on the coin and around it. */
  heads: string;
  tails: string;
  prompt: string;
  flipCta: string;
  resultTemplate: string;
  stepsTitle: string;
  steps: Item[];
  factsTitle: string;
  factsLede: string;
  facts: Item[];
  usesTitle: string;
  uses: Item[];
  realTitle: string;
  real: string[];
  faqTitle: string;
  faq: QA[];
  linksTitle: string;
  links: Link[];
}

const SITE = 'https://realwheelpicker.com';
const STUDY = 'href="https://doi.org/10.1080/01621459.2025.2516210" rel="noopener" hreflang="en"';

export const COIN_PAGES: Record<CoinLang, CoinPage> = {
  es: {
    path: '/cara-o-cruz',
    locale: 'es_ES',
    title: 'Cara o cruz online: lanza una moneda, 50/50 exacto',
    description: 'Lanza una moneda online con un toque: cara o cruz a 50/50 exacto, con tus rachas y el historial. Gratis, sin app, sin registro y sin apuestas.',
    h1: 'Cara o cruz online',
    sub: 'Exactamente 50/50, en un toque',
    homeLabel: 'Inicio',
    crumb: 'Cara o cruz',
    heads: 'CARA',
    tails: 'CRUZ',
    prompt: '¿Cara o cruz?',
    flipCta: 'Lanzar la moneda',
    resultTemplate: '¡Ha salido {result}!',
    stepsTitle: 'Cómo jugar a cara o cruz online',
    steps: [
      { title: 'Elige un lado, si quieres', text: 'Antes de lanzar, elige Cara o Cruz en «Tu elección», o deja «Sin elegir». El panel cuenta tus aciertos.' },
      { title: 'Toca la moneda', text: 'O pulsa el botón «Lanzar la moneda», o la barra espaciadora. La moneda se eleva del tapete, gira en el aire y cae en cara o en cruz.' },
      { title: 'Lee el resultado', text: 'El lado que queda hacia arriba es el resultado. El panel muestra las caras, las cruces y la racha actual de tus últimos 24 lanzamientos.' },
      { title: 'Vuelve a lanzar', text: 'Cada lanzamiento empieza de cero: la moneda no recuerda el anterior. «Empezar de nuevo» pone el contador a cero cuando quieras.' },
    ],
    factsTitle: 'Cómo funciona esta moneda',
    factsLede: 'Qué decide entre cara y cruz cuando tocas la moneda.',
    facts: [
      { title: 'Exactamente 50/50', text: 'Cada lanzamiento se sortea con <code>crypto.getRandomValues()</code>, el generador criptográfico integrado en tu navegador. Cara y cruz tienen la misma probabilidad, siempre.' },
      { title: 'Sin memoria', text: 'Cinco cruces seguidas no hacen que la cara sea más probable. En 50 lanzamientos, una racha de cinco o seis resultados iguales es normal.' },
      { title: 'Nada que instalar, nada que se envíe', text: 'La moneda funciona en tu navegador: sin aplicación, sin cuenta, y los resultados se quedan en tu pantalla.' },
    ],
    usesTitle: 'Cuándo echarlo a cara o cruz',
    uses: [
      { title: 'Saque inicial y campo', text: 'Quién saca, quién elige campo: el desempate clásico del deporte.' },
      { title: 'Dos buenas opciones', text: 'Pizza o hamburguesa, esta película o la otra: cuando las dos te valen, la moneda ahorra la discusión.' },
      { title: 'Juegos', text: 'Quién empieza, qué regla se aplica, quién elige la próxima partida.' },
      { title: 'Clases de probabilidad', text: 'Proyecta la moneda y lánzala con la clase. El panel muestra la proporción de caras y cruces de los últimos 24 lanzamientos; apunta el total en la pizarra durante 100 lanzamientos y mira cómo se acerca al 50/50: la ley de los grandes números, en directo.' },
    ],
    realTitle: '¿Una moneda real es 50/50?',
    real: [
      `Casi. En 2007, los matemáticos Persi Diaconis, Susan Holmes y Richard Montgomery mostraron que una moneda lanzada se bambolea en el aire, y que ese bamboleo debería hacerla caer del lado del que partió alrededor del 51\u00A0% de las veces. Un equipo dirigido por František Bartoš lo comprobó con 350.757 lanzamientos, hechos con monedas de 46 divisas: las monedas cayeron del lado de partida el 50,8\u00A0% de las veces. Cara y cruz, en cambio, salieron igual de a menudo. El estudio se publicó en 2025 en el <a ${STUDY}>Journal of the American Statistical Association</a>.`,
      'Así que una moneda real es justa mientras nadie sepa qué lado estaba hacia arriba antes del lanzamiento. La moneda de esta página no tiene lado de partida ni bamboleo: cada resultado lo sortea el generador criptográfico de tu navegador, exactamente 50/50.',
    ],
    faqTitle: 'Preguntas sobre el cara o cruz',
    faq: [
      { q: '¿Este cara o cruz online es aleatorio?', a: 'Sí. Cada lanzamiento se sortea con crypto.getRandomValues(), el generador aleatorio criptográfico de tu navegador: cara y cruz tienen exactamente un 50\u00A0% de probabilidad cada una, y nadie puede predecir el siguiente resultado.' },
      { q: '¿Una moneda real es 50/50?', a: 'Casi. Una moneda lanzada se bambolea, y ese bamboleo la hace caer un poco más a menudo del lado del que partió: el 50,8\u00A0% de las veces en un estudio de 350.757 lanzamientos publicado en 2025. Cara y cruz, en cambio, salen igual de a menudo. Una moneda real es justa mientras nadie sepa qué lado estaba hacia arriba antes del lanzamiento.' },
      { q: '¿Qué probabilidad hay de sacar tres caras seguidas?', a: 'Una entre ocho, es decir, el 12,5\u00A0%: cada lanzamiento es una posibilidad entre dos, y 1/2 × 1/2 × 1/2 = 1/8. Cinco caras seguidas, una posibilidad entre 32; diez seguidas, una entre 1.024.' },
      { q: '¿Conviene echar a cara o cruz una decisión importante?', a: 'Puede ayudar. En un estudio del economista Steven Levitt, las personas que dudaban ante un gran cambio y a las que la moneda les dijo que lo hicieran lo hicieron más a menudo, y seis meses después decían ser más felices. Usa la moneda para desempatar entre dos opciones que te valen.' },
      { q: '¿Es lo mismo que «cara o sello» o «águila o sol»?', a: 'Sí, es el mismo juego con otro nombre: «cara o cruz» en España, «cara o sello» en Chile, Colombia o Perú, «águila o sol» en México y «cara o ceca» en Argentina. En la moneda de esta página, la cara es el lado de la ruleta y la cruz, el del número 1.' },
      { q: '¿Se guarda algo?', a: 'Solo tu ajuste de sonido, en tu navegador. Los lanzamientos no se guardan ni se envían a ningún sitio: recarga la página y el contador vuelve a cero.' },
    ],
    linksTitle: 'Otras formas de decidir',
    links: [
      { href: '/ruleta-si-o-no', title: 'Ruleta sí o no', desc: 'Haz una pregunta, añade «quizás» y lleva la cuenta.' },
      { href: '/ruleta-de-decisiones', title: 'Ruleta de decisiones', desc: '¿Más de dos opciones? Escríbelas y gira la ruleta.' },
      { href: '/sorteo-online', title: 'Sorteo online', desc: 'Una ruleta para cualquier lista, con todos los ajustes.' },
      { href: '/rueda-de-la-suerte', title: 'Ruleta de nombres', desc: 'Elige un nombre al azar, en clase o entre amigos.' },
      { href: '/ruleta-con-porcentajes', title: 'Ruleta con porcentajes', desc: 'Cuando una opción debe tener más probabilidades que otra.' },
      { href: '/amigo-invisible', title: 'Amigo invisible', desc: 'Un enlace privado por persona, sin correo ni registro.' },
    ],
  },

  pt: {
    path: '/cara-ou-coroa',
    locale: 'pt_BR',
    title: 'Cara ou coroa online: jogue uma moeda, 50/50 exato',
    description: 'Jogue uma moeda online com um toque: cara ou coroa a 50/50 exato, com suas sequências e o histórico. Grátis, sem app, sem cadastro e sem apostas.',
    h1: 'Cara ou coroa online',
    sub: 'Exatamente 50/50, em um toque',
    homeLabel: 'Início',
    crumb: 'Cara ou coroa',
    heads: 'CARA',
    tails: 'COROA',
    prompt: 'Cara ou coroa?',
    flipCta: 'Lançar a moeda',
    resultTemplate: 'Deu {result}!',
    stepsTitle: 'Como jogar cara ou coroa online',
    steps: [
      { title: 'Dê um palpite, se quiser', text: 'Antes de lançar, escolha Cara ou Coroa em “Seu palpite”, ou deixe em “Sem palpite”. O painel conta os palpites certos.' },
      { title: 'Toque na moeda', text: 'Ou no botão “Lançar a moeda”, ou aperte a barra de espaço. A moeda sai do feltro, gira no ar e cai em cara ou em coroa.' },
      { title: 'Veja o resultado', text: 'O lado que fica para cima é o resultado. O painel mostra as caras, as coroas e a sequência atual nos seus últimos 24 lançamentos.' },
      { title: 'Lance de novo', text: 'Cada lançamento começa do zero: a moeda não se lembra do anterior. “Recomeçar” zera o placar quando você quiser.' },
    ],
    factsTitle: 'Como esta moeda funciona',
    factsLede: 'O que decide entre cara e coroa quando você toca na moeda.',
    facts: [
      { title: 'Exatamente 50/50', text: 'Cada lançamento é sorteado com <code>crypto.getRandomValues()</code>, o gerador criptográfico embutido no seu navegador. Cara e coroa têm a mesma chance, sempre.' },
      { title: 'Sem memória', text: 'Cinco coroas seguidas não tornam a cara mais provável. Em 50 lançamentos, uma sequência de cinco ou seis resultados iguais é normal.' },
      { title: 'Nada para instalar, nada enviado', text: 'A moeda funciona no seu navegador: sem aplicativo, sem conta, e os resultados ficam na sua tela.' },
    ],
    usesTitle: 'Quando jogar cara ou coroa',
    uses: [
      { title: 'Saída de bola e saque', text: 'Quem começa, quem saca, qual lado do campo: o desempate clássico do esporte.' },
      { title: 'Duas boas opções', text: 'Pizza ou hambúrguer, este filme ou aquele: quando os dois servem, a moeda poupa a discussão.' },
      { title: 'Jogos', text: 'Quem joga primeiro, qual regra vale, quem escolhe a próxima partida.' },
      { title: 'Aulas de probabilidade', text: 'Projete a moeda e lance com a turma. O painel mostra a proporção de caras e coroas nos últimos 24 lançamentos; anote o total no quadro ao longo de 100 lançamentos e veja o resultado se aproximar de 50/50: a lei dos grandes números, ao vivo.' },
    ],
    realTitle: 'Uma moeda de verdade é 50/50?',
    real: [
      `Quase. Em 2007, os matemáticos Persi Diaconis, Susan Holmes e Richard Montgomery mostraram que uma moeda lançada oscila no ar, e que essa oscilação deveria fazê-la cair do lado em que começou cerca de 51% das vezes. Uma equipe liderada por František Bartoš testou a ideia com 350.757 lançamentos, feitos com moedas de 46 unidades monetárias diferentes: as moedas caíram do lado inicial em 50,8% das vezes. Já cara e coroa saíram com a mesma frequência. O estudo foi publicado em 2025 no <a ${STUDY}>Journal of the American Statistical Association</a>.`,
      'Ou seja, uma moeda de verdade é justa desde que ninguém saiba qual lado estava para cima antes do lançamento. A moeda desta página não tem lado inicial nem oscilação: cada resultado é sorteado pelo gerador criptográfico do seu navegador, exatamente 50/50.',
    ],
    faqTitle: 'Perguntas sobre o cara ou coroa',
    faq: [
      { q: 'Este cara ou coroa online é aleatório?', a: 'Sim. Cada lançamento é sorteado com crypto.getRandomValues(), o gerador aleatório criptográfico do seu navegador: cara e coroa têm exatamente 50% de chance cada, e ninguém consegue prever o próximo resultado.' },
      { q: 'Uma moeda de verdade é 50/50?', a: 'Quase. Uma moeda lançada oscila, e essa oscilação faz com que ela caia um pouco mais vezes do lado em que começou: 50,8% das vezes em um estudo com 350.757 lançamentos publicado em 2025. Já cara e coroa saem com a mesma frequência. Uma moeda de verdade é justa desde que ninguém saiba qual lado estava para cima antes do lançamento.' },
      { q: 'Qual é a probabilidade de tirar três caras seguidas?', a: 'Uma em oito, ou 12,5%: cada lançamento é uma chance em duas, e 1/2 × 1/2 × 1/2 = 1/8. Cinco caras seguidas, uma chance em 32; dez seguidas, uma em 1.024.' },
      { q: 'Vale decidir algo importante no cara ou coroa?', a: 'Pode ajudar. Em um estudo do economista Steven Levitt, pessoas em dúvida diante de uma grande mudança, a quem a moeda mandou mudar, mudaram com mais frequência e se diziam mais felizes seis meses depois. Use a moeda para desempatar entre duas opções que servem para você.' },
      { q: 'Qual lado é a cara e qual é a coroa?', a: 'Na moeda desta página, a cara é o lado da roleta e a coroa é o lado do número 1. Nas moedas de verdade, a cara é o lado da efígie (o rosto) e a coroa é o lado do valor.' },
      { q: 'Alguma coisa fica salva?', a: 'Só a sua preferência de som, no seu navegador. Os lançamentos não são salvos nem enviados: recarregue a página e o placar volta a zero.' },
    ],
    linksTitle: 'Outras formas de decidir',
    links: [
      { href: '/roleta-sim-ou-nao', title: 'Roleta sim ou não', desc: 'Faça uma pergunta, adicione “talvez” e acompanhe o placar.' },
      { href: '/roleta-de-decisoes', title: 'Roleta de decisões', desc: 'Mais de duas opções? Escreva todas e gire a roleta.' },
      { href: '/sorteio-online', title: 'Sorteio online', desc: 'Uma roleta para qualquer lista, com todos os ajustes.' },
      { href: '/roleta-de-nomes', title: 'Roleta de nomes', desc: 'Sorteie um nome, na sala de aula ou entre amigos.' },
      { href: '/roleta-com-porcentagem', title: 'Roleta com porcentagem', desc: 'Quando uma opção deve ter mais chance do que outra.' },
      { href: '/amigo-secreto', title: 'Amigo secreto', desc: 'Um link privado por pessoa, sem e-mail nem cadastro.' },
    ],
  },

  de: {
    path: '/kopf-oder-zahl',
    locale: 'de_DE',
    title: 'Kopf oder Zahl online: Münze werfen, exakt 50/50',
    description: 'Wirf online eine Münze: Kopf oder Zahl mit einem Fingertipp, exakt 50/50, mit Serien und Verlauf. Kostenlos, ohne App, ohne Anmeldung, auch im Vollbild.',
    h1: 'Kopf oder Zahl online',
    sub: 'Exakt 50/50, mit einem Klick',
    homeLabel: 'Startseite',
    crumb: 'Kopf oder Zahl',
    heads: 'KOPF',
    tails: 'ZAHL',
    prompt: 'Kopf oder Zahl?',
    flipCta: 'Münze werfen',
    resultTemplate: 'Es ist {result}!',
    stepsTitle: 'So wirfst du online eine Münze',
    steps: [
      { title: 'Rate, wenn du magst', text: 'Wähle vor dem Wurf unter „Dein Tipp“ Kopf oder Zahl, oder lass „Kein Tipp“ stehen. Die Anzeige zählt deine richtigen Tipps.' },
      { title: 'Klick auf die Münze', text: 'Oder auf den Knopf „Münze werfen“, oder drück die Leertaste. Die Münze hebt vom Filz ab, dreht sich in der Luft und landet auf Kopf oder Zahl.' },
      { title: 'Lies das Ergebnis ab', text: 'Die Seite, die oben liegt, ist das Ergebnis. Die Anzeige zeigt Kopf, Zahl und die aktuelle Serie deiner letzten 24 Würfe.' },
      { title: 'Wirf noch einmal', text: 'Jeder Wurf beginnt bei null: Die Münze erinnert sich nicht an den letzten. „Neu starten“ setzt den Zähler zurück, wann immer du willst.' },
    ],
    factsTitle: 'So funktioniert diese Münze',
    factsLede: 'Was über Kopf oder Zahl entscheidet, wenn du klickst.',
    facts: [
      { title: 'Exakt 50/50', text: 'Jeder Wurf wird mit <code>crypto.getRandomValues()</code> ausgelost, dem kryptografischen Zufallsgenerator deines Browsers. Kopf und Zahl haben jedes Mal dieselbe Chance.' },
      { title: 'Kein Gedächtnis', text: 'Fünfmal Zahl in Folge macht Kopf nicht wahrscheinlicher. Bei 50 Würfen ist eine Serie von fünf oder sechs gleichen Ergebnissen normal.' },
      { title: 'Nichts zu installieren, nichts wird gesendet', text: 'Die Münze läuft in deinem Browser: keine App, kein Konto, und die Ergebnisse bleiben auf deinem Bildschirm.' },
    ],
    usesTitle: 'Wann ein Münzwurf hilft',
    uses: [
      { title: 'Anstoß und Aufschlag', text: 'Wer anstößt, wer aufschlägt, wer welche Seite bekommt: der klassische Losentscheid im Sport.' },
      { title: 'Zwei gute Optionen', text: 'Pizza oder Burger, dieser Film oder der andere: Wenn beides passt, erspart die Münze die Diskussion.' },
      { title: 'Spiele', text: 'Wer anfängt, welche Regel gilt, wer das nächste Spiel aussucht.' },
      { title: 'Stochastik im Unterricht', text: 'Projiziere die Münze und wirf sie mit der Klasse. Die Anzeige zeigt den Anteil von Kopf und Zahl in den letzten 24 Würfen; notiert die Summe über 100 Würfe an der Tafel und seht zu, wie sie sich 50/50 nähert: das Gesetz der großen Zahlen, live.' },
    ],
    realTitle: 'Ist eine echte Münze 50/50?',
    real: [
      `Fast. 2007 zeigten die Mathematiker Persi Diaconis, Susan Holmes und Richard Montgomery, dass eine geworfene Münze in der Luft taumelt und deshalb in etwa 51\u00A0% der Fälle auf der Seite landen sollte, die beim Abwurf oben lag. Ein Team um František Bartoš hat das mit 350.757 Würfen überprüft, mit Münzen aus 46 Währungen: In 50,8\u00A0% der Fälle landeten die Münzen auf der Seite, die beim Abwurf oben lag. Kopf und Zahl selbst kamen gleich oft. Die Studie erschien 2025 im <a ${STUDY}>Journal of the American Statistical Association</a>.`,
      'Eine echte Münze ist also fair, solange niemand weiß, welche Seite vor dem Wurf oben lag. Die Münze auf dieser Seite hat keine Ausgangslage und taumelt nicht: Jedes Ergebnis lost der kryptografische Zufallsgenerator deines Browsers aus, exakt 50/50.',
    ],
    faqTitle: 'Fragen zum Münzwurf',
    faq: [
      { q: 'Ist dieser Münzwurf wirklich zufällig?', a: 'Ja. Jeder Wurf wird mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator deines Browsers: Kopf und Zahl haben jeweils exakt 50\u00A0% Chance, und niemand kann das nächste Ergebnis vorhersagen.' },
      { q: 'Ist eine echte Münze 50/50?', a: 'Fast. Eine geworfene Münze taumelt und landet deshalb etwas öfter auf der Seite, die beim Abwurf oben lag: in 50,8\u00A0% der Fälle, so eine 2025 veröffentlichte Studie mit 350.757 Würfen. Kopf und Zahl selbst kommen gleich oft. Eine echte Münze ist fair, solange niemand weiß, welche Seite vor dem Wurf oben lag.' },
      { q: 'Wie wahrscheinlich ist dreimal Kopf hintereinander?', a: 'Ein Achtel, also 12,5\u00A0%: Jeder Wurf hat eine Chance von 50\u00A0%, und 1/2 × 1/2 × 1/2 = 1/8. Fünfmal Kopf in Folge kommt in einem von 32 Fällen vor, zehnmal in Folge in einem von 1.024.' },
      { q: 'Sollte ich eine große Entscheidung per Münzwurf treffen?', a: 'Es kann helfen. In einer Studie des Ökonomen Steven Levitt setzten Menschen, die vor einer großen Veränderung zögerten und denen die Münze dazu riet, diese häufiger um und waren ein halbes Jahr später nach eigenen Angaben glücklicher. Nimm die Münze, um zwischen zwei Optionen zu entscheiden, mit denen du beide leben könntest.' },
      { q: 'Welche Seite ist Kopf, welche Zahl?', a: 'Auf dieser Münze ist Kopf die Seite mit dem Rad und Zahl die Seite mit der 1. Bei Euromünzen ist Zahl die gemeinsame Seite mit dem Wert; die nationale Seite gilt als Kopf, auch wenn sie keinen Kopf zeigt.' },
      { q: 'Wird etwas gespeichert?', a: 'Nur deine Ton-Einstellung, in deinem Browser. Die Würfe werden weder gespeichert noch gesendet: Lade die Seite neu, und der Zähler beginnt wieder bei null.' },
    ],
    linksTitle: 'Andere Wege zu entscheiden',
    links: [
      { href: '/ja-oder-nein', title: 'Ja-oder-Nein-Rad', desc: 'Stell eine Frage, nimm „Vielleicht“ dazu, zähl mit.' },
      { href: '/entscheidungsrad', title: 'Entscheidungsrad', desc: 'Mehr als zwei Optionen? Trag sie ein und dreh das Rad.' },
      { href: '/zufallsgenerator', title: 'Glücksrad online', desc: 'Ein Rad für jede Liste, mit allen Einstellungen.' },
      { href: '/namenrad', title: 'Glücksrad mit Namen', desc: 'Einen Namen auslosen, im Unterricht oder unter Freunden.' },
      { href: '/gluecksrad-mit-prozent', title: 'Glücksrad mit Prozent', desc: 'Wenn eine Option mehr Chancen haben soll als eine andere.' },
      { href: '/wichteln-auslosen', title: 'Wichteln auslosen', desc: 'Ein privater Link pro Person, ohne E-Mail und ohne Anmeldung.' },
    ],
  },

  it: {
    path: '/testa-o-croce',
    locale: 'it_IT',
    title: 'Testa o croce online: lancia una moneta, 50/50 esatto',
    description: 'Lancia una moneta online con un tocco: testa o croce al 50/50 esatto, con le tue serie e lo storico. Gratis, senza app, senza registrazione.',
    h1: 'Testa o croce online',
    sub: 'Esattamente 50/50, con un tocco',
    homeLabel: 'Home',
    crumb: 'Testa o croce',
    heads: 'TESTA',
    tails: 'CROCE',
    prompt: 'Testa o croce?',
    flipCta: 'Lancia la moneta',
    resultTemplate: 'È uscita {result}!',
    stepsTitle: 'Come giocare a testa o croce online',
    steps: [
      { title: 'Scegli, se vuoi', text: 'Prima del lancio, scegli Testa o Croce sotto «La tua scelta», oppure lascia «Nessuna scelta». Il pannello conta le scelte indovinate.' },
      { title: 'Tocca la moneta', text: 'Oppure il pulsante «Lancia la moneta», o premi la barra spaziatrice. La moneta si stacca dal panno, ruota in aria e cade su testa o su croce.' },
      { title: 'Leggi il risultato', text: 'Il lato rivolto verso l\'alto è il risultato. Il pannello mostra le teste, le croci e la serie in corso sugli ultimi 24 lanci.' },
      { title: 'Lancia di nuovo', text: 'Ogni lancio riparte da zero: la moneta non ricorda quello precedente. «Ricomincia» azzera il conteggio quando vuoi.' },
    ],
    factsTitle: 'Come funziona questa moneta',
    factsLede: 'Che cosa decide tra testa e croce quando tocchi la moneta.',
    facts: [
      { title: 'Esattamente 50/50', text: 'Ogni lancio è estratto con <code>crypto.getRandomValues()</code>, il generatore crittografico integrato nel tuo browser. Testa e croce hanno la stessa probabilità, ogni volta.' },
      { title: 'Nessuna memoria', text: 'Cinque croci di fila non rendono la testa più probabile. In 50 lanci, una serie di cinque o sei risultati uguali è normale.' },
      { title: 'Niente da installare, niente viene inviato', text: 'La moneta funziona nel tuo browser: nessuna app, nessun account, e i risultati restano sul tuo schermo.' },
    ],
    usesTitle: 'Quando fare testa o croce',
    uses: [
      { title: 'Calcio d\'inizio e servizio', text: 'Chi batte, chi serve, quale metà campo: lo spareggio classico dello sport.' },
      { title: 'Due buone opzioni', text: 'Pizza o hamburger, questo film o quell\'altro: quando vanno bene entrambi, la moneta evita la discussione.' },
      { title: 'Giochi', text: 'Chi gioca per primo, quale regola vale, chi sceglie la prossima partita.' },
      { title: 'Lezioni di probabilità', text: 'Proietta la moneta e lanciala con la classe. Il pannello mostra la quota di teste e croci sugli ultimi 24 lanci; segnate il totale alla lavagna per 100 lanci e guardatelo avvicinarsi al 50/50: la legge dei grandi numeri, dal vivo.' },
    ],
    realTitle: 'Una moneta vera è 50/50?',
    real: [
      `Quasi. Nel 2007 i matematici Persi Diaconis, Susan Holmes e Richard Montgomery hanno mostrato che una moneta lanciata oscilla in aria, e che questa oscillazione dovrebbe farla ricadere sul lato da cui è partita circa il 51% delle volte. Un gruppo guidato da František Bartoš lo ha verificato con 350.757 lanci, fatti con monete di 46 valute: le monete sono ricadute sul lato di partenza il 50,8% delle volte. Testa e croce, invece, sono uscite con la stessa frequenza. Lo studio è stato pubblicato nel 2025 sul <a ${STUDY}>Journal of the American Statistical Association</a>.`,
      'Una moneta vera è quindi equa finché nessuno sa quale lato era rivolto verso l\'alto prima del lancio. La moneta di questa pagina non ha né lato di partenza né oscillazione: ogni risultato è estratto dal generatore crittografico del tuo browser, esattamente 50/50.',
    ],
    faqTitle: 'Domande sul testa o croce',
    faq: [
      { q: 'Questo testa o croce online è casuale?', a: 'Sì. Ogni lancio è estratto con crypto.getRandomValues(), il generatore casuale crittografico del tuo browser: testa e croce hanno ciascuna esattamente il 50% di probabilità, e nessuno può prevedere il risultato successivo.' },
      { q: 'Una moneta vera è 50/50?', a: 'Quasi. Una moneta lanciata oscilla, e questa oscillazione la fa ricadere un po\' più spesso sul lato da cui è partita: il 50,8% delle volte in uno studio su 350.757 lanci pubblicato nel 2025. Testa e croce, invece, escono con la stessa frequenza. Una moneta vera è equa finché nessuno sa quale lato era rivolto verso l\'alto prima del lancio.' },
      { q: 'Che probabilità c\'è di fare tre volte testa di fila?', a: 'Una su otto, cioè il 12,5%: ogni lancio è una possibilità su due, e 1/2 × 1/2 × 1/2 = 1/8. Cinque teste di fila, una possibilità su 32; dieci di fila, una su 1.024.' },
      { q: 'Conviene affidare a testa o croce una decisione importante?', a: 'Può aiutare. In uno studio dell\'economista Steven Levitt, le persone indecise davanti a un grande cambiamento a cui la moneta diceva di farlo lo hanno fatto più spesso, e sei mesi dopo si dicevano più felici. Usa la moneta per scegliere tra due opzioni che ti vanno bene entrambe.' },
      { q: 'Qual è la testa e qual è la croce?', a: 'Sulla moneta di questa pagina la testa è il lato con la ruota e la croce è il lato con il numero 1. Sulle monete in euro, la croce è la faccia comune con il valore e la testa è la faccia nazionale.' },
      { q: 'Viene salvato qualcosa?', a: 'Solo la tua impostazione dell\'audio, nel tuo browser. I lanci non vengono salvati né inviati: ricarica la pagina e il conteggio riparte da zero.' },
    ],
    linksTitle: 'Altri modi per decidere',
    links: [
      { href: '/ruota-si-o-no', title: 'Ruota sì o no', desc: 'Fai una domanda, aggiungi «forse» e tieni il conto.' },
      { href: '/ruota-delle-decisioni', title: 'Ruota delle decisioni', desc: 'Più di due opzioni? Scrivile e gira la ruota.' },
      { href: '/sorteggio-online', title: 'Sorteggio online', desc: 'Una ruota per qualsiasi elenco, con tutte le impostazioni.' },
      { href: '/ruota-dei-nomi', title: 'Ruota dei nomi', desc: 'Estrai un nome a caso, in classe o tra amici.' },
      { href: '/ruota-con-percentuali', title: 'Ruota con percentuali', desc: 'Quando un\'opzione deve avere più probabilità di un\'altra.' },
      { href: '/babbo-natale-segreto', title: 'Babbo Natale segreto', desc: 'Un link privato a testa, senza email né registrazione.' },
    ],
  },
};

/** The same coin in six languages: every page of the cluster names all the others. */
export const COIN_HREFLANG = [
  { hreflang: 'en', href: `${SITE}/coin-flip` },
  { hreflang: 'fr', href: `${SITE}/pile-ou-face` },
  ...(Object.keys(COIN_PAGES) as CoinLang[]).map((lang) => ({ hreflang: lang, href: SITE + COIN_PAGES[lang].path })),
  { hreflang: 'x-default', href: `${SITE}/coin-flip` },
];
