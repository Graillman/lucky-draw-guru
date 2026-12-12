# Task "names" — wheel of names and the classroom picker: the brand query, and the teacher's bookmark

Worktree and branch: given in the message that started you. Read GUIDE.md and CHARTER.md (this folder),
then MARKET.md section B in full and its section 0 (claims audit), and PANEL_API.md if it exists.

## Facts
/wheel-of-names 128 impressions, 0 click ("wheel of names" position 22.4, "spin the wheel of names" 7.3,
misspellings around 9–35). The owner: "same for the query wheel of names, damn it". We will not outrank
wheelofnames.com on its own name soon; we can win the people who look for an alternative, a name picker
for class, and the long tail — and give teachers a reason to bookmark us.
Pages: /wheel-of-names, /roue-des-noms, /rueda-de-la-suerte, /roleta-de-nomes, /namenrad,
/ruota-dei-nomi (and the classroom pages: /classroom-picker and its localized versions, see nav.ts).

## Build
1. Titles and meta descriptions per language from MARKET.md B3 (only what exists when you ship). Never
   use a rival's brand as if it were ours; "alternative" wording only where MARKET.md recommends it.
2. The first three seconds (B1): paste a class list, spin, name shown large; remove the picked name or
   keep it; everything a teacher needs on a projector (large type, full screen, sound off by default?
   follow MARKET.md).
3. "Classes that remember" (B4, idea G3), on the device only (localStorage, no account): named lists
   (e.g. "5e B"), switch between them, "everyone once before anyone twice" rounds, "absent today" (skip a
   pupil for the session without deleting), a small log of who was picked, export/import of the lists
   as a file (so a teacher can move them to another device). Data never leaves the browser: say it.
   Put it where MARKET.md says teachers look; all languages of the pages you touch.
4. Text under the tool: the questions of B5 in order (4–6, accordion), short sections (rule 16).
5. Check which island renders these pages (SEOPageIsland with page data, or SimpleWheelIsland). If it is
   the shared SEOPageIsland, add the feature as a self-contained component it mounts for these pages
   only, so other tool pages are untouched.

## Do not
First-screen layout classes belong to the "layout" agent; no change to HeaderIsland / nav.ts; no new URL.

## Checks
GUIDE.md checks; a Playwright run (create two classes, mark one absent, run a full no-repeat round,
reload: everything restored; export then import); screenshots looked at in fr, en, es, de at 1440x900,
1366x768, 390x844.
