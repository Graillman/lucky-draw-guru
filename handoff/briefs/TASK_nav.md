# Task "nav" — the top bar and the "More tools" menu

Worktree /home/claude/wt/nav-v21 (branch agent/nav-v21). Read /home/claude/work/ui/GUIDE.md and
/home/claude/work/ui/CHARTER.md first (rules 1, 2, 3, 7, 8, 9, 13 and the "Decisions" block are yours).

## What the owner asked (10 Dec, in his words, translated)
"You see how you show Secret Santa in the bar, with the green behind it and the Christmas hat? In More
tools I want the same thing, so each tool is easier to tell apart. I also want the percentage wheel shown
directly in the bar like Secret Santa — that page is very important — then two others chosen from my
Google Search scores, and then More tools for those who want more."

## Today
src/components/HeaderIsland.tsx: logo · home link · `.nav-santa` green pill with a Santa-hat glyph (Nov 1
– Dec 25, languages that have the page) · "More tools" dropdown = one long plain list (icon + label +
subtitle) · Import menu · fullscreen button · language · theme · share. Data: src/i18n/nav.ts
(buildToolLinks, EXTRA_TOOLS, LOCAL_PATHS, santaLink), icons: src/components/ToolIcon.tsx.

## Build
1. One colour + one glyph per tool, defined ONCE (extend nav.ts / ToolIcon.tsx) and reused by the bar,
   the menu and (later) the pages. Colour encodes the family, the glyph the tool:
   Draw (wheel, wheel of names, percentages, elimination, pro wheel, numbers) = blues/indigo;
   Decide (yes/no, coin, decision) = greens/yellow; Groups (teams, order, classroom) = sky/teal;
   Games (truth or dare, bottle, party, fantasy) = reds/orange/purple; Giveaways (giveaway picker, rules
   template) = pink #e1306c family; Christmas (Secret Santa) = pine green + red.
   Start from the wheel palette of the brand (see the wheel colours in SpinningWheel.tsx / system.css) so
   the bar belongs to the same world. White glyph on the colour ≥ 3:1; the 18–24 colours must be told
   apart side by side (check in the screenshot, light and dark theme).
2. The bar (desktop ≥ 1024): logo · home link · featured pills · "More tools" · [right] language · theme.
   - Featured pills, same component as today's Santa pill (glyph + label, ≥ 36 px high, 44 px on touch):
     Secret Santa (seasonal rule unchanged; solid pine green, the hat) then up to THREE tools:
     candidates in this order — percentages wheel, yes/no wheel, giveaway picker, wheel of names, truth or
     dare, teams, numbers, coin, decision, order — keep the first three that have a page written in the
     visitor's language (LOCAL_PATHS, or English itself). These three are soft pills: tint of the tool's
     colour (~12 %), coloured glyph, ink label; hover and current page = stronger tint. Only Santa is solid.
   - Short bar labels where the menu label is long (≤ 18 characters, natural, the words people search):
     fr "Roue pourcentage", en "Percentage wheel"; write the others yourself, keep the long label in the menu.
   - When the bar gets narrow (1024–1279 px, long languages), the last pills move into the menu
     (priority+ pattern) — never icon-only pills, never two lines, never overflow. Measure it in 22
     languages at 1024, 1100, 1180, 1280, 1366, 1440, 1920.
   - Remove from the bar what duplicates the tool's own buttons (rule 8: one action, one place): the Import
     menu (the list panel has Import) and the fullscreen button (the tool has a Fullscreen tile) — first
     verify in the code that every page where they showed still offers them in the tool; where it does
     not, say so in your report instead of removing. Keep language and theme. The page-share icon: keep it
     only on pages without a tool, or remove it if you can show it duplicates "Partager".
   - The bar's centre group must be centred on the page (today it is 8 px off).
3. "More tools": a panel, not a list. A grid of tiles (2–3 columns on desktop, ≤ 720 px wide, never taller
   than the viewport: scroll inside), each tile = the tool's glyph in a rounded square of its colour +
   label + one-line subtitle (every tool gets a subtitle; write the missing ones in all languages),
   grouped under small headings by family (Draw, Decide, Groups, Games, Giveaways; Secret Santa first, on
   its own highlighted tile in season). A language with ≤ 8 tools gets a flat grid without headings.
   Current page marked. Keyboard: Esc closes, arrows/Tab move, focus returns to the button. aria-expanded.
4. Phones (< 768): logo · Santa pill in season (label may shorten) · a button that SAYS "Tools" in the
   language (label + chevron, not a bare hamburger) opening the same grid as a full-width sheet with
   large tiles (2 columns, ≥ 56 px high) · language. Check 360, 390, 430 px in 22 languages.
5. The footer's Tools column (GlobalFooterIsland.tsx) reads the same data: make sure it still works; if
   it is cheap, give its links the same glyph chips.

## Checks
GUIDE.md checks, plus a Playwright sweep of the header harness: 22 languages × the widths above: no
overflow, no wrap, pills present as specified, menu fits the viewport. Screenshots to look at: bar + open
menu in fr, en, de, ru, ar (RTL), ja, hi at 1440 and 1100; phone sheet in fr, de, ar at 390; dark theme
once. Report the featured tools you got per language (a 22-line table) and the colour list.
