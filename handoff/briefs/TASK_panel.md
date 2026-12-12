# Task "panel" — the home tool: a simpler panel on the right, a useful column on the left

Worktree and branch: given in the message that started you. Read /home/claude/work/ui/GUIDE.md and
/home/claude/work/ui/CHARTER.md first (rules 1, 3, 4, 5, 6, 7, 8, 9 and the panel anatomy are yours),
and /home/claude/work/ui/RESEARCH.md if it exists (sources behind the rules).

## What the owner asked (translated)
"To the right of the wheel — the display, how you choose your list, the options — I want the UI truly
optimised and thought through, from what the masters of UI teach: colours, words, fonts, options; too
many buttons or not enough? It must be pleasant and understandable by everyone." Earlier standing rules:
the six actions around the wheel (Share, Video, Embed, Settings, Sound, Fullscreen) stay visible, tidy,
symmetrical, with relief and colour; the wheel stays centred (another agent has just rebuilt the
first-screen layout: do not change the grid columns, the title band or `.ws-under`).

## Diagnosis of today's home panel (HomepageIsland.tsx, 22 languages)
About twenty controls of equal weight: tabs "Entrées | Résultats | + Roue" (an action dressed as a tab),
six unlabeled icons (shuffle, sort, sort, import, count, bin), the list, Animation (Roue | Roulette),
Chances (Égales | Pondérées), "Mode élimination" (jargon), a privacy note, the launch button with a
cryptic "x1", six tiles. Rare options sit above the launch button; results hide behind a tab; the left
column of the page is empty.
What people do, by frequency: replace the example names (everyone) → spin (everyone) → remove the winner
and spin again (often) → shuffle / sort (sometimes) → look, sound, share, video, embed (some) → import a
file, weighted chances, several wheels, roulette animation, ten draws at once (rare).

## Build
1. RIGHT PANEL, top to bottom (charter anatomy):
   - header: "Entrées" + live count · Import (text button with icon; opens today's import choices);
   - the list (more height than today: it is the main thing), with its label ABOVE the field ("Noms —
     un par ligne"), no placeholder used as a label; pasting accepts new lines, commas, semicolons and
     tabs (Postel);
   - list tools as small LABELLED buttons: Mélanger · Trier · Vider (Vider empties at once and offers
     "Annuler" for a few seconds instead of asking to confirm — NN/g: undo beats confirm);
   - ONE frequent option visible: the switch "Retirer le gagnant après chaque tirage" (today's "Mode
     élimination", in the user's words; keep its behaviour);
   - "Plus d'options" (disclosure, closed by default, state remembered): Animation (Roue | Roulette),
     Chances (Égales | Pondérées), Nombre de tirages (the "x1" menu, with a real label), Ajouter une roue
     (today's "+ Roue" tab). If one of them is active (roulette on, weighted on, several wheels, x10…),
     the disclosure shows a small dot/summary so nothing is silently hidden;
   - ONE trust line with the lock glyph (rule 17): the draw is made in the visitor's browser by the
     cryptographic generator and the list stays on the device — one short sentence, linking to the
     method page (/how-the-wheel-works or the language's equivalent in nav.ts if it exists);
   - sticky foot: the launch button, full width, the only filled button; then the six tiles (unchanged
     set, same order; icon in a coloured square + label; ≥ 44 px high on touch).
   No tabs left in the panel.
   - Around the spin (rule 15): a visible "Passer" (skip) while the wheel turns; the result card shows
     the winner large, "Relancer" first, "Retirer le gagnant et relancer" second, then share; the wheel
     stays visible behind; outside tap or Esc closes. Check what exists and complete it.
2. LEFT COLUMN (desktop ≥ 1024 px; today empty): a contextual board, same card style as the panel.
   - Before the first draw: "Comment ça marche" in three numbered steps (1 écris ou colle tes noms, 2 lance
     la roue, 3 le gagnant s'affiche ici), then "Exemples" — three or four one-tap lists that load into
     the wheel (first names of the language, Oui / Non, numbers 1–10, a small prize list) — Postel: be
     liberal in what you accept; an empty state is an invitation to act.
   - From the first draw on: "Résultats" — numbered list, newest first, name + time; Copier · CSV · Effacer
     (the existing results actions and the expected-share bars for x10…x10 000 move here);
     after several draws a one-line summary (draws, names still on the wheel when removal is on).
   - It must never push or resize the wheel; long history scrolls inside the board.
   - Phones/tablets (< 1024 px): the board comes after the list panel (steps collapsed to one line once
     a draw exists).
3. Words in the 22 languages (src/i18n/*, src/lib/i18n.ts): native, short, sentence case; reuse existing
   keys where the meaning is the same; no key left in English.
4. Build the pieces so the other tool pages can reuse them next (SEOPageIsland and the smaller islands
   will follow in a second pass by another agent): shared components (e.g. `ToolPanel`, `PanelFoot`,
   `SideBoard`) in src/components/workspace/, shared CSS in a new file src/styles/workspace.css.
   Write a 30-line note /home/claude/work/ui/PANEL_API.md explaining how to adopt them.

## Checks
GUIDE.md checks, plus: every former capability still reachable (list them in the report with where each
one went); keyboard path through the panel; screenshots looked at — fr, en, de, ru, ar, ja, hi — at
1440x900, 1366x768, 1024x768 and 390x844, before and after a draw, with "Plus d'options" open; the
centring script /home/claude/work/ui/measure_layout.mjs still at 0 if it exists.
