# Real Wheel Picker — UI charter v2 (11 Dec 2026)

The rules every screen follows. v2 = v1 corrected against the research digest (RESEARCH.md, same folder:
findings with sources, tagged seen / recalled / unverified). Where a rule is a house choice and not a
research finding, it says so. When a rule and a pretty idea disagree, the rule wins. When two rules
disagree, the visitor's task wins.

## Who we design for
One-shot visitors from Google, most on a phone, in 22 languages: a teacher picking a pupil, a host drawing
a giveaway winner, friends at a party, a family before Christmas, a shop running a prize wheel. They want
the result in seconds, they want to believe it is fair, and they scan instead of reading.
Brand asked by the owner: professional, not "AI-looking"; clean like Apple, a bit more colourful.
Existing language to keep: ink #17171f on a calm cool-grey page, white cards, Bitter (slab serif) for
titles and wheel labels, the system UI font for the interface, coloured action tiles, the wheel palette.

## The rules
1. ONE filled button per screen: the launch button (isolation effect; NN/g button hierarchy). Everything
   else is secondary (outline / soft tint) or text. A tap on the wheel also starts the spin.
2. The main tools are VISIBLE, not hidden in a menu (NN/g: hidden navigation was used by 27 % of people
   on desktop against 48–50 % when visible, 57 % against 86 % on phones). More than four destinations:
   show the priorities and put the rest behind an entry that is a WORD ("More tools"), never a lone icon.
3. Small groups, clearly labelled: what is visible at once must be scannable in one look; group related
   controls (Gestalt proximity, common region). (House choice: about three option rows visible, then
   "More options". Miller's 7 and Hick's law do not give a threshold: do not cite them for one.)
4. Progressive disclosure (NN/g): show what most visitors need; rare or expert options one clear click
   away; remember the choice; show a mark on the closed group when something inside is active.
5. A control sits next to the thing it changes (Norman's natural mapping; Fitts). View options live on
   the stage beside the wheel; data options live in the list panel.
6. The right control (NN/g): switch = instant on/off, its label names the ON state; segmented control =
   two to five exclusive views; checkbox wherever a Save/Apply follows. Destructive actions (Clear,
   Remove, Reset): act at once and offer "Undo" for 6–8 s; no confirm dialog; keep them low-emphasis
   and away from the launch button.
7. An icon always has a visible text label (NN/g: almost no icon is universal). A tooltip is not a
   label; × close still needs an accessible name.
8. Words (Nielsen #2; Krug): the visitor's own search words, never our jargon ("Roue avec pourcentage",
   not "tirage pondéré"; "Partager", not "Envoyer le lien"). Sentence case; capitals only for one- or
   two-word glance labels already in the brand (the launch button, a stamp). Buttons are verbs, 1–3
   words. The same action has the same word everywhere.
9. Touch targets ≥ 44×44 CSS px (Apple HIG; WCAG 2.2 AAA — AA asks 24 px), 48 px high for the launch
   button and anything on the bottom edge, ≥ 8 px apart (Android). Inputs 16 px on phones (iOS zooms
   smaller fields).
10. Contrast (WCAG 2.2): text ≥ 4.5:1; large text (≥ 24 px, or ≥ 18.7 px bold) ≥ 3:1; input boundaries,
    switch tracks, focus rings and control states ≥ 3:1. No grey text on colour. A dark or light label
    is chosen automatically per wheel slice and per coloured tile.
11. Type: two families (Bitter + system UI). Scale 12 / 14 / 16 / 20 / 28 / 40. Paragraphs 16–18 px,
    line-height 1.5 (titles 1.15–1.25), 50–75 characters per line on desktop (Baymard), 35–45 on phones.
12. Space: scale 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64. Radii: cards 18, controls 12, pills 999. Prefer
    space to borders — but an input or a switch keeps a 3:1 boundary.
13. Colour restraint: a calm page, white/ink surfaces, few accents. Each tool = colour + glyph + name,
    always together (never colour alone; check protan/deutan). The wheel is the multicolour moment; the
    chrome around it stays quiet. (60-30-10 is a decorator's rule of thumb, not evidence.)
14. Layout: the wheel is the hero, complete and uncropped on the first screen; its centre is the centre
    of the page horizontally AND the middle of the area under the header vertically, in every language
    and window size, by construction; side columns equal. (The owner's standing rule; our own measure
    of Wheel of Names at 1440 px found its wheel centred too.) The first screen also shows that the page
    continues (a "how it works ↓" cue or the next heading peeking).
15. Feedback at once: a pressed state within 100 ms; INP ≤ 200 ms at the 75th percentile. The result
    card: winner in large type, "Spin again" first, "Remove the winner and spin again" second, share;
    the wheel stays visible behind; outside tap or Esc closes. During a spin, a visible "Skip".
16. People scan (NN/g eyetracking). Under the tool: headings that state the answer, the conclusion in
    the first sentence, paragraphs ≤ 3 lines, steps as lists, about half today's visible words (fold
    the rest, do not delete it). Text on ONE start-aligned axis inside a centred column; do NOT
    alternate image/text sides (NN/g: zigzag layouts slow scanning) — swap sides only where an image
    explains a step. FAQ: the 4–6 questions people really ask, native details/summary, keyword first.
    (Google no longer shows FAQ rich results: keep existing FAQ data valid, expect no click from it.)
17. Trust is built beside the tool, legal lives in the footer: one line under or beside the wheel says
    the draw happens in the visitor's browser with the cryptographic generator and links to the method;
    the footer says who runs the site and how to reach them, legal notice, privacy, cookies.
18. Motion has a purpose (the spin, the reveal, a state change). With prefers-reduced-motion: no
    rotation, no confetti, a fade ≤ 500 ms to the result.
19. Speed is UX (Core Web Vitals at the 75th percentile, phones and desktops apart: LCP ≤ 2.5 s,
    CLS ≤ 0.1, INP ≤ 200 ms): size-reserved first screen (wheel box, ad slots, banner as an overlay), no
    heavy image above the fold, self-hosted WOFF2 subsets, art drawn in SVG/CSS/canvas.
20. Accessible: keyboard, visible focus, names for screen readers in each language, RTL mirrored.
21. Every string exists in every language of its page, written natively. No fixed-width buttons; labels
    may wrap to two lines; short English strings can double or triple in length: look at de, ru, vi,
    hi, th, ar for every new string.
22. SEO safety: URLs, canonical, hreflang, one h1, structured data stay valid. A title that ranks on
    page one is left alone (/tirage-au-sort-pondere); elsewhere: query words first, ≤ 60 characters, a
    unique description that opens with a concrete benefit; expect little from snippet edits beyond
    position 20 — the page itself must get better.
23. Ads and consent never fight the tool: no ad within 150 px of the wheel, the launch button or the
    list tools; no sticky or overlay ad on a tool screen; the consent banner is a bottom overlay with
    "Accept" and "Reject" of the same size, and never moves the page.

## Decisions already taken by the lead (do not reopen)
- Search Console, last 28 days (10 Dec): 231 clicks. /tirage-au-sort-pondere = 144 clicks (62 %), from
  "roue de la chance avec pourcentage" (pos. 2.6), "roue pourcentage", "roue de la chance pourcentage".
  Nobody searches "tirage pondéré". /yes-no-wheel = most impressions (1 021, pos. 20–48, 18 clicks).
  Giveaway pickers together ≈ 1 000 impressions. /wheel-of-names 128 impressions, pos. 22, 0 click.
- Names: the weighted tool is "Roue avec pourcentage" (fr) / "Wheel with percentages" (en) and its
  equivalents already in the nav labels. Never "tirage pondéré" in visible UI (it may stay in body text).
- Top bar, in this order: home link · Secret Santa (seasonal, when the language has it) · Wheel with
  percentages · Yes/No wheel · Giveaway picker · "More tools". A tool is featured only if it has a page in
  the visitor's language; otherwise the next one in the per-language priority list takes the slot.
- Panel anatomy (every tool): header = list title + count, Import; the list, labelled above the field;
  list tools as small labelled buttons (Shuffle · Sort · Clear, with Undo); "Options" group (label left,
  control right, about three rows visible, the rest behind "More options", remembered); sticky foot =
  the launch button (full width) + then the six action tiles (icon in a coloured square + label).
- Weighted wheel (owner's request): odds are NOT drawn on the wheel by default (equal-looking slices, no
  % text). One switch under the wheel, "Afficher les chances" / "Show the odds", turns on slices sized
  by chance and % on the slices, and reveals the Wheel / Pie / Simulator choice. Remembered. When odds
  are hidden and unequal, a caption "weighted wheel" stays in the same view as the wheel in every state
  (normal, fullscreen, embed, shared link): we never pass a weighted wheel off as an even one. The result
  card prints the winner's chance only when the switch is on.
- Secret Santa: the share button says "Partager" (and its natural equivalent in each language).
