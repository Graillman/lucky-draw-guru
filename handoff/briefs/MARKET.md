# MARKET.md — what people want, what page 1 offers, how we win the click (11 Dec 2026)

Five page families of realwheelpicker.com — (A) yes/no wheel, (B) wheel of names, (C) coin flip, (D) giveaway pickers,
(E) home / generic wheel — then (F) how to earn the click and the return visit, (G) ten ideas, ranked.

## 0. Method, limits, and six findings that cut across everything

- Evidence: about 85 WebSearch queries (standard mode) in en/fr/es/pt/de/it on 10–11 Dec 2026, the Search Console figures given by the lead (28 days to 10 Dec), and the repo (current titles, what each tool already does).
- Limit 1 — WebSearch returns result titles and URLs only: no snippets, no page text, no review text. So title patterns are observed; rivals' meta descriptions could not be read; rival features marked ◊ come from prior knowledge of the page and must be re-checked live before we rely on them; review and Reddit wording could not be read (domain-filtered searches were rejected by the proxy). "Complaints" below are inferred from what help centres, listicles and blogs put in their titles; Google's "People also ask" box is not visible either, so the question lists (A5–E5) come from question-shaped result titles (FAQ pages, help centres, blogs) and from our own query variants. Review pages to read by hand: https://ca.trustpilot.com/review/commentpicker.com (its Swiss and Danish titles show 33 reviews), https://www.producthunt.com/products/wheel-of-names-free-random-picker/reviews, https://justuseapp.com/en/app/6670243063/spin-the-wheel-number-picker/reviews, https://alternativeto.net/software/wheel-of-names/about/.
- Limit 2 — no volumes anywhere. Demand is ranked by our own impressions, the number and strength of dedicated rivals, query variants, and question-type results.
- Limit 3 — research findings come from papers whose titles and URLs the search returned; figures marked † are quoted from memory of the paper: re-read before printing them on the site.
- Tags: [static] works on a static site with no account · [record] needs the small public record store already behind /v/<id> · effort S ≤ 1 day, M 2–5 days, L > 1 week · ★ = no page-1 rival does it, as far as this research can tell (◊ applies) · (F) = string to use only once the feature it names is live.

Six findings:
1. A wall of identical titles. Page 1 reads "Yes or No Wheel", "Wheel of Names", "Flip a Coin", "[Platform] Comment Picker", each with Free / Random / Online. A 2025–26 wave of cloned micro-tools on free hosts thickens the wall (hifreetools.pages.dev, toolzent.pages.dev, letsrandomize.pages.dev, allwheel.pages.dev, utildaily.pages.dev, namesonwheel.github.io, wheelpicker.github.io, https://randomwheel.github.io/ titled "#1 Free Online Spin Wheel"). "Free, no sign-up" no longer sets anyone apart. A draw people can check, a tool that remembers, and a result worth sending do.
2. Template armies hold the localized results: miniwebtool (one page per tool in fr/es/pt/de/it; its own tagline claims "2M+ tool runs every month", https://miniwebtool.com/secret-santa-generator/video/), AhaSlides (feature pages plus "6 best alternatives to Wheel of Names" in many languages, https://ahaslides.com/de/blog/alternative-to-wheel-of-names/), Wooclap, Vevox, Canva (https://www.canva.com/it_it/strumenti/ruota-dei-nomi/), visu.network, mecanik.dev, and AI vendors' "free tools" hubs (wavespeed.ai, poyo.ai). We cannot out-template them. We can out-specialise: native wording and features built for one job. Our own numbers say so: /tirage-au-sort-pondere takes 144 of 231 clicks with a page named in the searcher's words ("roue de la chance avec pourcentage", pos 2.6).
3. Casino collision in es/pt/it (and "Flip" in de): ruleta / roleta / ruota and the coin words pull gambling pages (https://www.casino.org/pt-br/roleta/gratis/, https://stake.com/es/casino/games/flip, https://www.sisal.it/casino/gira-la-ruota). Titles there must carry the job word (sorteo, sorteio, sorteggio, nombres, decidir, clase) and can truthfully add "sin apuestas / sem apostas / senza scommesse".
4. Google answers some of this itself: coin, die and spinner widgets sit on the results page (https://9to5google.com/2019/08/15/google-search-roll-dice/, https://www.popsci.com/diy/google-search-secret-tools/, https://www.makeuseof.com/hidden-google-tricks-make-decisions/). Head terms of (C) are partly zero-click: win the long tail and the reasons to click anyway.
5. Trust is the open flank of the category: "Is Wheel of Names Fair? Can It Be Rigged?" (https://allwheel.pages.dev/blog/is-wheel-of-names-fair), "Can a Random Wheel Really Be Fair?" (https://spinwheelifyofficial.blogspot.com/2026/04/can-random-wheel-really-be-fair.html), the FTC's alert on giveaway scams (https://www.consumer.ftc.gov/consumer-alerts/2023/11/slow-your-scroll-spot-avoid-social-media-giveaway-scams). We already have a commit–reveal proof page (/v/<id>); no page-1 rival shows one ◊. That is the brand: REAL = checkable.
6. Housekeeping: lucky-draw-guru.pages.dev came back as a result for "tiktok comment picker giveaway" and "is wheel of names rigged". The repo already sends `X-Robots-Tag: noindex` for that host (public/_headers l.42–48), so this is probably a stale or non-Google index: check `site:lucky-draw-guru.pages.dev` in Google; a 301 of the production pages.dev host to the real domain would pass signals where noindex only hides (branch previews stay usable).

Claims audit (what a title or description may promise today). Safe, seen in the repo: free, no sign-up, even odds from crypto.getRandomValues (src/lib/cryptoRandom.ts), Maybe + tally (yes/no), call-your-side + streak + history + sound + full screen (coin), duplicates removed + backups (pickers), last list restored, no-repeat rounds (an option of SEOPageIsland, on by default for some pages only). Hold until confirmed live or shipped: "proof link / verifiable" (project notes of 3 Dec said publication was off in production because the Supabase variables were missing from the build), best of 3, share card, remembered classes, multi-flip. We run ads: never write "no ads".

---

## A. Yes / No wheel (/yes-no-wheel, /roue-oui-ou-non, /ruleta-si-o-no, /roleta-sim-ou-nao, /ja-oder-nein, /ruota-si-o-no)

GSC: 1 021 impressions, 18 clicks, positions 20–48. The page Google tests most, and the one furthest from page 1.

### A1. Who searches, why, and the first three seconds
- The job: "I have a two-way question and I want something outside me to answer" — sometimes to obey, more often to find out how the answer feels. Situations: small dilemmas (text them? order in? buy it?), two people settling a disagreement, kids and teens asking "oracle" questions for fun, creators letting the wheel decide on camera, yes/no games in class.
- Our own query list shows the object does not matter: wheel, spinner, generator, flip, dice ("yes or no dice", "yes or no flip", "wheel decide yes or no"). The bare "yes or no" (pos 19.6) is shared with oracle and tarot intent: https://www.tarot.com/tarot/getting-yes-or-no-answers, a "Yes or No Tarot" page beside the wheel at https://spinthewheel.io/yes-no-tarot; in German the head word is "Orakel" (https://apps.apple.com/de/app/ja-nein-orakel/id793197522, https://miniwebtool.com/de/ja-nein-rad/ for the wheel form).
- Why chance relieves. (1) Levitt's coin-toss field experiment: people stuck on a big decision whom the coin pushed to change reported being happier months later † (https://www.nber.org/papers/w22487, plain summary https://www.pbs.org/newshour/economy/cant-decide-just-flip-coin). (2) A flip works as a catalyst, not an oracle: it cuts the wish for more information (Douneva, Jaffé & Greifeneder, https://core.ac.uk/download/211691669.pdf) and sharpens the feeling about each option (Jaffé, Reutner & Greifeneder, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6693849/; see also https://psychologytoday.com/gb/blog/time-travelling-apollo/201906/dont-leave-your-decision-chance-flip-coin). (3) Suspense is strongest at 50/50: in monkeys, the sustained dopamine response to uncertainty peaks at p = 0.5 † (Fiorillo, Tobler & Schultz, https://pubmed.ncbi.nlm.nih.gov/12649484/) — the two seconds of spin are the product. (4) The limit: people judge a random device fair yet improper for weighty choices (Keren & Teigen, "Inappropriate but fair", https://dlab.sauder.ubc.ca/sjdm/journal/10/10203/jdm10203.html). Position the wheel as tie-breaker and gut-check, never as advice. "Decision fatigue" is disputed science (https://www.psychologytoday.com/us/blog/stretching-theory/202309/is-decision-fatigue-real): write the feeling ("tired of going back and forth"), not the claim.
- First three seconds: a big two-colour wheel already loaded; one tap anywhere on it spins; the answer in very large type; the question field optional, above the wheel. No list to fill, nothing covering the wheel.

### A2. What page 1 offers, and the gaps
- Who: https://pickerwheel.com/tools/yes-or-no-wheel/ (◊ Yes/No and Yes/No/Maybe modes, several "input sets", a running count), https://spinthewheel.io/yes-no-wheel/, miniwebtool in every language ("Roue Oui ou Non", "Ruleta de sí o no", "Roleta Sim ou Não", "Ja Nein Rad", "Ruota Sì o No"), Wooclap (https://www.wooclap.com/fr/roue-aleatoire-oui-ou-non/), AhaSlides, https://codeshack.io/yes-or-no-wheel/, Omni Calculator (https://www.omnicalculator.com/everyday-life/yes-or-no), https://commentpicker.com/yes-or-no-button.php, generators (https://codebeautify.org/yes-or-no-generator, https://generate-random.org/yes-no), exact-match micro-sites (yesornoo.com, yesorno.run), iOS apps ("Yes or No Decision Maker Wheel").
- Title pattern: the keyword alone, or keyword + "Decision Maker" / "Spin to Decide" / "Free". No title promises anything the result above it does not.
- Gaps: nobody turns the answer into the gut-check the research describes (blogs write about it — https://gowintools.pages.dev/blog/trust-a-coin-flip-gut-instinct/, Psychology Today in A1 — no tool builds it in ◊); "best of 3" is not a mode ◊; the verdict dies on the screen, nothing to send; wheel, coin, dice and button sit on separate thin pages; oracle seekers land on tarot upsells; es/pt/it results are crowded by casino roulette.

### A3. Titles (≤ 60) and descriptions (≤ 155)
- **en** T: `Yes or No Wheel: Spin for an Instant 50/50 Answer` · `Yes or No Wheel – Free Spinner, Coin & Dice in One` (F) · `Yes or No Wheel: Ask, Spin, Best of 3, Share It` (F)
  D: `Type your question and tap the wheel: yes or no in one spin, at even odds. Add Maybe, keep the tally. Free, no sign-up, built for one thumb.` · `Can't decide? Spin the yes or no wheel, then notice whether the answer relieves or annoys you: that is your real choice. Even odds, free, no sign-up.`
- **fr** T: `Roue oui ou non : posez la question, lancez la roue` · `Roue oui ou non gratuite : une réponse à 50/50` · `Oui ou non ? La roue qui tranche en 2 manches gagnantes` (F)
  D: `Écrivez votre question et touchez la roue : oui ou non en un lancer, à chances égales. Option « peut-être », compteur des réponses. Gratuit, sans compte.` · `Vous hésitez ? Lancez la roue oui ou non, puis voyez si la réponse vous soulage ou vous agace : vous savez ce que vous voulez. Gratuit, à chances égales.`
- **es** T: `Ruleta sí o no: haz tu pregunta y gira, gratis` · `Ruleta sí o no: una respuesta al azar, 50/50` · `¿Sí o no? La ruleta que decide al mejor de 3` (F)
  D: `Escribe tu pregunta y toca la ruleta: sí o no en un giro, con la misma probabilidad. Añade «quizás» y lleva la cuenta. Gratis, sin registro.` · `¿No te decides? Gira la ruleta sí o no y fíjate en si la respuesta te alivia o te fastidia: ya sabes lo que quieres. Gratis y sin apuestas.`
- **pt** T: `Roleta sim ou não: faça a pergunta e gire, grátis` · `Roleta sim ou não: uma resposta na sorte, 50/50` · `Sim ou não? A roleta que decide em melhor de 3` (F)
  D: `Escreva sua pergunta e toque na roleta: sim ou não em um giro, com a mesma chance. Adicione “talvez” e acompanhe o placar. Grátis, sem cadastro.` · `Não consegue decidir? Gire a roleta sim ou não e repare se a resposta alivia ou incomoda: aí está a sua escolha. Grátis e sem apostas.`
- **de** T: `Ja oder Nein Rad: Frage stellen, drehen, Antwort` · `Ja-oder-Nein-Rad: zufällige Antwort, 50/50, gratis` · `Ja oder Nein? Das Orakel-Rad im Best of 3` (F)
  D: `Frage eintippen, Rad antippen: Ja oder Nein mit einer Drehung, bei gleicher Chance. Mit „Vielleicht“ und Zähler. Kostenlos, ohne Anmeldung.` · `Unentschlossen? Dreh das Ja-oder-Nein-Rad und achte darauf, ob dich die Antwort erleichtert oder ärgert: Dann weißt du, was du willst. Kostenlos.`
- **it** T: `Ruota sì o no: fai la domanda e gira, gratis` · `Ruota sì o no: una risposta a caso, 50/50` · `Sì o no? La ruota che decide al meglio di 3` (F)
  D: `Scrivi la tua domanda e tocca la ruota: sì o no in un giro, con la stessa probabilità. Aggiungi «forse» e tieni il conto. Gratis, senza registrazione.` · `Non sai decidere? Gira la ruota sì o no e nota se la risposta ti solleva o ti infastidisce: ecco cosa vuoi davvero. Gratis, senza scommesse.`
- Reasoning: the exact query opens every title (Google bolds it; phones cut the end). "50/50" is the benefit a doubter wants and a claim the code keeps. The second description is the differentiator: it says what a random answer is good for, which no rival snippet can say, and it is honest (no promise that the wheel "knows"). "Sin apuestas / sem apostas / senza scommesse" separates us from casino results. The German option carries "Orakel" because that is the word Germans type; use it only with the oracle skin (A4-6). Today's title repeats the keyword twice and promises nothing; at positions 20–48 a rewrite risks little.

### A4. What the page must do better (ranked by impact ÷ effort)
1. ★ Gut-check after the answer [static, S]. Two buttons under the verdict: "Relieved" / "Disappointed". On "Disappointed" the page says "Then you already know: you wanted the other one" and records the real choice. It is the research finding turned into one tap, and the line people will quote.
2. ★ Best of 3 (or 5) as a mode [static, S–M]. Three score dots, suspense that builds, a final verdict "YES, 2–1". Stops the silent re-spinning everyone does anyway and makes it a ritual.
3. ★ Four skins, one answer [static, M]. Wheel · Coin · Dice · Button as a switch on the same URL (#coin, #dice), same generator. Serves "yes or no dice / flip / spinner / generator" from one strong page instead of four thin ones; give each skin a short h2 and paragraph so the page can rank for its words.
4. Verdict card [static, M]. An image made in the browser ("Should I …? → YES, 2–1") plus a link that reopens the wheel with the question filled in (?q=, canonical to the clean URL, text rendered client-side only). Each card sent is a visit.
5. Honest lean [static, S]. 50/50 by default; presets 60/40 and 70/30 drawn to scale on the wheel, with a visible "weighted" caption. Our percentage wheel already proves the demand in French.
6. Oracle skin [static, M]. Same generator, a darker skin and twenty playful answers ("Yes", "No", "Ask again tonight"), labelled a game. Catches "Ja Nein Orakel" and oracle-minded "yes or no" searches without any claim to predict.
7. "Because…" note [static, M]. One optional line after the verdict, kept on the device with the date; a small "My decisions" list. Gives a reason to come back and see what one decided.
8. Shake to spin, tick haptics, an OBS-friendly transparent view for streamers [static, S–M].

### A5. Text under the tool — the questions, in order
1. Is the yes or no wheel really random and 50/50? (how the draw is made; the Maybe option changes the odds, say by how much)
2. Should I let a wheel decide? (the coin studies in two sentences; good for small or evenly balanced choices, not for health, money or safety)
3. How do I use the answer if I do not like it? (the gut-check; best of 3)
4. Wheel, coin, dice or generator: is there a difference? (no; same odds, pick the one you enjoy)
5. Is this an oracle or tarot? Can it predict anything? (no: chance only; evidence that people ask: https://yesnooraclee.pages.dev/blog/is-yes-no-oracle-accurate)
6. Thirty good yes/no questions for friends, couples and class (a list people search for and share).
- Do first: gut-check + best of 3 on the existing wheel; verdict card with ?q=; new description (second option) and questions 1–4. Link the yes/no wheel, the coin and the decision wheel to each other in the text: three pages, one job.

### A6. Sister page: the decision wheel (/decision-wheel, /roue-de-decision, /ruleta-de-decisiones, /roleta-de-decisoes, /entscheidungsrad, /ruota-delle-decisioni)
- Same job with more than two options (what to eat, what to watch, whose turn). The store results show the vocabulary: "Decision Maker", "Ruleta de Decisiones", "Roleta das Decisões", "Entscheidungshilfe" (https://www.desired.de/lifestyle/entscheidungshilfe-tricks/). "Too many options" is a feeling to name, not a law to quote: one meta-analysis found a mean choice-overload effect near zero † (https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf), a later one found it under conditions such as complex option sets and unclear preferences † (https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual). The gut-check (A4-1) belongs here too.
- **en** T: `Decision Wheel: Add Your Options, Spin, Decide` · `Decision Wheel – Random Choice Maker, Free, No Sign-Up` · `Decision Wheel for Dinner, Films, Chores and Turns`
  D: `Can't choose? Type your options and spin the decision wheel: one is picked at even odds. Dinner, film, chores, who goes first. Free, no sign-up.` · `Spin the decision wheel, then notice whether the pick relieves or annoys you: that tells you what you wanted all along. Even odds, free, no sign-up.`
- **fr** T: `Roue de décision : écrivez vos options, lancez la roue` · `Roue de décision gratuite : un choix au hasard, sans compte` · `Roue pour choisir : repas, film, corvée, à chances égales`
  D: `Vous n'arrivez pas à choisir ? Écrivez vos options et lancez la roue de décision : une option tirée à chances égales. Repas, film, corvée. Gratuit.` · `Lancez la roue de décision, puis voyez si le résultat vous soulage ou vous agace : vous savez ce que vous vouliez. À chances égales, gratuit, sans compte.`
- **es** T: `Ruleta de decisiones: escribe tus opciones y gira` · `Ruleta de decisiones gratis: una elección al azar` · `Ruleta para decidir: cena, peli, tareas, a quién le toca`
  D: `¿No sabes qué elegir? Escribe tus opciones y gira la ruleta de decisiones: sale una con la misma probabilidad. Gratis, sin registro y sin apuestas.` · `Gira la ruleta de decisiones y fíjate en si el resultado te alivia o te fastidia: así sabes lo que querías. Misma probabilidad, gratis, sin registro.`
- **pt** T: `Roleta de decisões: escreva as opções e gire` · `Roleta de decisões grátis: uma escolha na sorte` · `Roleta para decidir: jantar, filme, tarefas, de quem é a vez`
  D: `Não sabe o que escolher? Escreva suas opções e gire a roleta de decisões: sai uma com a mesma chance. Grátis, sem cadastro e sem apostas.` · `Gire a roleta de decisões e repare se o resultado alivia ou incomoda: assim você descobre o que queria. Mesma chance para todas, grátis, sem cadastro.`
- **de** T: `Entscheidungsrad: Optionen eintragen, drehen, entscheiden` · `Entscheidungsrad online: Zufallsauswahl, kostenlos` · `Entscheidungshilfe per Rad: Essen, Film, Aufgaben`
  D: `Du kannst dich nicht entscheiden? Optionen eintragen und das Entscheidungsrad drehen: Eine wird mit gleicher Chance gewählt. Kostenlos, ohne Anmeldung.` · `Dreh das Entscheidungsrad und achte darauf, ob dich das Ergebnis erleichtert oder ärgert: So merkst du, was du wolltest. Gleiche Chancen, kostenlos.`
- **it** T: `Ruota delle decisioni: scrivi le opzioni e gira` · `Ruota delle decisioni gratis: una scelta a caso` · `Ruota per decidere: cena, film, turni, a chi tocca`
  D: `Non sai cosa scegliere? Scrivi le opzioni e gira la ruota delle decisioni: ne esce una con la stessa probabilità. Gratis, senza registrazione.` · `Gira la ruota delle decisioni e nota se il risultato ti solleva o ti infastidisce: così capisci cosa volevi. Stessa probabilità, gratis, senza account.`

---

## B. Wheel of names / name picker (/wheel-of-names, /roue-des-noms, /rueda-de-la-suerte, /roleta-de-nomes, /namenrad, /ruota-dei-nomi)

GSC: 128 impressions, 0 click; "wheel of names" pos 22.4, "spin the wheel of names" pos 7.3.

### B1. Who searches, why, and the first three seconds
- "Wheel of names" is first a brand: university teaching blogs, school districts and directories all use it to mean wheelofnames.com (https://blogs.chapman.edu/academics/?p=4308, https://mcblogs.montgomerycollege.edu/thehub/?p=7849, https://emtech.suny.edu/?p=12627, https://alternativeto.net/software/wheel-of-names/about/). We will not take that click. The click we can take comes from people who use the phrase generically (our pos 7.3 on "spin the wheel of names"), who find the brand blocked or heavy at school, or who want one thing it does not do for them.
- Who: teachers above all (results are full of teacher tools: https://classroomscreen.com/widgets/randomizer, https://www.teachstarter.com/au/widget/random-name-selector/, https://transum.org/Software/RandomStudents/, https://www.educatorstechnology.com/2022/10/3-good-random-name-pickers-to-use-with.html; in French https://outilstice.com/2026/02/ohmyluck-tirages-au-sort-gratuits-classe/), then meeting hosts, streamers and raffle organisers, families.
- The job: "pick someone in front of others so that nobody can say I chose". The picker wants legitimacy; the room feels suspense, and sometimes dread. Research cuts both ways: random calling raises anxiety for students who fear being judged (Cooper, Downing & Brownell, https://stemeducationjournal.springeropen.com/track/pdf/10.1186/s40594-018-0123-6; advice built on it: https://depts.washington.edu/stepuw/managing_anxiety), while "no hands up" with lollipop sticks made random picking a mainstream practice (Wiliam, https://ascd.org/el/articles/the-right-questions-the-right-way; https://www.nwesd.org/wp-content/uploads/2013/08/EL_No_Hands-Up_kdj.pdf) and drew pushback (https://www.pressreader.com/uk/the-daily-telegraph/20150909/281775627933610). Dallimore, Hertenstein & Platt (2013, cold-calling raises voluntary participation) is the usual counter-citation: not returned by the search, verify before citing. People also accept an unequal outcome more readily when a random procedure produced it (Bolton, Brandts & Ockenfels, https://ideas.repec.org/a/ecj/econjl/v115y2005i506p1054-1076.html).
- First three seconds: my last list already there (or a sample I can type over), the wheel big, "paste a list" obvious, and one line of trust: no account, names stay on this device.

### B2. What page 1 offers, and the gaps
- Who: https://wheelofnames.com (◊ colours, sounds, images on slices, remove the winner, saving and sharing behind a sign-in; ad-funded — its ad network presents it at https://srand.publisher-collective.com/news/wheel-of-names; tracker profile at https://www.ghostery.com/whotracksme/websites/wheelofnames.com), https://pickerwheel.com (◊ normal / elimination / accumulation modes), https://spinthewheel.io/wheel-of-names, https://commentpicker.com/wheel-of-names.php, https://miniwebtool.com/random-name-picker/, https://www.vevox.com/wheel-of-names-picker, https://www.seatingplan.com/tools/wheelofnames, https://ohmyluck.com, https://inventivehq.com/tools/random/wheel-of-names, iOS apps reusing the name, Canva and AhaSlides in the localized results.
- Title pattern: "Wheel of Names" + "Free Random Name Picker"; clones add "#1". One feature has reached rivals' titles: no repeats ("… Tournez ou Tirez, Sans Répétition" at https://miniwebtool.com/fr/s%C3%A9lecteur-de-nom-al%C3%A9atoire/, "… Sem Repetir" in Portuguese) — a sign people ask for it.
- What worries users, judging by what gets written: rigging (finding 5), privacy and sign-up (a German rival leads with "Läuft in deinem Browser · ohne Anmeldung", https://kissmyskills.com/de/pages/random-name-picker), and which wheel suits a classroom (https://www.techloy.com/which-spin-wheel-is-best-for-the-classroom/, https://spinthewheel.io/article/best-name-picker-for-teachers).
- Gaps: several classes remembered without an account ◊; fairness over time (everyone once before anyone twice, who is absent today); picking that is kind to anxious pupils; a record of who was picked; a board mode that survives bad school wifi.

### B3. Titles (≤ 60) and descriptions (≤ 155)
- **en** T: `Wheel of Names: Free Name Picker, No Repeats, No Sign-Up` · `Wheel of Names for Teachers – Remembers Your Classes` (F) · `Wheel of Names: Paste a List, Spin, Pick Fairly – Free`
  D: `Paste your names and spin: one fair pick at a time, no repeats until everyone has had a turn. Lists stay on your device. Free, no account.` · `A wheel of names that remembers your classes and who was already picked. Fair by design, full screen for the board, free, no sign-up.` (F)
- **fr** T: `Roue des noms : tirage au sort de prénoms sans répétition` · `Roue des prénoms pour la classe : vos listes mémorisées` (F) · `Roue des noms gratuite : collez la liste, lancez la roue`
  D: `Collez vos prénoms et lancez la roue : un nom tiré au hasard, sans répétition tant que tout le monde n'est pas passé. Gratuit, sans compte.` · `La roue des noms qui retient vos classes et qui est déjà passé. Plein écran pour le tableau, hasard équitable, gratuite et sans inscription.` (F)
- **es** T: `Ruleta de nombres: sortea un nombre al azar, sin repetir` · `Ruleta de nombres para clase: recuerda tus listas` (F) · `Ruleta de nombres gratis: pega la lista y gira`
  D: `Pega los nombres y gira la ruleta: sale uno al azar, sin repetir hasta que hayan salido todos. Tus listas se quedan en tu dispositivo. Gratis.` · `La ruleta de nombres que recuerda tus clases y quién ha salido ya. Pantalla completa para la pizarra, azar justo, gratis y sin apuestas.` (F)
- **pt** T: `Roleta de nomes: sorteie um nome, sem repetir, grátis` · `Roleta de nomes para a sala de aula: guarda suas turmas` (F) · `Roleta de nomes grátis: cole a lista e gire`
  D: `Cole os nomes e gire a roleta: um nome sorteado por vez, sem repetir até todos terem saído. Suas listas ficam no seu aparelho. Grátis, sem cadastro.` · `A roleta de nomes que lembra suas turmas e quem já foi sorteado. Tela cheia para o quadro, sorteio justo, grátis e sem cadastro.` (F)
- **de** T: `Glücksrad mit Namen: Namen auslosen ohne Wiederholung` · `Namensrad für den Unterricht: merkt sich deine Klassen` (F) · `Namen auslosen: Liste einfügen, Rad drehen – kostenlos`
  D: `Namen einfügen, Rad drehen: Ein Name wird zufällig gezogen, ohne Wiederholung, bis alle dran waren. Deine Listen bleiben auf deinem Gerät. Kostenlos.` · `Das Glücksrad mit Namen, das sich Klassen und bereits Gezogene merkt. Vollbild für die Tafel, fairer Zufall, kostenlos und ohne Anmeldung.` (F)
- **it** T: `Ruota dei nomi: estrai un nome a caso, senza ripetizioni` · `Ruota dei nomi per la classe: ricorda i tuoi elenchi` (F) · `Ruota dei nomi gratis: incolla l'elenco e gira`
  D: `Incolla i nomi e gira la ruota: un nome estratto a caso, senza ripetizioni finché non sono usciti tutti. Gli elenchi restano sul tuo dispositivo.` · `La ruota dei nomi che ricorda le tue classi e chi è già uscito. Schermo intero per la LIM, sorteggio equo, gratis e senza registrazione.` (F)
- Reasoning: the phrase people type comes first, even though the navigational click is lost: what remains is the generic and the dissatisfied searcher, and to that person "no repeats" (already proven in rivals' titles) and "remembers your classes" (claimed by nobody) are reasons. Never "#1", never "best", never "alternative" in the tool's own title (the page /wheel-of-names-alternative serves that intent). "Lists stay on your device" must stay true: say "unless you publish the draw" in the body.

### B4. What the page must do better (ranked)
1. ★ Classes remembered on the device [static, M]. Named lists ("5B", "Monday stand-up"), last used first, one tap to switch; move a class to another device with a link whose fragment carries the list (nothing sent to a server).
2. Fair rotation [static, S–M]. "Everyone once before anyone twice", a visible "not picked yet: 7", an "absent today" switch per name. No-repeat rounds already exist as an option: make them the default for class lists and add the counter and the absences.
3. ★ Kind mode [static, M]. The wheel picks one and shows the next two "on deck"; an optional pass token per pupil; an optional ten-second thinking timer before the name appears. It answers the anxiety research directly, and gives teacher blogs something to write about.
4. ★ Participation log [static, M]. Per class: who was picked and when, as a printable page or CSV. For teachers who grade participation and for hosts who must show a fair rota. Kept on the device.
5. Board mode [static, M]. Full screen, the name very large, Space to spin, works offline after the first visit (service worker).
6. Paste anything [static, S]. A spreadsheet column, "Last, First", an emailed roster; a switch to show first names only on the projector.
7. One list, next actions [static, S]. From the same class: teams, order of passage, pairs, with the list already loaded in those tools.

### B5. Text under the tool — the questions, in order
1. Is the wheel of names really random? Can it be rigged? (our draw explained; link to the proof page; see finding 5)
2. How do I stop a name coming up twice, or remove the winner?
3. Can I save my classes without an account? Where are the names kept? (on the device; what publishing changes)
4. How many names fit on the wheel?
5. Is it fair to pick pupils at random? (what the studies say, and how to do it kindly: think time, pass, on-deck)
6. Is this the Wheel of Names site? (no: an independent tool — honest, and it answers the brand confusion in our own queries)
- Do first: remembered classes + fair rotation; first title option now, the "teachers" one when classes ship; kind mode before the August–September return to school, with a pitch to teacher blogs.

---

## C. Coin flip (/coin-flip, /pile-ou-face, /cara-o-cruz, /cara-ou-coroa, /kopf-oder-zahl, /testa-o-croce)

GSC: /coin-flip 356 impressions, 0 click (pos 25); /pile-ou-face 122 impressions, 0 click ("pile ou face" pos 12.6 — our nearest miss).

### C1. Who searches, why, and the first three seconds
- Jobs: break a tie between two people (who starts, who pays, who gets the front seat); a private two-way decision (the Levitt study in A1 was a coin toss); a maths lesson on chance; curiosity about whether a toss is truly even; a toss for sport or a game. The gambling neighbour is real: stake.com "Flip" pages rank in es/pt/de.
- The school intent is strong in French: the "pile ou face en ligne" results mix tools with academy worksheets on frequency and simulation (https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/jeu-du-pile-ou-face/, https://mathsciences.ac-versailles.fr/IMG/pdf/demasquer_un_tricheur.pdf, a worksheet on "fluctuation d'une fréquence" from Orléans-Tours). Teachers and pupils look for a coin they can throw hundreds of times.
- Curiosity has a news hook in every language: Bartoš et al. recorded 350,757 flips and found a coin lands on the side it started on slightly more often than half the time (about 50.8 % †), as Diaconis, Holmes & Montgomery had predicted (about 51 % †): https://arxiv.org/abs/2310.04153, https://www.stat.berkeley.edu/~aldous/157/Papers/diaconis_coinbias.pdf, https://scientificamerican.com/article/scientists-destroy-illusion-that-coin-toss-flips-are-50-50/, https://www.spektrum.de/kolumne/muenzwurf-ist-nicht-fair-kopf-oder-zahl-erscheinen-nicht-gleich-haeufig/2206100, https://www.ilpost.it/2024/01/11/lancio-moneta-casuale/.
- First three seconds: a coin that flips on the first tap, the result in a word as well as a picture, another flip at once. Google's own coin does exactly that on the results page (finding 4). Whoever still clicks wants more than one flip: many flips, a history, a fairness answer, a particular coin, or a flip shared with someone who is not in the room.

### C2. What page 1 offers, and the gaps
- Who: Google's widget; Wikipedia; https://justflipacoin.com; https://flipcoin.net; calculators (https://www.omnicalculator.com/statistics/coin-flipper, https://www.calculatorsoup.com/calculators/statistics/coin-flipper.php); https://commentpicker.com/flip-a-coin.php; https://gleam.io/tools/flip-a-coin; https://meltvalue.com/flip-a-coin with a separate "Flip a Coin 100 Times" page; classroom simulators (https://geogebra.org/m/qfymmxnk, https://web-apps.thecoatlessprofessor.com/randomness/coin-flip-simulator.html, https://toytheater.com/?p=4385); miniwebtool, visu.network, mecanik.dev, abacktools in each language; wavespeed.ai and poyo.ai; voice assistants (https://www.giga.de/extra/android/tipps/muenze-werfen-mit-apps-siri-und-alexa/).
- Title pattern: "Flip a Coin" / "Coin Flip" + "Heads or Tails" + "Online" or "Simulator"; a count variant ("100 times").
- Gaps: a flip two distant people can both trust; a fairness answer shown with the visitor's own flips; a frequency mode fit for a lesson (the GeoGebra applets are the incumbent); "is my streak normal?"; faces you can name; first-to-N.

### C3. Titles (≤ 60) and descriptions (≤ 155)
- **en** T: `Coin Flip: Flip a Coin Online – Heads or Tails, 50/50` · `Flip a Coin 1, 10 or 100 Times: Streaks and Stats` (F) · `Coin Flip Online: Exactly 50/50, Streaks and History`
  D: `Flip a coin online in one tap: heads or tails at exactly 50/50, with your streaks and full history. Free, no app, no sign-up, full screen.` · `A real toss lands on its starting side about 50.8% of the time (study of 350,757 flips). This coin is exactly 50/50. Flip once or 100 times, free.` (F)
- **fr** T: `Pile ou face en ligne : lancez une pièce, 50/50 exact` · `Pile ou face : 1, 10 ou 100 lancers, séries et fréquences` (F) · `Pile ou face gratuit : tirage à la pièce, sans appli`
  D: `Lancez une pièce en ligne d'un geste : pile ou face à 50/50 exact, avec vos séries et l'historique des lancers. Gratuit, sans appli, sans inscription.` · `Une vraie pièce retombe du côté de départ environ 50,8 % du temps (étude sur 350 757 lancers). Celle-ci fait 50/50 exact. 1 ou 100 lancers, gratuit.` (F)
- **es** T: `Cara o cruz online: lanza una moneda, 50/50 exacto` · `Cara o cruz: 1, 10 o 100 lanzamientos, rachas y datos` (F) · `Lanzar una moneda online gratis: cara o cruz al instante`
  D: `Lanza una moneda online con un toque: cara o cruz a 50/50 exacto, con tus rachas y el historial. Gratis, sin app, sin registro y sin apuestas.` · `Una moneda real cae del lado inicial cerca del 50,8 % de las veces (estudio de 350 757 lanzamientos). Esta es 50/50 exacto. Gratis, 1 o 100 tiradas.` (F)
- **pt** T: `Cara ou coroa online: jogue uma moeda, 50/50 exato` · `Cara ou coroa: 1, 10 ou 100 lançamentos e sequências` (F) · `Jogar moeda online grátis: cara ou coroa na hora`
  D: `Jogue uma moeda online com um toque: cara ou coroa a 50/50 exato, com suas sequências e o histórico. Grátis, sem app, sem cadastro e sem apostas.` · `Uma moeda real cai do lado inicial cerca de 50,8% das vezes (estudo com 350.757 lançamentos). Esta é 50/50 exato. 1 ou 100 lançamentos, grátis.` (F)
- **de** T: `Kopf oder Zahl online: Münze werfen, exakt 50/50` · `Münzwurf online: 1, 10 oder 100 Würfe mit Serien` (F) · `Kopf oder Zahl: kostenloser Münzwurf ohne App`
  D: `Wirf online eine Münze: Kopf oder Zahl mit einem Fingertipp, exakt 50/50, mit Serien und Verlauf. Kostenlos, ohne App, ohne Anmeldung, auch im Vollbild.` · `Eine echte Münze landet in rund 50,8 % der Würfe auf der Seite, mit der sie startete (Studie, 350.757 Würfe). Diese wirft exakt 50/50. Kostenlos.` (F)
- **it** T: `Testa o croce online: lancia una moneta, 50/50 esatto` · `Testa o croce: 1, 10 o 100 lanci, serie e statistiche` (F) · `Lancio della moneta online gratis: testa o croce subito`
  D: `Lancia una moneta online con un tocco: testa o croce al 50/50 esatto, con le tue serie e lo storico. Gratis, senza app, senza registrazione.` · `Una moneta vera cade sul lato di partenza circa il 50,8% delle volte (studio su 350.757 lanci). Questa è 50/50 esatto. 1 o 100 lanci, gratis.` (F)
- Reasoning: the head query first, then the one thing Google's widget cannot say about itself: exact odds, streaks, history. The study line is a rare case of a curiosity hook that is also true and checkable; it needs the multi-flip mode and the 50.8 % figure re-read in the paper before it goes live. French is the place to start: position 12.6 against a page 1 of templates and worksheets.

### C4. What the page must do better (ranked)
1. Many flips at once, with live numbers [static, S–M]. 1 / 10 / 100 / 1 000; a bar for heads and tails and a line showing the share of heads settling toward one half. In French, name it "fréquence" and let teachers export the series.
2. ★ Fairness band [static, S–M]. After twenty flips, show the visitor's split inside the range a fair coin gives ("58 % heads after 50 flips is ordinary: a fair coin lands between 36 % and 64 % nineteen times in twenty") and the longest streak to expect. It answers "rigged?" by teaching.
3. ★ Flip with a friend [static with a public randomness round, M–L]. One link, opened by both; the side comes from a public value that did not exist when the link was made, so neither person can tilt or redo it. The idea is as old as Blum's "coin flipping by telephone" (see https://en.wikipedia.org/wiki/Commitment_scheme; IACR record returned for that title: https://www.iacr.org/cryptodb/data/paper.php?pubkey=917); nobody offers it to ordinary people ◊.
4. First to 2, 3 or 4 [static, S]. A score and a clear end; pairs with "call your side", which exists.
5. Named faces [static, S–M]. Two words, emoji or photos ("Pizza" / "Sushi"), carried in a share link.
6. ★ Local coin, local words [static, M]. Our own drawing of a euro-like, real-like or peso-like coin, chosen by language; no mint artwork. In Spanish the sides change name by country — cara o cruz, águila o sol (Mexico), cara o ceca (Argentina), cara o sello (Andean countries) † (https://billiken.lat/saber-mas/cara-o-ceca-conoce-el-origen-el-significado-y-las-variantes-de-esta-famosa-expresion/; one app's Mexican listing is titled "Simulador Moneda: Águila o Sol"). Rivals' templates ship word-for-word names ("Cabeza o Cola", "Cabeça ou Cauda" in app titles). Label the faces by region and name the variants in the text.
7. Two or three coins at once [static, S]. For games and for probability lessons.
8. Shake to flip, a real coin sound, an instant result when motion is reduced [static, S].

### C5. Text under the tool — the questions, in order
1. Is an online coin flip really 50/50? Could it be rigged? (how the side is drawn; the fairness band)
2. Is a real coin toss 50/50? (the 350,757-flip study and what "same side" means; pages already compete on this: https://flip-a-coin.com/article/is-flip-a-coin-truly-random/, https://www.scienceabc.com/pure-sciences/is-a-coin-toss-really-fair.html)
3. What are the odds of five or ten heads in a row? Is my streak normal? (https://www.scientificamerican.com/blog/roots-of-unity/has-anyone-ever-flipped-heads-76-times-in-a-row/)
4. Which side is heads, which is tails? In French: "quel côté est pile ?" (asked for real: https://fluxdeconnaissances.com/information/page/read/44499-quel-cote-pile-ou-face; answer with the ECB's common and national sides, https://ecb.europa.eu/euro/coins/common/html/index.fr.html)
5. How do two people flip a coin fairly at a distance?
6. Can I flip 100 times, or several coins at once?
- Do first: multi-flip with the fairness band; French page first (frequency mode + "quel côté est pile"); flip with a friend as the page's signature.

---

## D. Giveaway pickers (/twitter-giveaway-picker and the Instagram, Facebook, TikTok, YouTube pages; fr /tirage-au-sort-instagram)

GSC: /twitter-giveaway-picker 568 impressions, pos ≈ 27 ("twitter picker", "twitter giveaway picker", "retweet picker", "x giveaway picker"); the pickers together ≈ 1 000 impressions.

### D1. Who searches, why, and the first three seconds
- Who: small creators, shops, streamers and community managers running "follow + repost / comment to win". The job: name winners fast, without paying or handing over the account, in a way followers will believe; then announce it.
- Fears on the organiser's side: being accused of favouritism, a bot or a duplicate winning, breaking a platform or legal rule. On the audience's side: plain distrust — fake giveaways are common enough for a consumer-protection alert (FTC, finding 5), for security vendors (https://www.bitdefender.com/en-us/blog/hotforsecurity/instagram-giveaway-scams) and for a picker vendor's own guide (https://www.easypromosapp.com/blog/en/fake-instagram-giveaways/). Proof that a real draw took place is worth something to both.
- Platform reality shapes the tools. X ended free API access in 2023 (https://techcrunch.com/2023/02/01/twitter-to-end-free-access-to-its-api, https://www.engadget.com/twitter-shut-off-its-free-api-and-its-breaking-a-lot-of-apps-222011637.html): "paste a tweet link, get the reposts" now costs the tool money. Instagram gives comments only through a signed-in business or creator account, and not always all of them — two help-centre titles say it: "Why Instagram personal profiles can't run a comments giveaway?" (https://soporte.easypromosapp.com/hc/en-us/articles/115002006826) and "Why are there less comments imported than what I see on Instagram?" (https://soporte.easypromosapp.com/hc/en-us/articles/360015891671/).
- So there are two camps: sign-in or paid tools that fetch, and tools like ours that work in the visitor's own browser (a paste, or a bookmark on Instagram) and see nothing private. First three seconds: people arrive expecting a box for the post link. Say at once what to paste and show the two steps (copy, paste) in a ten-second loop; then the true badges: no login, nothing uploaded, duplicates removed.

### D2. What page 1 offers, and the gaps
- Who: commentpicker.com, a page per platform (https://commentpicker.com/twitter.php, https://commentpicker.com/instagram.php, https://commentpicker.com/youtube.php, https://commentpicker.com/tiktok.php, https://commentpicker.com/facebook-groups.php); Gleam, a blog post or FAQ per question (https://gleam.io/blog/twitter-giveaway-picker/, https://gleam.io/faq/integrations/social-media-platforms/how-to-pick-a-winner-from-instagram-comments); Woobox (https://woobox.com/pickawinner); Easypromos; Circleboom, with eight or more posts on repost-picker variants (https://circleboom.com/blog/free-x-giveaway-picker-pick-from-retweets-likes-or-replies/); SweepWidget ("Best Facebook Giveaway Picker Tools for 2026 (Compared)"); https://www.iconosquare.com/free-tools/instagram-giveaway-picker; https://vidiq.com/youtube-comment-picker/; API sellers (https://xquik.com/en/twitter-giveaway-picker, https://api.sorsa.io/playground/giveaway-picker); browser add-ons and iOS apps. In French: https://blog.hubspot.fr/marketing/tirage-au-sort-instagram, https://www.leptidigital.fr/marketing-influence/application-tirage-sort-instagram-33659/, https://www.alucare.fr/comment-faire-un-tirage-au-sort-de-commentaire-instagram/, https://visu.network/fr/outils/tirage-au-sort-instagram/.
- Title pattern: "[Platform] Comment Picker" or "Giveaway Picker" + "Free" + "Random Winner"; blogs use "How to pick a winner…" and "Best … tools 2026 (compared)".
- Gaps: a result followers can check without trusting the organiser or the tool — sold as a paid service by RANDOM.ORG (https://www.random.org/draws/, https://giveaways.random.org/), absent from the free pickers ◊; an honest path for X after the API change; entry hygiene shown as numbers; backups with a redraw rule; the announcement and the rules in the same flow; help for the winner, who is the scammers' target.

### D3. Titles (≤ 60) and descriptions (≤ 155)
- **en** (X page) T: `Twitter Giveaway Picker (X): Free Retweet & Reply Picker` · `Twitter Picker for X Giveaways – No Login, Proof Link` (F) · `Retweet Picker: Draw X Giveaway Winners, Duplicates Out`
  D: `Paste the reposts or replies of your X post: every @username is found, duplicates removed. Draw winners and backups. Free, no login, nothing uploaded.` · `No access to your X account needed: copy the repost list, paste, draw. Duplicates and excluded accounts out, winners and backups, a proof link to share.` (F)
- **fr** (Instagram page) T: `Tirage au sort Instagram gratuit, sans connexion` · `Tirage au sort Instagram : gagnants, suppléants, preuve` (F) · `Tirage au sort concours Instagram gratuit, sans doublons`
  D: `Tous les commentaires de votre publication, doublons retirés, vos règles appliquées : tirez gagnants et suppléants. Gratuit, sans connexion à Instagram.` · `Tirage au sort Instagram sans donner vos identifiants : commentaires importés, mentions et mots vérifiés, résultat que chacun peut contrôler. Gratuit.` (F)
- **en** (Instagram page) T: `Instagram Giveaway Picker: Free Comment Picker, No Login` · `Instagram Comment Picker: Winners, Backups, No Login` · `Instagram Giveaway Picker with Backups and Proof Link` (F)
  D: `Every comment of your post in one click, read in your own browser: duplicates and your account removed, tag and word rules applied. Free, no login.` · `Pick Instagram giveaway winners without handing over your account: comments read in your browser, your rules applied, winners and backups drawn. Free.`
- Other platform pages (en), same frame: "[Platform] Giveaway Picker: Free Comment Picker, No Login" · description = what to copy on that platform + duplicates removed + winners and backups + free. Keep each page's steps specific to its platform, or the five pages read as one page copied five times.
- Reasoning: people still type "twitter", so it leads and "(X)" follows; "retweet" and "reply" cover the variants in our queries. "No login" is the fear answered. "Proof link" is the differentiator, to print only when publication is live in production. Nothing about fetching from a link: we do not do it.

### D4. What the page must do better (ranked)
1. Entry hygiene as a funnel [static, S]. "412 lines pasted → 371 accounts → 3 excluded → 368 in the draw", downloadable; a switch between one entry per account and one per comment. Organisers paste this in their announcement: it reads as care.
2. ★ Announce first, draw later [record, M]. The organiser shares the proof link before the draw; the page shows the list fingerprint, the set time and "pending". At that time the draw takes its randomness from a public beacon round nobody could know or redo (drand, run by the League of Entropy: https://docs.drand.love/developer/http-api, https://blog.cloudflare.com/league-of-entropy). A committed seed proves nothing was changed afterwards; this also proves nobody drew ten times and kept the best. Fetch the round through our own function so the page's security policy stays as it is.
3. ★ A certificate that cannot be faked [record, S–M]. A result card with a QR and a ten-character code leading to the public record. The image is only a pointer; the record is the proof. This is the answer to the owner's note of 9 Dec asking for a draw certificate that AI cannot alter: an edited image fails at the first scan.
4. ★ "Did I really win?" [record, S]. A page for the person who got the message: enter the code, see the organiser's record, read three lines on what a real organiser never asks for. Turns the scam fear into our trust.
5. The link people expect [static, S]. A field that accepts a post link and answers honestly per platform with the exact steps and the short loop; never a dead end. On X, say what a copied repost list can miss: seeing the full list is a known pain (https://help.x.com/en/using-x/repost-faqs, "Why can't I see who retweeted a post anymore?" https://circleboom.com/blog/why-cant-i-see-who-retweeted-a-post-anymore/). Recommend "reply to enter" in our own guide: replies sit in public under the post (protected accounts and hidden replies aside), so anyone can recount them.
6. The kit after the draw [static, S]. "Copy the announcement" with the proof link; the rules template we already have; the release line Instagram asks for (https://help.instagram.com/179379842258600).
7. Bonus entries, shown openly [static, M]. "+1 for a tagged friend" through the weighted engine, with each person's chance visible.
8. Review flags, never automatic exclusion [static, M]. Look-alike handles and bursts of new accounts marked for the organiser to check.

### D5. Text under the tool — the questions, in order
1. How do I pick a random winner from comments or reposts? (the steps for this platform; the question Gleam answers on a page of its own)
2. Is the draw really random, and how can my followers check it?
3. Do I have to log in? Is it safe? What do you keep?
4. Why can no free tool load reposts from a link any more?
5. What rules must a giveaway follow here? In French the bailiff question is alive and sources disagree in their very titles (https://www.blogdumoderateur.com/depot-reglement-jeux-concours-huissier/, https://www.journaldunet.com/management/juridique/1148676-loteries-et-jeux-concours-exit-l-obligation-de-rediger-un-reglement/): read the current Code de la consommation before writing, and link rather than assert.
6. What if the winner does not answer? (backups, a stated deadline, a recorded redraw)
- Do first: hygiene funnel + link field on every platform page; announce-first draw with the QR certificate; "Did I really win?" and the after-draw kit.

---

## E. Home and the generic intent (/, /tirage-au-sort, /sorteo-online, /sorteio-online, /zufallsgenerator, /sorteggio-online)

GSC: home 872 impressions, 15 clicks; "spin the wheel" pos 10.9, "random wheel" pos 20, "wheel picker" pos 20.5. Owner's goal: page 1 for "tirage au sort" and "wheel picker".

### E1. Who searches, why, and the first three seconds
- The broadest job on the site: "I must choose one from a list, now, in front of people". Mostly on a phone, mostly once. Fifteen seconds: paste, spin, show.
- "Spin the wheel" is a mixed results page: pickers, but also prize wheels for shops and streams (https://easypromosapp.com/spin-the-wheel, https://streamlabs.com/de-de/stream-widgets/spin-wheel), a TV show (https://www.rottentomatoes.com/tv/spin_the_wheel), bonus wheels (https://www.bonus.com/spin/). Position 10.9 there is the most valuable number in the account: one step from page 1.
- "Tirage au sort" is not a wheel query. dCode holds it with plain list tools (https://www.dcode.fr/tirage-au-sort, https://www.dcode.fr/nombre-aleatoire); teacher blogs recommend Fluky and, since February 2026, Ohmyluck (https://outilstice.com/2016/11/fluky-une-roulette-de-la-chance-pour-tous-vos-tirages-au-sort/, https://outilstice.com/2026/02/ohmyluck-tirages-au-sort-gratuits-classe/). The French searcher wants a draw — a winner, teams, an order, numbers — and takes the wheel as a pleasant way to get it.
- First three seconds: the wheel and the list together, a sample I can type over or my last list, one obvious button, my language without asking, nothing over the wheel.

### E2. What page 1 offers, and the gaps
- Who: https://wheelofnames.com, https://pickerwheel.com, spinthewheel.app and .io (◊ large libraries of ready-made wheels), wheeldecide.com, https://spin-the-wheel.net, https://spinzywheel.com/, the github.io and pages.dev clones, https://www.vevox.com/spin-the-wheel, Wordwall's random wheel for teachers (https://wordwall.zendesk.com/hc/en-gb/articles/360015837878--How-to-Create-a-Random-Wheel-Activity), https://commentpicker.com/wheel-pickers.php, AhaSlides, Canva, iOS apps ("Spin The Wheel - Random Picker"); in French dCode, Wooclap (https://www.wooclap.com/fr/roue-de-la-chance/ and four variants), miniwebtool, and logo sites that host wheels (https://logos-world.net/roue-aleatoire/).
- Title pattern: "Spin the Wheel – Random Picker", Free, Online, "#1", a wheel emoji.
- Complaints: not readable with this tool. ◊ In this app category the recurring ones are ads between spins and basics behind a subscription; the aggregator pages exist to check (https://justuseapp.com/en/app/6503692119/spin-the-wheel-finger-picker/reviews, https://unitq.com/unitq-scorecards/spinthewheel).
- Gaps: a result that travels (image or short replay); proof on an ordinary draw; one list serving several kinds of draw; lists kept without an account; wording a native would write in 22 languages, where rivals ship machine templates; an honest weighted mode (our French clicks prove that demand).

### E3. Titles (≤ 60) and descriptions (≤ 155)
- **en** T: `Spin the Wheel: Random Wheel Picker | Real Wheel Picker` (current: keep) · `Spin the Wheel – Free Random Wheel Picker with Proof Link` (F) · `Wheel Picker: Spin a Random Wheel, Free & Verifiable` (F)
  D: `Paste your list and spin the wheel: one random pick in seconds. Remove the winner, spin again. Free, no sign-up, 22 languages, your list is kept.` · `A random wheel picker for names, prizes and decisions: winners and backups, percentages, teams, and a proof link anyone can check. Free, no account.` (F)
- **fr** T: `Tirage au sort en ligne gratuit : roue, équipes, nombres` (current: keep) · `Tirage au sort gratuit en ligne : roue, liste, preuve` (F) · `Roue de tirage au sort en ligne, gratuite et vérifiable` (F)
  D: `Collez votre liste et lancez le tirage au sort : un gagnant à la roue, des équipes, un ordre de passage ou des nombres. Gratuit, sans inscription.` · `Tirage au sort en ligne en quelques secondes : roue ou liste, gagnants et suppléants, lien de preuve à partager. Gratuit, sans compte, sur mobile.` (F)
- **es** T: `Sorteo online gratis: ruleta aleatoria para sortear` (current: keep) · `Ruleta aleatoria online: sorteo gratis y comprobable` (F) · `Sorteo online de nombres: ruleta, equipos y números`
  D: `Pega tu lista y gira la ruleta: un ganador al azar en segundos. Quita al ganador y vuelve a girar. Gratis, sin registro y sin apuestas.` · `Sorteos online para clase, redes y amigos: ruleta de nombres, equipos, orden y números. Gratis, sin cuenta, tu lista se guarda en tu dispositivo.`
- **pt** T: `Sorteio online grátis: roleta aleatória para sortear` (current: keep) · `Roleta aleatória online: sorteio grátis e verificável` (F) · `Sorteio online de nomes: roleta, times e números`
  D: `Cole sua lista e gire a roleta: um vencedor sorteado em segundos. Tire o vencedor e gire de novo. Grátis, sem cadastro e sem apostas.` · `Sorteios online para aula, redes e amigos: roleta de nomes, times, ordem e números. Grátis, sem conta, sua lista fica salva no seu aparelho.`
- **de** T: `Glücksrad online: kostenloser Zufallsgenerator zum Auslosen` (current: keep) · `Glücksrad online drehen: kostenlos, fair, überprüfbar` (F) · `Zufallsgenerator mit Glücksrad: Namen, Teams, Zahlen`
  D: `Liste einfügen, Glücksrad drehen: ein Gewinner per Zufall in Sekunden. Gewinner entfernen, weiterdrehen. Kostenlos, ohne Anmeldung.` · `Auslosen für Unterricht, Gewinnspiel und Freunde: Glücksrad für Namen, Teams, Reihenfolge und Zahlen. Kostenlos, ohne Konto, Liste bleibt gespeichert.`
- **it** T: `Sorteggio online gratis: ruota per estrazioni casuali` (current: keep) · `Ruota della fortuna online: estrazione gratis, verificabile` (F) · `Estrazione casuale online: ruota, squadre e numeri`
  D: `Incolla l'elenco e gira la ruota: un vincitore estratto a caso in pochi secondi. Togli il vincitore e rigira. Gratis, senza registrazione.` · `Estrazioni online per classe, social e amici: ruota dei nomi, squadre, ordine e numeri. Gratis, senza account, l'elenco resta sul tuo dispositivo.`
- Reasoning: the English home title ranks 10.9 on its first three words — leave it and work on the description, the speed and the links pointing at it (charter rule 22). The current localized titles already open with the job word that keeps casinos away; keep them and test the "verifiable" variant on one language at a time once the proof link is live. The brand sits at the end of the home title only.

### E4. What the page must do better (ranked)
1. First spin within two seconds on an ordinary phone, last list back in place, sample names editable where they stand [static, S–M]. Speed is the feature a one-shot visitor notices.
2. ★ A result that travels [static, M]. One tap: an image card (winner, size of the list, date, proof code) and, where the browser allows, a five-second replay of the spin for WhatsApp, stories or TikTok. Today the result leaves as text only (copy or the phone's share sheet).
3. Proof on any draw, one tap, off by default [record, S–M], with the QR certificate of D4-3.
4. ★ One list, five draws [static, M]. Tabs above the same list: a winner · several winners and backups · teams · an order · pairs. dCode's breadth with the wheel's pleasure; the tools exist, they need a shared list.
5. Named lists without an account, and "send to my phone" by QR [static, M].
6. Embeds as distribution [static, S]. The snippet already ends with a visible credit link (EmbedBuilderIsland). Add a small mark inside the embedded wheel that opens the full tool, paste-ready how-tos for Google Sites, WordPress, Notion and school platforms, and a transparent view for streams. Every wheel on a school or club site is a link and a signpost.
7. The feel of the wheel: tick, haptics, the slowing-down; an instant mode when motion is reduced [static, S].
8. Seasonal skins offered at the right moment (see section F), and templates only where a real job exists: fifty thin template pages dilute the site.

### E5. Text under the tool — the questions, in order
1. Is the wheel really random? Can it be rigged? How can someone else check? (a developer's post on how spinning wheels really pick shows the curiosity: https://dev.to/joe8_lin_tw/turns-out-a-random-spin-wheel-doesnt-pick-a-winner-and-rotate-to-it-it-spins-first-then-1pke)
2. How do I make my own wheel? (names, colours, chances)
3. How do I remove the winner or draw several winners?
4. Can I save and share my wheel without an account?
5. Is it free? Why are there ads? (one honest line: ads pay for the site, the tool stays free — the owner's note of 9 Dec)
6. French page: "Comment faire un tirage au sort équitable ?" with links to the rules template and the giveaway pages.
- Do first: protect "spin the wheel" (title untouched; description, speed, internal links); the travelling result with proof code; one list, five draws.

---

## F. How to make people want to click, and come back

Brand
- People half-remember us: "spin the real", "the reel wheel", "pick a real" are in our queries. Own the one word they keep: REAL = the wheel you can check. Tagline: "The wheel you can check." / "La roue qu'on peut vérifier." One sentence, the same on the home page, the proof page, the share card and the embed credit.
- Make the name machine-readable: WebSite and Organization data with `name` and `alternateName` (so the site name shows on phones), a favicon legible at 16 px, one look for every share image.

The click
- Query words first, one concrete benefit, one thing only we can say; title and h1 saying the same thing, or Google is more likely to rewrite the title. Keep what ranks (home, the percentage wheel) and rewrite where we sit beyond position 20.
- FAQ markup no longer enlarges a snippet: since August 2023 Google shows FAQ rich results for a few government and health sites only (https://developers.google.com/search/blog/2023/08/howto-faq-changes). Write the questions for readers and for answer engines, not for stars.
- No ratings we did not collect, no "#1". The clones use both; the absence reads as confidence.

The return
- Memory is the strongest reason to return to a tool with no account: my classes, my lists, my decisions, my flips. Each idea marked "remembered" above also serves retention.
- Every output should be a doorway: verdict card, proof page, certificate, embedded wheel, Secret Santa link. The viewer of each sees the result first and "make your own" second. Wordle grew on a result people could show without spoiling (https://webflow.com/blog/wordle-design, https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/); our equivalent is a verdict or a certificate that says something on its own.
- A home-screen prompt for people who came three times (teachers), never on a first visit.

Seasons (publish eight to ten weeks ahead: our Secret Santa pages sat at positions 19–30 in the peak month, behind https://drawnames.com/online-secret-santa and https://www.elfster.com/blog/draw-names-for-gift-exchange)
- August–September: return to school — name picker, teams, order, the kind mode. The largest for B.
- November–December: giveaways (D), Secret Santa, the advent wheel. January: resolutions wheel; in France, who gets the "fève". February: date-night wheel. June: end-of-year class games. Football summers: sweepstake draws.

Realistic for one person
- One signature feature a month, announced where its users read: a French teacher blog for the kind mode (outilstice.com covered three rivals), a maths-teacher list for the coin lab, creator communities for the proof link. Twelve features that earn links beat fifty templates.
- TikTok, as the owner plans: "the wheel answers a follower", with our name on the wheel in the clip and the proof code on screen.
- Three numbers a month: clicks per page family, shares made, visitors seen again (a first-visit date on the device, nothing sent).
- Say it plainly near the ad: "Ads keep this tool free."

---

## G. Ten ideas, ranked (what · why it wins · effort)

1. **The public draw** — share the link first; the draw fires at a set time from a public randomness round; a QR certificate points to the record.
   Why: answers the one doubt the whole category leaves open, including "they redrew until a friend won"; it is the meaning of REAL.
   Effort: M, on the /v/<id> pages that exist [record].
2. **The gut-check verdict** — after yes/no or a flip: "Relieved or disappointed?", best of 3, a verdict card to send.
   Why: three published studies point the same way (a random answer helps people act on what they already lean toward); no rival builds it in ◊; each card is a visit.
   Effort: S for the gut-check, M with the card [static].
3. **Classes that remember** — named lists on the device, everyone once before anyone twice, absent today, a log.
   Why: the teacher's reason to make us the bookmark, without the account the brand leader asks for ◊.
   Effort: M [static].
4. **Flip with a friend** — one link, two people, a coin (or a wheel) neither can tilt or redo.
   Why: a real need (who pays, who starts, at a distance) that Google's coin cannot serve; a story worth a press line.
   Effort: M–L [static with a public randomness round].
5. **The result that travels** — image card plus a five-second replay, proof code on both.
   Why: draws are announced in chats and stories; today people film their screen. We become the format.
   Effort: M [static].
6. **One list, five draws** — winner, winners and backups, teams, order, pairs, from the same list.
   Why: serves "tirage au sort" as French people mean it, and keeps a visitor inside the site for the next task.
   Effort: M [static].
7. **The coin lab for maths class** — 1 to 1 000 flips, frequency settling toward one half, the range a fair coin allows, export.
   Why: French results are full of worksheets asking for exactly this; teachers link to what they use every year.
   Effort: M [static].
8. **Four skins, one answer** — yes/no as wheel, coin, dice or button on one URL.
   Why: our own queries ask for each; one strong page beats four thin ones.
   Effort: M [static].
9. **Embeds and overlays that carry our name** — the credit link is in the snippet already; add a mark inside the wheel, how-tos per platform, a transparent view for streams.
   Why: the cheapest links and the only free billboard; most of the code exists.
   Effort: S [static].
10. **"Did I really win?"** — a page for the winner, with the record and three anti-scam lines.
    Why: the scam fear is documented by a regulator; nobody speaks to the winner.
    Effort: S [record].
