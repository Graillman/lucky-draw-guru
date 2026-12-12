# Task "bands" — everything under the tool: sections that make people want to read, the right FAQ, the footer

Worktree and branch: given in the message that started you. Read GUIDE.md and CHARTER.md (this folder;
rules 11, 12, 13, 16, 17 are yours) and RESEARCH.md if it exists (reading on the web, FAQ, footers).

## What the owner said (translated)
"Same for the main page: the texts below are sometimes not symmetrical, without much shape, you do not
always feel like reading them; add dynamism or something — learn from professionals. The questions, the
terms of use, etc.: there must be the right number of them, think about that too."

## Today (home page, French, 1440 px; the other pages share the same components in src/components/bands)
The wheel above is centred, but every section title is left-aligned on two lines with half the width
empty; five text sections of 90–320 words with almost no image; 13 FAQ questions; a footer with 45 links.
Sections: 3 steps · tools grid (small round icons) · two "split" text blocks · giveaway block · FAQ.

## Build (shared components and CSS first: every language and page inherits)
1. Symmetry without centred text (rules 14 and 16; RESEARCH.md R5, T1): every section is a centred
   BLOCK with equal side margins at every width; inside it, text stays on one start-aligned axis, 50–75
   characters wide. A section whose content is a symmetric grid (the steps, the tool tiles) may centre
   its heading above the grid; a prose section keeps its heading start-aligned on the text column.
   Headings on one line when they fit (use the full block width, text-wrap: balance). Do NOT alternate
   image/text sides from one section to the next (NN/g: zigzag layouts slow scanning): pictures always
   on the same side, or above the text; swap only where a picture explains a step.
2. Shape, without stock art: the three steps as cards with a small drawn scene each (list → wheel →
   winner card), drawn in SVG with the brand's ink and wheel colours; the tools grid as tiles using each
   tool's colour and glyph from src/i18n/nav.ts / ToolIcon.tsx (the "nav" agent has just defined them:
   reuse, do not redefine); calm alternating band backgrounds; a diagram beside or above a text block
   where it explains something (e.g. with / without replacement). Dynamism = things that respond
   (hover, focus, a tiny demo the visitor can touch), not decoration that moves by itself; respect
   prefers-reduced-motion.
3. Less to read at once: each section shows its point in ≤ 3 lines; longer explanations fold behind
   "En savoir plus" (details/summary: the text stays in the page for search engines).
4. FAQ: show the 6 questions people ask most (keep the page's own order of importance), keyword first,
   native details/summary that can stay open together; "Toutes les questions" opens the rest. FAQ
   structured data, where a page already has it, must list exactly the questions present in the page
   (do not add new FAQ markup: Google no longer shows FAQ rich results). Same component everywhere.
5. Footer (GlobalFooterIsland.tsx): tools grouped like the new menu (same families), one legal row with
   exactly what a visitor looks for there: privacy, legal notice, cookies, contact, about (check which
   pages exist; do not invent pages; if terms of use do not exist, say so in your report instead of
   linking nothing). 22 languages.
6. Check the result on the pages that reuse the bands: at least home (fr, en, de, ru, ar RTL, ja), one
   SEO tool page, one giveaway picker, one blog guide.

## Do not
Do not edit the first screen (title band, tool, `.ws*`), the header, the Secret Santa page, the
percentage-wheel page texts (other agents). Do not delete text content; fold it. No new fonts.

## Checks
GUIDE.md checks (astro tags!). Because Astro cannot be built here, assemble the HTML of the home page's
sections by hand in your harness to look at your CSS at 1440, 1024, 768, 390 px in fr, de, ar, ja; the
lead will check the real build on the preview.
