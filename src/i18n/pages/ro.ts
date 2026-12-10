import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Roata norocului online – tragere la sorți gratuită cu nume',
  description: 'Scrie numele și învârte roata: un câștigător aleatoriu în câteva secunde. Roata norocului gratuită, fără cont, cu generatorul criptografic al browserului.',
  h1: 'Roata norocului online',
  sub: 'Scrie numele și învârte. Gratuit, fără cont',
  stepsTitle: 'Cum faci o tragere la sorți cu roata',
  steps: [
    { t: 'Scrie numele', d: 'Un nume sau o opțiune pe rând. Poți lipi și o listă copiată din Excel sau Google Sheets.' },
    { t: 'Învârte roata', d: 'Apasă pe mijlocul roții sau pe buton. Roata se învârte, încetinește și se oprește la un nume.' },
    { t: 'Anunță câștigătorul', d: 'Câștigătorul apare cu litere mari. „Elimină câștigătorul și învârte” îl scoate înainte de următoarea tragere, așa că nimeni nu câștigă de două ori.' },
  ],
  fairTitle: 'O tragere corectă, pe care o poți explica',
  fairLede: 'Când de rezultat depinde un premiu sau o ordine, „ai încredere în mine” nu ajunge. Iată ce se întâmplă când învârți roata.',
  fair: [
    { t: 'Hazard criptografic', d: 'Câștigătorul este ales de generatorul criptografic al browserului (crypto.getRandomValues). Înainte de învârtire rezultatul nu există, iar fiecare nume are aceeași șansă.' },
    { t: 'Lista rămâne la tine', d: 'Lista este salvată în browserul tău. Ajunge pe serverul nostru doar dacă distribui sau publici roata: „Distribuie” păstrează o copie în spatele unui link scurt, ca destinatarii să deschidă aceeași roată, iar „Publică” trimite roata în galerie. Fereastra de distribuire oferă și un link care nu salvează nimic.' },
    { t: 'Un rezultat verificabil', d: 'Pentru concursurile cu premii există pagina „Tragere oficială”: arată amprenta înainte de învârtire și emite un certificat pe care oricine îl poate verifica.' },
  ],
  toolsTitle: 'Alte roți',
  tools: [
    { href: '/mos-craciun-secret', t: 'Secret Santa', d: 'Tragere la sorți online pentru schimbul de cadouri: fiecare primește un link privat cu numele celui căruia îi face cadou.' },
    { href: '/adevar-sau-provocare', t: 'Adevăr sau provocare', d: 'Roata alege cine joacă: 480 de întrebări și provocări, de la copii la petreceri.' },
    { href: '/wheel-spinner-for-presentations', t: 'Tragere oficială cu certificat', d: 'Câștigători și rezerve pe rând, certificat verificabil și imagine pentru story (în engleză).' },
    { href: '/weighted-random-picker', t: 'Roată cu procente', d: 'Dă fiecărei opțiuni propria șansă, în procente (în engleză).' },
    { href: '/instagram-giveaway-picker', t: 'Concurs pe Instagram', d: 'Toate comentariile unei postări dintr-un clic, fără dubluri (în engleză).' },
    { href: '/yes-no-wheel', t: 'Roata da sau nu', d: 'Nu te poți hotărî? Lasă roata să decidă: da, nu sau poate (în engleză).' },
  ],
  faqTitle: 'Întrebări frecvente',
  faq: [
    { q: 'Cum fac o tragere la sorți online?', a: 'Scrie câte un nume pe rând în listă și apasă pe mijlocul roții. Se oprește la un nume ales la întâmplare. Gratuit și fără cont.' },
    { q: 'Tragerea este cu adevărat aleatorie?', a: 'Da. Câștigătorul este ales de generatorul criptografic al browserului, nu de o formulă previzibilă. Fiecare nume are aceeași șansă.' },
    { q: 'Pot alege mai mulți câștigători?', a: 'Da. După fiecare învârtire, „Elimină câștigătorul și învârte” scoate numele din listă și învârte din nou: nimeni nu câștigă de două ori.' },
    { q: 'Numele mele sunt trimise undeva?', a: 'Doar dacă distribui sau publici roata. În rest, lista rămâne în browserul tău. „Distribuie” păstrează o copie în spatele unui link scurt, ca cei cărora le trimiți linkul să deschidă aceeași roată, iar „Publică” trimite roata în galeria publică. Fereastra de distribuire oferă și un link care nu salvează nimic: în el, numele stau după semnul #, iar partea aceasta nu e trimisă la server.' },
    { q: 'Pot folosi roata pentru un concurs pe Instagram?', a: 'Da. Publică dinainte regulamentul și modul de tragere și înregistrează ecranul cât se învârte roata. Dacă ai nevoie de certificat, folosește pagina „Tragere oficială”.' },
  ],
};
export default page;
