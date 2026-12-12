# Task "giveaway" — the giveaway pickers (X/Twitter, Instagram, Facebook, TikTok, YouTube…)

Worktree and branch: given in the message that started you. Read GUIDE.md and CHARTER.md (this folder),
then MARKET.md section D in full and its section 0 (claims audit: the proof page /v/<id> exists and is
live since 10 Dec — merged PR #35 — but is OFF by default on the pro draw; check in the code what each
picker page really offers before promising it).

## Facts
/twitter-giveaway-picker 568 impressions, 5 clicks (position ~27; "twitter picker", "twitter giveaway
picker", "retweet picker", "x giveaway picker"); Instagram 152, Facebook 99, YouTube 63, TikTok 32,
Discord 34 impressions. Together they are the site's second door after the percentage wheel.
Honesty rule of the site: we never pretend to read a platform's comments automatically if we do not
(no API scraping here): the host pastes entries; say so plainly and make pasting painless.

## Build (en and fr first; then the other languages each page already has)
1. Titles and meta descriptions per page and language from MARKET.md D3 (only what exists).
2. The first three seconds (D1): what to paste, where, and the winner in one click; duplicates and
   empty lines handled; backups (suppléants) offered.
3. Differentiators (D4), each finished before the next:
   a. the entry funnel — after pasting, show how many lines came in, how many duplicates were merged,
      how many were excluded by the host's rules (e.g. names on the exclusion list), how many remain:
      four numbers that make the draw explainable;
   b. the proof — connect the existing verifiable draw (/v/<id> proof page: see src/lib/wheel/fair.ts,
      drawRecords.ts, the pro draw) to the picker pages as an opt-in "Publier une page de preuve", if and
      only if the existing mechanism can be reused without new server code; otherwise explain in your
      report what is missing and leave it out;
   c. "Ai-je vraiment gagné ?" / "Did I really win?" — one static page per language (en, fr) for the
      winner: how to recognise a real win, the three classic scam signs (MARKET.md cites the regulator),
      and how to check a proof code on /verification. Link it from the picker pages and the proof page.
4. Text under the tool: the questions of D5 in order (4–6, accordion); the platform rules already cited
   on the site stay linked to their official source.

## Do not
First-screen layout classes belong to the "layout" agent; no change to HeaderIsland / nav.ts; no change
to public/_headers; no new third-party script; no scraping.

## Checks
GUIDE.md checks; a Playwright run (paste 30 entries with duplicates and an excluded name → funnel
numbers right → draw → backups); screenshots looked at in en, fr, es, de at 1440x900 and 390x844.
