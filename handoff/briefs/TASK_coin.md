# Task "coin" — coin flip / pile ou face: 478 impressions, 0 click

Worktree and branch: given in the message that started you. Read GUIDE.md and CHARTER.md (this folder),
then MARKET.md section C in full and its section 0 (claims audit; note finding 4: Google shows its own
coin on the results page, so the head term is partly zero-click: win the long tail and the reasons to
click anyway).

## Facts
/coin-flip 356 impressions, 0 click (position 25); /pile-ou-face 122 impressions, 0 click ("pile ou face"
position 12.6: the closest to page 1). Pages (island CoinFlipperIsland.tsx): /coin-flip, /pile-ou-face,
/cara-o-cruz, /cara-ou-coroa, /kopf-oder-zahl, /testa-o-croce.

## Build (French page first, then en, then es, pt, de, it)
1. Title and meta description per language from MARKET.md C3 (only what exists when you ship).
2. The first three seconds: the coin is the hero, one tap flips, the result is huge and unambiguous
   (which side is "pile", which is "face": say it — French visitors ask), flip again at once.
3. Differentiators, each finished before the next (C4):
   a. many flips at once — 10, 100, 1 000 — with the count of each side and the "fairness band": the
      range a fair coin allows for that number of flips, so anyone sees the coin is not rigged;
   b. the coin lab for maths class: the running frequency settling toward one half as flips add up
      (a small line chart drawn in canvas/SVG), export of the series (CSV), wording a teacher can use;
   c. only if a–b are complete: "flip with a friend" needs a server round and is OUT of scope today —
      instead make the result shareable as an image card (question, result, date, site name).
4. Panel on the charter's anatomy; labels on icons; 44 px targets; one primary button.
5. Text under the tool: the questions of C5 in order (4–6, accordion), short sections; the French page
   answers "quel côté est pile ?" and "pile ou face est-il vraiment 50/50 ?" with care (no invented
   figures; if you cite a study, it must be one MARKET.md lists, with its caveat).

## Do not
Same limits as the other tasks: first-screen layout classes belong to the "layout" agent; no change to
HeaderIsland / nav.ts; no new URL.

## Checks
GUIDE.md checks; 10 000 simulated flips inside the band; a Playwright run (flip, 100 flips, chart, CSV);
screenshots looked at in the six languages at 1440x900, 1366x768, 390x844, light and dark.
