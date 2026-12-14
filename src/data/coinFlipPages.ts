// Heads or tails in Spanish, Portuguese, German and Italian: the texts of each
// page (components/CoinFlipPage.astro). The English and French pages have their
// own files (pages/coin-flip.astro, pages/pile-ou-face.astro) and share the
// hreflang cluster below.
//
// Every page says the same things as the English one: how the coin is drawn
// (crypto.getRandomValues, 50/50), the range a fair coin allows, the study of
// 350,757 real flips, which side is which, and the questions people ask, in
// their order (market study, C5). The names of the buttons quoted in the steps are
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
// The study of 350,757 real flips and the model it tested (market study, C1).
const STUDY = 'href="https://arxiv.org/abs/2310.04153" rel="noopener" hreflang="en"';
const MODEL = 'href="https://www.stat.berkeley.edu/~aldous/157/Papers/diaconis_coinbias.pdf" rel="noopener" hreflang="en"';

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
    flipCta: 'Lanzar la moneda',
    resultTemplate: '¡Ha salido {result}!',
    stepsTitle: 'Cómo jugar a cara o cruz online',
    steps: [
      { title: 'Elige un lado, si quieres', text: 'Elige Cara o Cruz en «Tu elección», o deja «Sin elegir». El panel cuenta tus aciertos.' },
      { title: 'Toca la moneda', text: 'O pulsa «Lanzar la moneda», o la barra espaciadora. Para 10, 100 o 1000 lanzamientos de golpe, usa «Varios lanzamientos de golpe».' },
      { title: 'Mira el resultado', text: 'El lado que ha salido aparece en grande bajo la moneda, y la leyenda recuerda cuál es cara (el perfil) y cuál es cruz (el 1). El panel cuenta todos tus lanzamientos.' },
      { title: 'Vuelve a lanzar o abre el laboratorio', text: 'Cada lanzamiento empieza de cero: la moneda no recuerda el anterior. El laboratorio, bajo la moneda, dibuja la frecuencia de caras y exporta la serie.' },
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
      { title: 'Clases de probabilidad', text: 'Abre el laboratorio bajo la moneda: lanza 100 o 1000 veces, mira cómo la frecuencia de caras se estabiliza cerca de 0,5 dentro del intervalo del 95 % y descarga la serie en .csv. La ley de los grandes números, en directo.' },
    ],
    realTitle: 'Una moneda real es casi 50/50',
    real: [
      `Casi. Una moneda lanzada cae un poco más a menudo del lado que estaba hacia arriba al empezar. František Bartoš y sus colegas lo midieron en 350.757 lanzamientos: alrededor del 50,8 % de las veces la moneda cayó de su lado inicial, como habían <a ${MODEL}>predicho</a> Persi Diaconis, Susan Holmes y Richard Montgomery (alrededor del 51 %). Las cifras vienen de su <a ${STUDY}>artículo</a>.`,
      'No es una preferencia por cara o por cruz: si nadie sabe qué lado estaba arriba antes del lanzamiento, las dos siguen igualadas. La moneda de esta página no tiene lado inicial: cada resultado lo sortea el generador criptográfico de tu navegador, exactamente 50/50.',
    ],
    faqTitle: 'Preguntas sobre el cara o cruz',
    faq: [
      { q: '¿Este cara o cruz online es de verdad 50/50? ¿Se puede trucar?', a: 'Sí, exactamente 50/50. Cada lanzamiento se sortea en tu dispositivo con crypto.getRandomValues(), el generador criptográfico de tu navegador: ningún ajuste favorece un lado y la moneda no recuerda el lanzamiento anterior. Para comprobarlo, lanza 100 o 1000 veces: el panel muestra el margen de una moneda justa (distribución binomial), donde caen al menos el 95 % de las series.' },
      { q: '¿Una moneda real es 50/50?', a: 'Casi. Una moneda lanzada cae un poco más a menudo del lado que estaba hacia arriba al empezar: alrededor del 50,8 % de las veces en los 350.757 lanzamientos registrados por František Bartoš y sus colegas, cerca del 51 % que predijeron Diaconis, Holmes y Montgomery. No es una preferencia por cara o por cruz: si nadie sabe qué lado estaba arriba antes del lanzamiento, las dos siguen igualadas. La moneda de esta página no tiene lado inicial: es exactamente 50/50.' },
      { q: '¿Qué probabilidad hay de sacar 5 o 10 caras seguidas?', a: 'Cinco caras seguidas a partir de ahora: una posibilidad entre 32 (1/2 × 1/2 × 1/2 × 1/2 × 1/2). Diez seguidas: una entre 1024. En una serie larga, en cambio, las rachas son normales: en 100 lanzamientos, una racha de al menos 6 resultados iguales aparece unas 4 veces de cada 5, y una de al menos 7, más o menos la mitad de las veces. Después de 5 caras, la cara sigue teniendo una posibilidad entre 2: la moneda no tiene memoria.' },
      { q: '¿Qué lado es cara y cuál es cruz?', a: 'La cara es el lado de la cabeza, la efigie; la cruz es el otro lado, el del valor. Las monedas de euro, según el BCE, tienen una cara común, con el valor, y una cara nacional, distinta en cada país: la nacional se toma por cara y la común por cruz. Es el mismo juego que «cara o sello» en Chile, Colombia o Perú, «águila o sol» en México y «cara o ceca» en Argentina. En la moneda de esta página, la cara muestra un perfil con corona de laurel y la cruz, el número 1, como indica la leyenda bajo la moneda.' },
      { q: '¿Cómo echar a cara o cruz a distancia entre dos personas?', a: 'En una videollamada, comparte la pantalla: la otra persona pide cara o cruz antes de que toques la moneda y la ve caer. Una captura enviada después no prueba nada, porque se puede repetir hasta que salga lo que se quiere; sin pantalla compartida, que lance alguien de confianza para los dos.' },
      { q: '¿Puedo lanzar 100 veces de golpe, o varias monedas?', a: 'Sí. En «Varios lanzamientos de golpe», elige 10, 100 o 1000: cada lanzamiento se sortea como uno suelto y el panel cuenta caras y cruces. Lanzar 100 monedas a la vez o una moneda 100 veces da lo mismo para el recuento: el número de caras sigue la misma distribución. El laboratorio, bajo la moneda, dibuja la frecuencia de caras y exporta la serie en .csv.' },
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
    flipCta: 'Lançar a moeda',
    resultTemplate: 'Deu {result}!',
    stepsTitle: 'Como jogar cara ou coroa online',
    steps: [
      { title: 'Dê um palpite, se quiser', text: 'Escolha Cara ou Coroa em “Seu palpite”, ou deixe em “Sem palpite”. O painel conta os palpites certos.' },
      { title: 'Toque na moeda', text: 'Ou no botão “Lançar a moeda”, ou aperte a barra de espaço. Para 10, 100 ou 1.000 lançamentos de uma vez, use “Vários lançamentos de uma vez”.' },
      { title: 'Veja o resultado', text: 'O lado que caiu aparece em letras grandes embaixo da moeda, e a legenda lembra qual é a cara (o perfil) e qual é a coroa (o 1). O painel conta todos os seus lançamentos.' },
      { title: 'Lance de novo ou abra o laboratório', text: 'Cada lançamento começa do zero: a moeda não se lembra do anterior. O laboratório, embaixo da moeda, desenha a frequência de caras e exporta a série.' },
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
      { title: 'Aulas de probabilidade', text: 'Abra o laboratório embaixo da moeda: lance 100 ou 1.000 vezes, veja a frequência de caras se estabilizar perto de 0,5 dentro do intervalo de 95% e baixe a série em .csv. A lei dos grandes números, ao vivo.' },
    ],
    realTitle: 'Uma moeda de verdade é quase 50/50',
    real: [
      `Quase. Uma moeda lançada cai um pouco mais vezes do lado que estava para cima no início. František Bartoš e colegas mediram isso em 350.757 lançamentos: cerca de 50,8% das vezes a moeda caiu do lado inicial, como Persi Diaconis, Susan Holmes e Richard Montgomery tinham <a ${MODEL}>previsto</a> (cerca de 51%). Os números vêm do <a ${STUDY}>artigo</a> deles.`,
      'Não é uma preferência por cara ou por coroa: se ninguém sabe qual lado estava para cima antes do lançamento, os dois continuam empatados. A moeda desta página não tem lado inicial: cada resultado é sorteado pelo gerador criptográfico do seu navegador, exatamente 50/50.',
    ],
    faqTitle: 'Perguntas sobre o cara ou coroa',
    faq: [
      { q: 'Este cara ou coroa online é mesmo 50/50? Dá para trapacear?', a: 'Sim, exatamente 50/50. Cada lançamento é sorteado no seu aparelho com crypto.getRandomValues(), o gerador criptográfico do seu navegador: nenhuma configuração favorece um lado, e a moeda não se lembra do lançamento anterior. Para conferir, lance 100 ou 1.000 vezes: o painel mostra a faixa de uma moeda honesta (distribuição binomial), onde caem pelo menos 95% das séries.' },
      { q: 'Uma moeda de verdade é 50/50?', a: 'Quase. Uma moeda lançada cai um pouco mais vezes do lado que estava para cima no início: cerca de 50,8% das vezes nos 350.757 lançamentos registrados por František Bartoš e colegas, perto dos 51% previstos por Diaconis, Holmes e Montgomery. Não é uma preferência por cara ou por coroa: se ninguém sabe qual lado estava para cima antes do lançamento, os dois continuam empatados. A moeda desta página não tem lado inicial: é exatamente 50/50.' },
      { q: 'Qual a chance de tirar 5 ou 10 caras seguidas?', a: 'Cinco caras seguidas a partir de agora: uma chance em 32 (1/2 × 1/2 × 1/2 × 1/2 × 1/2). Dez seguidas: uma em 1.024. Numa série longa, porém, sequências são normais: em 100 lançamentos, uma sequência de pelo menos 6 resultados iguais aparece em cerca de 4 de cada 5 vezes, e uma de pelo menos 7, em mais ou menos metade das vezes. Depois de 5 caras, a cara continua com uma chance em 2: a moeda não tem memória.' },
      { q: 'Qual lado é a cara e qual é a coroa?', a: 'A cara é o lado da efígie, o rosto; a coroa é o outro lado, o do valor. Na moeda desta página, a cara mostra um perfil com louros e a coroa mostra o número 1, como diz a legenda embaixo da moeda.' },
      { q: 'Como tirar cara ou coroa a distância, entre duas pessoas?', a: 'Numa chamada de vídeo, compartilhe a tela: a outra pessoa escolhe cara ou coroa antes de você tocar na moeda e vê a moeda cair. Um print enviado depois não prova nada, porque dá para lançar de novo até sair o resultado desejado; sem tela compartilhada, peça a alguém de confiança dos dois que lance a moeda.' },
      { q: 'Dá para lançar 100 vezes de uma vez, ou várias moedas?', a: 'Sim. Em “Vários lançamentos de uma vez”, escolha 10, 100 ou 1.000: cada lançamento é sorteado como um lançamento sozinho, e o painel conta caras e coroas. Lançar 100 moedas juntas ou uma moeda 100 vezes dá no mesmo para a contagem: o número de caras segue a mesma distribuição. O laboratório, embaixo da moeda, desenha a frequência de caras e exporta a série em .csv.' },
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
    flipCta: 'Münze werfen',
    resultTemplate: 'Es ist {result}!',
    stepsTitle: 'So wirfst du online eine Münze',
    steps: [
      { title: 'Tipp, wenn du magst', text: 'Wähle vor dem Wurf unter „Dein Tipp“ Kopf oder Zahl, oder lass „Kein Tipp“ stehen. Die Anzeige zählt deine richtigen Tipps.' },
      { title: 'Klick auf die Münze', text: 'Oder auf „Münze werfen“, oder drück die Leertaste. Für 10, 100 oder 1.000 Würfe auf einmal gibt es „Viele Würfe auf einmal“.' },
      { title: 'Lies das Ergebnis ab', text: 'Die gefallene Seite steht groß unter der Münze, und die Legende zeigt, welche Seite Kopf ist (das Profil) und welche Zahl (die 1). Die Anzeige zählt alle deine Würfe.' },
      { title: 'Wirf noch einmal oder öffne das Labor', text: 'Jeder Wurf beginnt bei null: Die Münze erinnert sich nicht an den letzten. Das Münzlabor unter der Münze zeichnet die relative Häufigkeit von Kopf und exportiert die Serie.' },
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
      { title: 'Stochastik im Unterricht', text: 'Öffne das Münzlabor unter der Münze: Wirf 100- oder 1.000-mal, sieh zu, wie sich die relative Häufigkeit von Kopf im 95-%-Bereich bei 0,5 einpendelt, und lade die Serie als .csv herunter. Das Gesetz der großen Zahlen, live.' },
    ],
    realTitle: 'Eine echte Münze ist fast 50/50',
    real: [
      `Fast. Eine geworfene Münze landet etwas öfter auf der Seite, die beim Abwurf oben lag. František Bartoš und sein Team haben das an 350.757 Würfen gemessen: In etwa 50,8 % der Fälle landete die Münze auf ihrer Ausgangsseite, wie Persi Diaconis, Susan Holmes und Richard Montgomery <a ${MODEL}>vorhergesagt</a> hatten (etwa 51 %). Die Zahlen stammen aus ihrem <a ${STUDY}>Artikel</a>.`,
      'Das ist keine Vorliebe für Kopf oder Zahl: Weiß niemand, welche Seite vor dem Wurf oben lag, bleiben beide gleich wahrscheinlich. Die Münze auf dieser Seite hat keine Ausgangsseite: Jedes Ergebnis lost der kryptografische Zufallsgenerator deines Browsers aus, exakt 50/50.',
    ],
    faqTitle: 'Fragen zum Münzwurf',
    faq: [
      { q: 'Ist dieser Münzwurf online wirklich 50/50? Kann man ihn manipulieren?', a: 'Ja, exakt 50/50. Jeder Wurf wird auf deinem Gerät mit crypto.getRandomValues() ausgelost, dem kryptografischen Zufallsgenerator deines Browsers: Keine Einstellung bevorzugt eine Seite, und die Münze erinnert sich nicht an den letzten Wurf. Zum Nachprüfen wirf 100- oder 1.000-mal: Die Anzeige zeigt den Bereich einer fairen Münze (Binomialverteilung), in dem mindestens 95 % der Serien landen.' },
      { q: 'Ist eine echte Münze 50/50?', a: 'Fast. Eine geworfene Münze landet etwas öfter auf der Seite, die beim Abwurf oben lag: in etwa 50,8 % der 350.757 Würfe, die František Bartoš und sein Team aufgezeichnet haben, nahe an den 51 %, die Diaconis, Holmes und Montgomery vorhergesagt hatten. Das ist keine Vorliebe für Kopf oder Zahl: Weiß niemand, welche Seite vor dem Wurf oben lag, bleiben beide gleich wahrscheinlich. Die Münze auf dieser Seite hat keine Ausgangsseite: Sie wirft exakt 50/50.' },
      { q: 'Wie wahrscheinlich ist 5- oder 10-mal Kopf in Folge?', a: 'Fünfmal Kopf in Folge ab jetzt: einmal in 32 Fällen (1/2 × 1/2 × 1/2 × 1/2 × 1/2). Zehnmal in Folge: einmal in 1.024 Fällen. In einer langen Serie sind Serien dagegen normal: Bei 100 Würfen kommen mindestens 6 gleiche Ergebnisse hintereinander in etwa 4 von 5 Fällen vor, mindestens 7 in etwa der Hälfte der Fälle. Nach fünfmal Kopf liegt die Chance auf Kopf weiter bei 50 %: Die Münze hat kein Gedächtnis.' },
      { q: 'Welche Seite ist Kopf, welche Zahl?', a: 'Kopf ist die Seite mit dem Kopf, dem Porträt; Zahl ist die Seite mit dem Wert. Euromünzen haben laut EZB eine gemeinsame Seite mit dem Wert und eine nationale Seite, die je nach Land anders aussieht: Die nationale Seite gilt als Kopf, auch wenn sie keinen Kopf zeigt, die gemeinsame als Zahl. Auf der Münze dieser Seite zeigt Kopf ein Profil mit Lorbeerkranz und Zahl die 1, wie die Legende unter der Münze zeigt.' },
      { q: 'Wie werfen zwei Leute aus der Ferne fair eine Münze?', a: 'In einem Videoanruf teilst du deinen Bildschirm: Die andere Person sagt Kopf oder Zahl an, bevor du die Münze antippst, und sieht sie fallen. Ein nachträglich geschickter Screenshot beweist nichts, denn man kann so lange werfen, bis das Ergebnis passt; ohne geteilten Bildschirm wirft am besten jemand, dem ihr beide vertraut.' },
      { q: 'Kann ich 100-mal auf einmal werfen, oder mehrere Münzen?', a: 'Ja. Wähle unter „Viele Würfe auf einmal“ 10, 100 oder 1.000: Jeder Wurf wird wie ein einzelner ausgelost, und die Anzeige zählt Kopf und Zahl. 100 Münzen auf einmal oder eine Münze 100-mal: Für die Zählung ist das dasselbe, denn wie oft Kopf fällt, folgt derselben Verteilung. Das Münzlabor unter der Münze zeichnet die relative Häufigkeit von Kopf und exportiert die Serie als .csv.' },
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
    flipCta: 'Lancia la moneta',
    resultTemplate: 'È uscita {result}!',
    stepsTitle: 'Come giocare a testa o croce online',
    steps: [
      { title: 'Scegli, se vuoi', text: 'Prima del lancio, scegli Testa o Croce sotto «La tua scelta», oppure lascia «Nessuna scelta». Il pannello conta le scelte indovinate.' },
      { title: 'Tocca la moneta', text: 'Oppure il pulsante «Lancia la moneta», o la barra spaziatrice. Per 10, 100 o 1.000 lanci in una volta, usa «Tanti lanci in una volta».' },
      { title: 'Leggi il risultato', text: 'Il lato uscito appare in grande sotto la moneta, e la legenda ricorda qual è la testa (il profilo) e qual è la croce (l\'1). Il pannello conta tutti i tuoi lanci.' },
      { title: 'Rilancia o apri il laboratorio', text: 'Ogni lancio riparte da zero: la moneta non ricorda quello precedente. Il laboratorio, sotto la moneta, traccia la frequenza di testa ed esporta la serie.' },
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
      { title: 'Lezioni di probabilità', text: 'Apri il laboratorio sotto la moneta: lancia 100 o 1.000 volte, guarda la frequenza di testa stabilizzarsi vicino a 0,5 dentro l\'intervallo al 95% e scarica la serie in .csv. La legge dei grandi numeri, dal vivo.' },
    ],
    realTitle: 'Una moneta vera è quasi 50/50',
    real: [
      `Quasi. Una moneta lanciata ricade un po' più spesso sul lato che era rivolto verso l'alto alla partenza. František Bartoš e i suoi colleghi lo hanno misurato su 350.757 lanci: circa il 50,8% delle volte la moneta è ricaduta sul lato di partenza, come avevano <a ${MODEL}>previsto</a> Persi Diaconis, Susan Holmes e Richard Montgomery (circa il 51%). I numeri vengono dal loro <a ${STUDY}>articolo</a>.`,
      'Non è una preferenza per testa o per croce: se nessuno sa quale lato era in alto prima del lancio, le due restano alla pari. La moneta di questa pagina non ha un lato di partenza: ogni risultato è estratto dal generatore crittografico del tuo browser, esattamente 50/50.',
    ],
    faqTitle: 'Domande sul testa o croce',
    faq: [
      { q: 'Questo testa o croce online è davvero 50/50? Si può truccare?', a: 'Sì, esattamente 50/50. Ogni lancio è estratto sul tuo dispositivo con crypto.getRandomValues(), il generatore crittografico del tuo browser: nessuna impostazione favorisce un lato, e la moneta non ricorda il lancio precedente. Per verificarlo, lancia 100 o 1.000 volte: il pannello mostra l\'intervallo di una moneta equa (distribuzione binomiale), in cui cade almeno il 95% delle serie.' },
      { q: 'Una moneta vera è 50/50?', a: 'Quasi. Una moneta lanciata ricade un po\' più spesso sul lato che era in alto alla partenza: circa il 50,8% delle volte nei 350.757 lanci registrati da František Bartoš e colleghi, vicino al 51% previsto da Diaconis, Holmes e Montgomery. Non è una preferenza per testa o per croce: se nessuno sa quale lato era in alto prima del lancio, le due restano alla pari. La moneta di questa pagina non ha un lato di partenza: è esattamente 50/50.' },
      { q: 'Che probabilità c\'è di fare 5 o 10 teste di fila?', a: 'Cinque teste di fila da adesso: una possibilità su 32 (1/2 × 1/2 × 1/2 × 1/2 × 1/2). Dieci di fila: una su 1.024. In una serie lunga, invece, le serie sono normali: in 100 lanci, almeno 6 risultati uguali di fila capitano circa 4 volte su 5, almeno 7 circa una volta su 2. Dopo 5 teste, testa ha sempre una possibilità su 2: la moneta non ha memoria.' },
      { q: 'Qual è la testa e qual è la croce?', a: 'La testa è il lato con la testa, l\'effigie; la croce è l\'altro lato, quello del valore. Le monete in euro, secondo la BCE, hanno una faccia comune, con il valore, e una faccia nazionale, diversa per ogni Paese: la nazionale vale come testa e la comune come croce. Sulla moneta di questa pagina la testa mostra un profilo con una corona d\'alloro e la croce il numero 1, come indica la legenda sotto la moneta.' },
      { q: 'Come fare testa o croce a distanza, in due?', a: 'In videochiamata, condividi lo schermo: l\'altra persona sceglie testa o croce prima che tu tocchi la moneta e la vede cadere. Uno screenshot inviato dopo non prova nulla, perché si può rilanciare finché esce il risultato voluto; senza schermo condiviso, fate lanciare una persona di fiducia per entrambi.' },
      { q: 'Posso lanciare 100 volte in una volta, o più monete?', a: 'Sì. In «Tanti lanci in una volta» scegli 10, 100 o 1.000: ogni lancio è estratto come un lancio singolo, e il pannello conta teste e croci. Lanciare 100 monete insieme o una moneta 100 volte è lo stesso per il conteggio: il numero di teste segue la stessa distribuzione. Il laboratorio, sotto la moneta, traccia la frequenza di testa ed esporta la serie in .csv.' },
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
