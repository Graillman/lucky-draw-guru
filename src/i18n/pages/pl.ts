import type { LocalePage } from '../types';

const page: LocalePage = {
  title: 'Koło fortuny online – darmowe losowanie imion i nagród',
  description: 'Wpisz imiona i zakręć kołem: losowy zwycięzca w kilka sekund. Darmowe koło fortuny bez rejestracji, oparte na kryptograficznym generatorze liczb losowych.',
  h1: 'Koło fortuny online',
  sub: 'Wpisz imiona i zakręć. Za darmo, bez rejestracji',
  stepsTitle: 'Jak zrobić losowanie kołem fortuny',
  steps: [
    { t: 'Wpisz imiona', d: 'Jedno imię lub jedna opcja w wierszu. Możesz też wkleić listę z Excela lub Arkuszy Google.' },
    { t: 'Zakręć kołem', d: 'Kliknij środek koła albo przycisk. Koło się rozkręci, zwolni i zatrzyma na jednym imieniu.' },
    { t: 'Ogłoś wynik', d: 'Zwycięzca pojawi się w dużym formacie. „Usuń zwycięzcę i kręć” od razu losuje następnego.' },
  ],
  fairTitle: 'Uczciwe losowanie, które da się wyjaśnić',
  fairLede: 'Kiedy od wyniku zależy nagroda albo kolejność, „zaufaj mi” nie wystarczy.',
  fair: [
    { t: 'Losowość kryptograficzna', d: 'Przed zakręceniem wyniku nie ma: losuje go kryptograficzny generator Twojej przeglądarki.' },
    { t: 'Lista zostaje u Ciebie', d: 'Lista zostaje w Twojej przeglądarce, chyba że zechcesz udostępnić lub opublikować koło.' },
    { t: 'Wynik do sprawdzenia', d: 'W konkursach z nagrodami „Oficjalne losowanie” pokazuje odcisk przed zakręceniem i wystawia certyfikat.' },
  ],
  toolsTitle: 'Więcej narzędzi',
  tools: [
    { href: '/losowanie-druzyn', t: 'Losowanie drużyn', d: 'Podziel listę na drużyny równej wielkości: według liczby drużyn albo liczby osób w drużynie.' },
    { href: '/losowa-kolejnosc', t: 'Losowa kolejność', d: 'Przetasowana, ponumerowana lista do pokazania, skopiowania lub druku.' },
    { href: '/losowanie-liczb', t: 'Losowanie liczb', d: 'Jedna lub kilka liczb, z powtórzeniami albo bez.' },
    { href: '/losowanie-online', t: 'Losowanie online', d: 'Koło imion po polsku: wklej listę i wylosuj jedną osobę.' },
    { href: '/losowanie-mikolajkowe', t: 'Losowanie mikołajkowe', d: 'Kto komu kupuje prezent: prywatny link dla każdej osoby, bez e-maili i rejestracji.' },
    { href: '/prawda-czy-wyzwanie', t: 'Prawda czy wyzwanie', d: 'Koło losuje, kto gra: 480 pytań i wyzwań, od dzieci po imprezy ze znajomymi.' },
    { href: '/wheel-spinner-for-presentations', t: 'Oficjalne losowanie z certyfikatem', d: 'Zwycięzcy i rezerwowi po kolei, certyfikat do sprawdzenia i grafika na relację (po angielsku).' },
    { href: '/instagram-giveaway-picker', t: 'Konkurs na Instagramie', d: 'Wszystkie komentarze posta jednym kliknięciem, bez powtórek (po angielsku).' },
  ],
  faqTitle: 'Najczęstsze pytania',
  faq: [
    { q: 'Jak zrobić losowanie online?', a: 'Wpisz na listę jedno imię w wierszu i kliknij środek koła. Zatrzyma się na losowo wybranym imieniu. Za darmo i bez rejestracji.' },
    { q: 'Czy losowanie jest naprawdę losowe?', a: 'Tak. Zwycięzcę wybiera kryptograficzny generator przeglądarki (crypto.getRandomValues), a nie przewidywalny wzór. Każde imię ma taką samą szansę, dopóki jej nie zmienisz.' },
    { q: 'Czy można wylosować kilku zwycięzców?', a: 'Tak. Po każdym zakręceniu „Usuń zwycięzcę i kręć” wyklucza imię i kręci ponownie: nikt nie wygra dwa razy.' },
    { q: 'Czy moje imiona są gdzieś wysyłane?', a: 'Tylko jeśli udostępnisz lub opublikujesz koło. Poza tym lista zostaje w Twojej przeglądarce. „Udostępnij” zapisuje kopię pod krótkim linkiem, żeby osoby, którym go wyślesz, otworzyły to samo koło, a „Opublikuj” wysyła koło do publicznej galerii. W oknie udostępniania jest też link, który niczego nie zapisuje: imiona są w nim po znaku #, a ta część adresu nie jest wysyłana na serwer.' },
    { q: 'Czy mogę użyć koła w konkursie na Instagramie?', a: 'Tak. Opublikuj wcześniej regulamin i sposób losowania oraz nagraj ekran podczas kręcenia. Jeśli potrzebujesz certyfikatu, użyj strony „Oficjalne losowanie”.' },
  ],
};
export default page;
