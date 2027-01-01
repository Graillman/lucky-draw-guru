import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Kolo štěstí online – losování jmen zdarma',
  description: 'Napište jména a zatočte kolem: náhodný vítěz za pár sekund. Kolo štěstí zdarma a bez registrace, s kryptografickým generátorem náhodných čísel prohlížeče.',
  h1: 'Kolo štěstí online',
  sub: 'Napište jména a zatočte. Zdarma, bez registrace',
  stepsTitle: 'Jak losovat kolem štěstí',
  steps: [
    { t: 'Napište jména', d: 'Jedno jméno nebo možnost na řádek. Můžete vložit i seznam z Excelu nebo Tabulek Google.' },
    { t: 'Zatočte kolem', d: 'Klikněte doprostřed kola nebo na tlačítko. Kolo se roztočí, zpomalí a zastaví na jednom jménu.' },
    { t: 'Vyhlaste vítěze', d: 'Vítěz se zobrazí velkým písmem. „Odebrat vítěze a zatočit“ hned vylosuje dalšího.' },
  ],
  fairTitle: 'Férové losování, které umíte vysvětlit',
  fairLede: 'Když na výsledku závisí cena nebo pořadí, „věřte mi“ nestačí.',
  fair: [
    { t: 'Kryptografická náhoda', d: 'Před zatočením výsledek neexistuje: vybírá ho kryptografický generátor vašeho prohlížeče.' },
    { t: 'Seznam zůstává u vás', d: 'Seznam zůstává ve vašem prohlížeči, pokud se sami nerozhodnete kolo sdílet nebo zveřejnit.' },
    { t: 'Ověřitelný výsledek', d: 'U soutěží o ceny „Oficiální losování“ před zatočením ukáže otisk a vystaví certifikát.' },
  ],
  toolsTitle: 'Další kola',
  tools: [
    { href: '/tajny-santa', t: 'Tajný Santa', d: 'Online losování na výměnu dárků: každý dostane soukromý odkaz se jménem toho, koho obdarovává.' },
    { href: '/pravda-nebo-ukol', t: 'Pravda nebo úkol', d: 'Kolo vybere, kdo hraje: 480 otázek a úkolů pro děti, kamarády, páry i na párty.' },
    { href: '/wheel-spinner-for-presentations', t: 'Oficiální losování s certifikátem', d: 'Vítězové a náhradníci postupně, ověřitelný certifikát a obrázek do stories (anglicky).' },
    { href: '/weighted-random-picker', t: 'Kolo s procenty', d: 'Dejte každé možnosti vlastní šanci v procentech (anglicky).' },
    { href: '/instagram-giveaway-picker', t: 'Soutěž na Instagramu', d: 'Všechny komentáře příspěvku jedním kliknutím, bez duplicit (anglicky).' },
    { href: '/yes-no-wheel', t: 'Kolo ano nebo ne', d: 'Nemůžete se rozhodnout? Nechte rozhodnout kolo: ano, ne nebo možná (anglicky).' },
  ],
  faqTitle: 'Časté otázky',
  faq: [
    { q: 'Jak losovat online?', a: 'Napište do seznamu jedno jméno na řádek a klikněte doprostřed kola. Zastaví se na náhodně vybraném jménu. Zdarma a bez registrace.' },
    { q: 'Je losování opravdu náhodné?', a: 'Ano. Vítěze vybírá kryptografický generátor prohlížeče (crypto.getRandomValues), ne předvídatelný vzorec. Každé jméno má stejnou šanci, pokud ji sami nezměníte.' },
    { q: 'Dá se vylosovat více vítězů?', a: 'Ano. Po každém zatočení „Odebrat vítěze a zatočit“ jméno vyřadí a zatočí znovu: nikdo nevyhraje dvakrát.' },
    { q: 'Posílají se moje jména někam?', a: 'Jen když kolo sdílíte nebo zveřejníte. Jinak seznam zůstává ve vašem prohlížeči. „Sdílet“ uloží kopii pod krátkým odkazem, aby ti, komu ho pošlete, otevřeli stejné kolo, a „Publikovat“ pošle kolo do veřejné galerie. V okně sdílení je i odkaz, který nic neukládá: jména jsou v něm za znakem #, a tato část se na server neposílá.' },
    { q: 'Můžu kolo použít pro soutěž na Instagramu?', a: 'Ano. Předem zveřejněte pravidla a způsob losování a během točení si nahrajte obrazovku. Pokud potřebujete certifikát, použijte stránku „Oficiální losování“.' },
  ],
};
export default page;
