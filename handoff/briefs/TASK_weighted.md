# Task "weighted" — the percentage wheel, the site's first page

Worktree /home/claude/wt/weighted-v21 (branch agent/weighted-v21). Read /home/claude/work/ui/GUIDE.md and
/home/claude/work/ui/CHARTER.md first (all rules; the "Decisions" block fixes the name and the switch).

## Why this page matters
Search Console, last 28 days: 144 of the site's 231 clicks land on /tirage-au-sort-pondere, from
"roue de la chance avec pourcentage" (position 2.6, CTR 44 %), "roue pourcentage" (5.5), "roue de la
chance pourcentage" (4.4). /weighted-random-picker: 23 clicks ("weighted random picker", "wheel maker
with percentages", "weighted wheel", "percentage wheel"…). The owner: "cette page est très importante, tu
vas refaire l'UI". DO NOT change: the URLs, the <title>, the h1, hreflang/canonical, structured data
types. They rank. You may improve the meta description and the text under the tool.

Pages (one island, WeightedPickerProIsland.tsx, 6 languages): /tirage-au-sort-pondere (fr),
/weighted-random-picker (en), /ruleta-con-porcentajes (es), /roleta-com-porcentagem (pt),
/gluecksrad-mit-prozent (de), /ruota-con-percentuali (it).

## What the owner asked (his words, translated)
"Name it 'roue pourcentage' or whatever is searched most [done: see the charter]. Hide the stats on the
wheel, or rather an option to show them on the wheel if someone wants to see them; same for the
proportion, the same button — and that button will not be placed at random: its UI and its place will be
highly thought through and researched. Same for the UI of the thing beside the wheel: optimise it, it
must be pleasant and understandable by everyone."

## Build
1. Odds hidden by default. The wheel draws equal-looking slices and no "%" text; the draw still follows
   the percentages (nothing changes in the maths: test it — 10 000 simulated draws must match the odds
   whether shown or hidden).
2. ONE switch, "Afficher les chances" (fr) / "Show the odds" (en) + es, pt, de, it. A real switch
   (role="switch", immediate effect, label = what is ON — NN/g toggle guidelines). When ON, together:
   slices sized by chance, "%" on the slices, and the Wheel / Pie / Simulator views (today's tablist above
   the wheel) appear next to the switch. Remembered (localStorage) and carried by a share link.
   WHERE (decided, with the reasons to keep in a code comment): in the band directly UNDER the wheel,
   centred — render it in a `<div className="ws-under">` as the last child of `.ws-stage` (the "layout"
   agent owns that band's placement; you only fill it). Reasons: it changes what the wheel shows, so it
   sits against the wheel, not in the data panel (Norman's natural mapping, Gestalt proximity); under,
   not over, because the title is above and on a phone the zone under the wheel is the thumb's zone
   (Hoober's thumb-reach studies; Fitts); one place for "view" controls on every tool (consistency).
   On a phone it stays between the wheel and the launch button, ≥ 44 px high.
   When odds are hidden AND unequal, the same band shows a quiet caption ("Roue pondérée : chances
   masquées" / "Weighted wheel: odds hidden"…): we never pass a weighted wheel off as an even one.
   The first time a visitor edits a percentage while odds are hidden, hint once at the switch.
3. The panel beside the wheel, rebuilt on the charter's panel anatomy: title + count + Import (paste a
   list, file, CSV export go there); the rows (colour dot, name, chance, delete) with "Add a slice" as the
   last row; unit choice Percent | Weight as a small segmented control (Percent first and default); a
   clear total line (what happens when the total is not 100 %: say it, offer "Adjust to 100 %"); presets
   out of the first view ("More options"), with names a child understands instead of "Géométrique x2" /
   "Priorité inversée"; "Winners to draw"; then the sticky foot: launch button + the action tiles, the
   same six as the home page where this island can support them (Share, Video, Embed, Settings, Sound,
   Fullscreen) — look at HomepageIsland for the pattern; do not invent half-working buttons.
   Labels on every icon, 44 px targets on touch, one primary button, sentence case, short helper texts.
4. What do these visitors want? Use WebSearch (fr + en) to see what ranks for "roue de la chance avec
   pourcentage" and "weighted wheel / wheel with percentages" and what those tools offer or lack; then
   choose the example the page opens with (names with chances? prizes with odds?) and offer 2–3 one-tap
   examples (e.g. prizes, first names, yes/no/maybe). Note the sources in your report.
5. Stretch, only if 1–4 are done and tested: "limited prizes" — an optional quantity per slice (under
   More options); each win takes one from the stock; at zero the slice leaves the wheel and the chances
   of the others are recomputed. This is what a shop or a stand needs for a prize wheel and no rival
   offers it simply. All six languages. If you cannot finish it cleanly, leave it out entirely.
6. Text under the tool (each language's page): apply rule 16 (short sections, steps, 4–6 real FAQ
   questions, one about hiding the odds); keep the search words; nothing invented (no fake numbers).

## Do not
Do not touch `.stage-band` / the title block / the grid columns (the "layout" agent), nor HeaderIsland.
Keep every existing capability (share link with weights, CSV, simulator, pie, several winners).

## Checks
GUIDE.md checks, plus: a script proving the draw frequencies; screenshots looked at in the 6 languages at
1440x900, 1366x768 and 390x844, odds hidden and shown, light and dark; keyboard path (Tab to the switch,
Space toggles); a share link reopens with the same odds and the same switch state.
