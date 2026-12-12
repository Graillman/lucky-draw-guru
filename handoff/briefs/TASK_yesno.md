# Task "yesno" — the yes/no wheel: the page with the most impressions, almost no clicks

Worktree and branch: given in the message that started you. Read GUIDE.md and CHARTER.md (this folder),
then MARKET.md section A in full (who searches, what page 1 offers, titles, ranked ideas, questions,
the sister decision wheel) and its section 0 (claims audit: promise only what the code does).

## Facts
Search Console, 28 days: /yes-no-wheel 1 021 impressions, 18 clicks; "yes or no wheel" position 31.8,
"yes or no" 19.6, "spin the wheel yes or no" 43, "yes no wheel" 48, plus "yes or no flip / generator /
spinner / dice". The owner: "same for the yes or no wheel: improve all of it to the maximum, make people
want to click, optimise the description, the SEO, the competitive analysis… be a pro, understand what
people want, answer a need, find how to make the difference".
Pages (island YesNoWheelIsland.tsx): /yes-no-wheel (en), /roue-oui-ou-non (fr), /ruleta-si-o-no (es),
/roleta-sim-ou-nao (pt), /ja-oder-nein (de), /ruota-si-o-no (it). Other languages may have none: do not
create new URLs.

## Build (six languages, in this order)
1. The click: title and meta description per language from MARKET.md A3 — take the options that promise
   only what exists when you ship (no "(F)" string unless you built the feature). Keep URL, h1 intent,
   hreflang, structured data valid (FAQ schema must match the visible questions).
2. The first three seconds (A1): the question box and the wheel are obvious, one tap spins, the answer is
   large, readable from a phone at arm's length, and can be spun again at once.
3. The differentiators, in this order, each finished before the next (A4):
   a. the gut check — after the answer, two quiet buttons "Soulagé(e)" / "Déçu(e)" (relieved /
      disappointed) and one honest line telling what that reaction means (research in MARKET.md: a random
      answer helps people notice what they already lean toward; never claim the wheel "knows");
   b. best of 3 — an option that plays three spins and announces the verdict;
   c. the verdict card — an image (canvas → PNG) with the question, the answer, the date and the site
      name, to save or share (Web Share API when available). No personal data leaves the device.
   d. only if a–c are complete and tested: the same answer as coin / dice / button ("four skins"), for
      the queries "yes or no flip / dice / generator".
4. The panel beside the wheel follows the charter's panel anatomy (question, options Maybe / best of 3,
   launch button, tally with reset-and-undo, action tiles); labels on icons; 44 px targets on touch.
5. The text under the tool: the questions of A5 in order (4–6, accordion), short sections (rule 16), a
   link to the decision wheel for more than two options; nothing invented, no fake statistics.
6. If time remains: the same care for the decision wheel pages (A6): titles/descriptions only.

## Do not
Do not touch `.stage-band`, the grid columns, the title band or `.ws-under` placement (the "layout" agent
owns the first screen; put view options of the wheel inside `.ws-under` if you need one). Do not touch
HeaderIsland or nav.ts.

## Checks
GUIDE.md checks; a Playwright run of a full round in fr and en (question → spin → gut check → best of 3
→ card image created); 10 000 simulated spins: yes/no within the range a fair coin allows (and with
Maybe on); screenshots looked at in the six languages at 1440x900, 1366x768, 390x844, light and dark.
