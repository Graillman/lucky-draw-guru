# Task "layout" — the wheel dead centre, on both axes, everywhere

Worktree /home/claude/wt/layout-v21 (branch agent/layout-v21). Read /home/claude/work/ui/GUIDE.md and
/home/claude/work/ui/CHARTER.md first (rule 14 is yours).

## Why
The owner has asked three times: "le centre de chaque roue doit être aligné sur le centre de la page,
comme sur Wheel of Names", "pages symétriques", "rien de rogné en bas", and tonight: "la roue n'est pas
symétrique dans toutes les langues, c'est-à-dire avec le milieu des pages, corrige ça".
What I measured on the live site at 1440x900 (the wheel = `.wheel-root`, or the coin / bottle):
- horizontally the wheel is centred on almost every page (dx = 0), EXCEPT /tirage-au-sort-professionnel
  (and surely /wheel-spinner-for-presentations): wheel centre 248 px left of the page centre;
- vertically it is NOT centred, and the offset changes from page to page: with a 56 px header the middle
  of the area under the header is y = 478, but the wheel centre is at y = 500 (yes/no), 527 (truth or
  dare), 535 (home), 537 (wheel of names), 553–556 (weighted), 531–601 (Secret Santa): the title block
  above the wheel pushes it down and leaves only ~31 px under it. Titles differ in length per language,
  so the wheel does not sit at the same place in every language either.
Wheel of Names: wheel centred in the area under the header, ~70 px free above and below.

## Goal (desktop, width >= 1024 px)
On every page that has a wheel, a coin or a bottle on its first screen, in all 22 languages:
- wheel centre x = centre of the page (± 1 px);
- wheel centre y = middle of the area under the header: (header bottom + viewport bottom) / 2 (± 1 px),
  for window sizes from 1024x700 to 2560x1300;
- the band above the wheel (title) and the band under it have the same height by construction (one
  mechanism for all templates, no per-page magic numbers; a page with a two-line title gets taller bands
  on BOTH sides and a slightly smaller wheel);
- the wheel is as large as possible: target ≈ 70 px free above and below at 1440x900 (disc ≈ 690–700 px,
  it is 668 today), never cropped, flapper included;
- the title block becomes compact: h1 on one line when it fits (font size may clamp down), one short line
  of subtitle. The wheel-title control ("Ajouter un titre" on the home page) moves into the band UNDER the
  wheel, so the two bands balance. Tabs above a wheel (weighted picker) count as band content;
- the right panel keeps the height of the first-screen area; side columns stay equal;
- several wheels at once (`.ws-stage.is-multi`) may keep their current layout.
Phone and tablet (< 1024 px): keep the order title, wheel, launch button, list; wheel centred
horizontally; nothing else changes unless something is broken.

## Scope
Every island that renders `.ws-bleed`: HomepageIsland, SEOPageIsland, SimpleWheelIsland,
YesNoWheelIsland, WeightedPickerProIsland, CoinFlipperIsland, DrawToolsIsland, SpinTheBottleIsland,
TruthOrDareIsland, plus the pro draw (src/components/pro/*, ProPage.astro), EliminationPage.astro,
LocaleHome.astro, FantasyWheel.astro and the .astro pages that wrap these islands in `.stage-band`.
NOT yours: SecretSantaIsland / SecretSantaPage / santa-extra.css (another agent is redrawing that page),
HeaderIsland (another agent), and the inside of the right panel (another agent later). In
WeightedPickerProIsland change as little JSX as you can (another agent edits its panel and stage tools
now): prefer shared CSS.

## How (suggested, you may find better)
- The title lives in the .astro page (server-rendered h1), outside the island. Either lay the first
  screen out as one grid whose rows are `1fr auto 1fr` with the wheel in the middle row, or reserve the
  bands with CSS variables; a tiny inline script may measure the title block and set a variable if that
  is the only robust way (no layout shift after first paint).
- Whatever you choose, prove it: write a Playwright script that loads harness pages reproducing the real
  wrappers for each island, in 22 languages and sizes [1024x700, 1280x720, 1366x768, 1440x900, 1536x864,
  1920x1080, 2560x1300], and prints every case where |dx| > 1 or |dy| > 1 or where the wheel (flapper
  included) is cut by the viewport. Start from /home/claude/work/ui/center.mjs and disc.mjs.
  Keep the script: /home/claude/work/ui/measure_layout.mjs. Expected output at the end: 0 case.
- Also give me a short JavaScript snippet (/home/claude/work/ui/measure_live.js) that I can paste in a
  browser console on a real page to print dx and dy of that page.

## Checks
GUIDE.md checks, plus: your measuring script at 0; screenshots looked at for home (fr, de, ru, ar, ja),
yes/no, weighted, truth or dare, coin, bottle, teams, pro draw, at 1440x900, 1366x768 and 390x844.
Report: per template, wheel size and free space above/below at 1440x900 and 1366x768, before → after.

## Contract with the other agents (class names — do not rename)
- `.ws-under`: a block an island renders as the LAST child of `.ws-stage`, right after the wheel: the
  band under the wheel, for the wheel's view controls (home: the wheel-title control; weighted picker: the
  "Show the odds" switch and its Wheel / Pie / Simulator views, which that agent is moving there from
  above the wheel — so do not design around tabs above the weighted wheel). You own its placement and
  size (centred row, part of the bottom band); the other agents only fill it.
- `.ws-over`: same idea above the wheel, inside the stage, for the rare island that needs it.
- The title block of the page stays in the .astro file (`.stage-band` > h1 + subtitle); you own its
  compact style and where it sits.
