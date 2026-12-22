import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Rad van fortuin online – gratis loting met namen',
  description: 'Typ de namen en draai aan het rad: een willekeurige winnaar in een paar seconden. Gratis rad van fortuin zonder account, met cryptografisch toeval.',
  h1: 'Rad van fortuin online',
  sub: 'Typ de namen en draai. Gratis, zonder account',
  stepsTitle: 'Zo hou je een loting met het rad',
  steps: [
    { t: 'Typ de namen', d: 'Eén naam of optie per regel. Plakken uit Excel of Google Spreadsheets kan ook.' },
    { t: 'Draai aan het rad', d: 'Klik op het midden van het rad of op de knop. Het rad draait, remt af en stopt op één naam.' },
    { t: 'Maak de winnaar bekend', d: 'De winnaar verschijnt groot in beeld. “Winnaar verwijderen en draaien” trekt meteen de volgende.' },
  ],
  fairTitle: 'Een eerlijke loting die je kunt uitleggen',
  fairLede: 'Als er een prijs of een beurt van afhangt, is “vertrouw me maar” niet genoeg.',
  fair: [
    { t: 'Cryptografisch toeval', d: 'Vóór het draaien bestaat de uitslag niet: de cryptografische generator van je browser bepaalt hem.' },
    { t: 'Je lijst blijft bij jou', d: 'De lijst blijft in je browser, tenzij je het rad zelf deelt of publiceert.' },
    { t: 'Een controleerbare uitslag', d: 'Voor winacties toont “Officiële loting” vóór het draaien een vingerafdruk en geeft het een certificaat.' },
  ],
  toolsTitle: 'Meer hulpmiddelen',
  tools: [
    { href: '/teams-maken', t: 'Teams maken', d: 'Plak de namen en deel de groep willekeurig in gelijke teams in.' },
    { href: '/willekeurige-volgorde', t: 'Willekeurige volgorde', d: 'Wie is wanneer aan de beurt: een gehusselde, genummerde lijst.' },
    { href: '/random-nummer-generator', t: 'Random nummer generator', d: 'Eén of meer getallen tussen twee grenzen, met of zonder herhaling.' },
    { href: '/rad-van-fortuin', t: 'Namenrad', d: 'Plak een lijst met namen en kies er willekeurig één.' },
    { href: '/lootjes-trekken', t: 'Lootjes trekken', d: 'Wie koopt voor wie: één privélink per persoon, zonder e-mail en zonder account.' },
    { href: '/truth-or-dare-vragen', t: 'Truth or dare', d: 'Het rad kiest wie er speelt: 480 vragen en opdrachten, van kinderen tot feestjes.' },
    { href: '/wheel-spinner-for-presentations', t: 'Officiële loting met certificaat', d: 'Winnaars, reserves en een controleerbaar certificaat (Engels).' },
    { href: '/instagram-giveaway-picker', t: 'Instagram-winactie', d: 'Alle reacties op een bericht in één klik, zonder dubbele (Engels).' },
  ],
  faqTitle: 'Veelgestelde vragen',
  faq: [
    { q: 'Hoe hou ik een loting online?', a: 'Typ één naam per regel in de lijst en klik op het midden van het rad. Het stopt op een willekeurig gekozen naam. Gratis en zonder account.' },
    { q: 'Is de loting echt willekeurig?', a: 'Ja. De winnaar wordt gekozen door de cryptografische generator van je browser (crypto.getRandomValues), niet door een voorspelbare formule. Elke naam heeft dezelfde kans, tenzij je die zelf verandert.' },
    { q: 'Kan ik meerdere winnaars trekken?', a: 'Ja. Na elke draai haalt “Winnaar verwijderen en draaien” de naam uit de lijst en draait opnieuw: niemand wint twee keer.' },
    { q: 'Worden mijn namen ergens naartoe gestuurd?', a: 'Alleen als je het rad deelt of publiceert. Anders blijft de lijst in je browser. “Delen” bewaart een kopie achter een korte link, zodat de mensen naar wie je die link stuurt hetzelfde rad openen, en “Publiceren” stuurt het rad naar de openbare galerij. In het deelvenster staat ook een link die niets opslaat: daarin staan de namen achter het #-teken, en dat deel wordt niet naar een server gestuurd.' },
    { q: 'Kan ik het rad gebruiken voor een winactie op Instagram?', a: 'Ja. Maak vooraf de voorwaarden en de manier van loten bekend en neem je scherm op tijdens het draaien. Heb je een certificaat nodig, gebruik dan de pagina “Officiële loting”.' },
  ],
};
export default page;
