import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Lyckohjul online – gratis lottning med namn',
  description: 'Skriv in namnen och snurra hjulet: en slumpad vinnare på några sekunder. Gratis lyckohjul utan konto, med webbläsarens kryptografiska slumptal.',
  h1: 'Lyckohjul online',
  sub: 'Skriv in namnen och snurra. Gratis, utan konto',
  stepsTitle: 'Så lottar du med lyckohjulet',
  steps: [
    { t: 'Skriv in namnen', d: 'Ett namn eller alternativ per rad. Du kan också klistra in en lista du kopierat från Excel eller Google Kalkylark.' },
    { t: 'Snurra hjulet', d: 'Klicka mitt på hjulet eller på knappen. Hjulet snurrar, saktar in och stannar på ett namn.' },
    { t: 'Ropa ut vinnaren', d: 'Vinnaren visas i stort format. ”Ta bort vinnaren och snurra” plockar bort namnet före nästa lottning, så ingen vinner två gånger.' },
  ],
  fairTitle: 'En rättvis lottning som går att förklara',
  fairLede: 'När ett pris eller en tur hänger på resultatet räcker det inte med ”lita på mig”. Det här händer när du snurrar.',
  fair: [
    { t: 'Kryptografisk slump', d: 'Vinnaren väljs av webbläsarens kryptografiska slumpgenerator (crypto.getRandomValues). Före snurren finns inget resultat, och alla namn har samma chans.' },
    { t: 'Listan stannar hos dig', d: 'Listan sparas i din webbläsare. Den når vår server bara om du delar eller publicerar hjulet: ”Dela” sparar en kopia bakom en kort länk så att mottagarna kan öppna samma hjul, och ”Publicera” skickar hjulet till galleriet. Delningsfönstret har också en länk som inte sparar något.' },
    { t: 'Ett resultat som går att kontrollera', d: 'För utlottningar med priser finns sidan ”Officiell lottning”: den visar ett fingeravtryck före snurren och ger ett certifikat som vem som helst kan kontrollera.' },
  ],
  toolsTitle: 'Fler hjul',
  tools: [
    { href: '/hemlig-tomte', t: 'Hemlig tomte', d: 'Lotta julklappsbyte online: alla får en privat länk med namnet på den de ska ge en julklapp till.' },
    { href: '/sanning-eller-konsekvens', t: 'Sanning eller konsekvens', d: 'Hjulet väljer vem som spelar: 480 frågor och konsekvenser, från barnkalas till fest.' },
    { href: '/wheel-spinner-for-presentations', t: 'Officiell lottning med certifikat', d: 'Vinnare och reserver en i taget, ett kontrollerbart certifikat och en bild till din story (på engelska).' },
    { href: '/weighted-random-picker', t: 'Hjul med procent', d: 'Ge varje alternativ en egen chans i procent (på engelska).' },
    { href: '/instagram-giveaway-picker', t: 'Utlottning på Instagram', d: 'Alla kommentarer på ett inlägg med ett klick, utan dubbletter (på engelska).' },
    { href: '/yes-no-wheel', t: 'Ja eller nej-hjul', d: 'Svårt att bestämma dig? Låt hjulet svara: ja, nej eller kanske (på engelska).' },
  ],
  faqTitle: 'Vanliga frågor',
  faq: [
    { q: 'Hur lottar man online?', a: 'Skriv ett namn per rad i listan och klicka mitt på hjulet. Det stannar på ett slumpvis valt namn. Gratis och utan konto.' },
    { q: 'Är lottningen verkligen slumpmässig?', a: 'Ja. Vinnaren väljs av webbläsarens kryptografiska slumpgenerator, inte av en förutsägbar formel. Alla namn har samma chans.' },
    { q: 'Kan man lotta fram flera vinnare?', a: 'Ja. Efter varje snurr tar ”Ta bort vinnaren och snurra” bort namnet och snurrar igen: ingen vinner två gånger.' },
    { q: 'Skickas mina namn någonstans?', a: 'Bara om du delar eller publicerar hjulet. Annars stannar listan i din webbläsare. ”Dela” sparar en kopia bakom en kort länk så att de du skickar länken till kan öppna samma hjul, och ”Publicera” skickar hjulet till det offentliga galleriet. Delningsfönstret har också en länk som inte sparar något: där står namnen efter tecknet #, och den delen skickas inte till någon server.' },
    { q: 'Kan jag använda hjulet till en utlottning på Instagram?', a: 'Ja. Publicera villkoren och hur lottningen går till i förväg och spela in skärmen när du snurrar. Behöver du ett certifikat, använd sidan ”Officiell lottning”.' },
  ],
};
export default page;
