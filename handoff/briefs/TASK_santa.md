# Task "santa" — Secret Santa: a page that answers a need, in a real Christmas art direction

Worktree /home/claude/wt/santa-v21 (branch agent/santa-v21). Read /home/claude/work/ui/GUIDE.md and
/home/claude/work/ui/CHARTER.md first. December priority of the owner: Secret Santa and everything
Christmas. Christmas is in two weeks: what you ship must work.

Files: src/components/SecretSantaIsland.tsx, SecretSantaPage.astro, src/data/secretSantaPages.ts (14
languages), src/i18n/secretSanta.ts, src/components/santa/*, src/lib/santa*.ts,
src/styles/santa-extra.css and the `.santa-*` rules in system.css. Pages: /secret-santa-generator (en),
/secret-santa-tirage-au-sort (fr), /amigo-invisible, /amigo-secreto, /wichteln-auslosen,
/babbo-natale-segreto, /lootjes-trekken, /losowanie-mikolajkowe, /yilbasi-cekilisi, /tainyi-santa,
/taiemnyi-santa, /tajny-santa, /hemlig-tomte, /mos-craciun-secret.
Harness helpers from the previous round: /home/claude/work/santa/*.py (Playwright scenarios).

## What the owner said (translated)
1. "It must really answer a problem: find what people search most at Christmas — gift ideas, secret
   santa, cheap Christmas gifts… — and change the Secret Santa accordingly. It must meet a need: that is
   a law of the market."
2. "Here is a background and an art direction to take inspiration from [reference.png]. It is a bit more
   beautiful than your old thing."  →  /home/claude/work/santa2/reference.png (look at it once).
   It shows: a deep-navy winter night with a green/violet aurora, a snowy village (lit cabin, pines with
   warm lights, lanterns, gifts), a gold serif title in small capitals with a snowflake divider, an
   italic cream subtitle, a glass card with gold hairlines listing the participants, a wide gold pill
   button "LANCER LA ROUE" with a play mark, and an ornate wheel: gold rim with bulbs, slices in red,
   pine green, cream and gold with fine gold ornaments, a jewelled hub with a snowflake, a red bow and
   holly on top, standing on a small pedestal.
3. "Why does the wheel not turn on the Secret Santa?"
4. "'Envoyer le lien'? Write 'Partager' — people will not understand."

## Build (in this order; fr + en complete first, then the 12 other languages)
A. The need. With WebSearch (fr, en, then a quick look at es, de, pt), find what people look for around
   Secret Santa and Christmas gifts (queries, question forms, budgets people use in each country, what
   drawnames / elfster / the top French tools offer and what they lack). Write what you found, with
   sources, in /home/claude/work/santa2/NEED.md (≤ 80 lines). Then make the page answer it. Expected
   (adjust to your findings):
   - a gift-idea helper tied to the budget: "Une idée de cadeau à 10 € ?" — a small wheel (we are a wheel
     site) that draws an idea for a budget (tiers that fit the country and its currency) and a kind of
     person (colleague, friend, family…). Generic ideas, no brands, nothing that goes stale, 12+ ideas
     per tier. Shown on the organiser page AND on each participant's private reveal page, where the
     budget of the event is known. Content structure per language; a language without content yet simply
     does not show the helper (write fr + en fully; the lead will have the other languages written).
   - budget quick picks in the event details; prompts in the wishes box (three ideas, sizes, "pas de…").
   - title / meta description / h1 / FAQ of fr and en aimed at the queries you found (today the pages
     sit at positions 19–30 with almost no impressions: you are free to rewrite them; keep the URLs).
     A section of real content: gift ideas by budget, how to run a Secret Santa remotely, etc. Rule 16.
B. The wheel turns. Idle: a slow turn like the home wheel. On "Lancer le tirage": a real spin (2.5–4 s,
   ticks and sound following the site's sound setting), then the result state (links ready). On the
   participant's page: the reveal is a moment — the wheel spins and stops on the name they give to (if
   the private link carries only the pair, fill the other slices with ornaments, not names; never leak
   other pairs). prefers-reduced-motion: no spin, direct reveal.
C. "Partager" everywhere a button sends/shares a link (and its natural equivalent in the 14 languages;
   "Copier le lien" stays "Copier"). Same word for the same action across the page (rule 8).
D. The art direction, inspired by the reference, drawn by us (SVG / CSS / canvas — no bitmap of the
   reference, no stock image, no AI image): night sky with aurora, stars, far mountains, pines with snow
   and warm lights, a cabin with lit windows, snowy ground, a few gifts/lanterns near the wheel; falling
   snow (keep it cheap; pause when hidden or reduced motion). The wheel in gold/red/pine/cream with
   bulbs that twinkle and a bow; the title in gold serif with the divider; the panel as a glass card
   with gold hairlines; ONE gold primary button. Use an OFL serif from
   /usr/share/fonts/truetype/google-fonts (subset; see GUIDE) or the fonts already in public/fonts.
   Budget: art ≤ 60 KB transferred in total, no layout shift, text never baked into art, contrast rule
   10 holds on the glass card. The scene is always night (light/dark theme alike). On a phone: a simpler
   scene, the wheel first, the primary button visible on the first screen.
   Centring rule 14 applies to your page too: wheel centre = page centre horizontally and the middle of
   the area under the header vertically (± 1 px) at 1024–2560 px wide; equal side columns; nothing cropped.
E. Keep everything that works: private links without e-mail, exclusions, wishes, event details, update
   after a change, copy for another device, last year's pairs, the gift tag, 14 languages. Clear the flow
   for a first-time organiser (1 names → 2 draw → 3 share): show where they are.

## Checks
GUIDE.md checks, plus: the old scenario scripts still pass (adapt them); a full draw in fr and en in the
harness (enter 5 names, draw, open one private link, see the reveal, spin the idea wheel); screenshots
looked at: organiser first screen, after the draw, reveal page — fr, en, de, ru at 1440x900, 1366x768,
390x844; weight of the art; reduced-motion pass. Report the list of strings the other 12 languages still
need (file + keys), so translators can be briefed.
