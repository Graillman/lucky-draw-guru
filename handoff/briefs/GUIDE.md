# How to work on realwheelpicker.com in this workspace (read first)

Site: realwheelpicker.com — free wheel / random-draw tools, 22 languages, Astro 5 + React 18 islands +
Tailwind 3, hosted on Cloudflare Pages. Owner: Noé (French). Repo checkout: /home/claude/lucky-draw-guru
(branch site/v21 = lead's integration branch; never commit there yourself).

## Your sandbox
- Work ONLY in your own git worktree /home/claude/wt/<name> on branch agent/<name> (the lead created it).
- Commit there when your work is checked (one or a few commits, clear English messages, what + why).
  End every commit message with exactly these two lines:
  Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01VJqHq4P4jzGQfnD9Hcia4K
- NEVER push, never touch other worktrees, never edit /tmp/harness (shared, read-only for you).
- No network from the shell (no npm/pip installs, no curl). Use what is installed. Web research = the
  WebSearch tool only (WebFetch needs the owner's approval each time: do not use it).
- Never change public/_headers (CSP), never add secrets, never add third-party scripts or trackers.
- Never copy a competitor's text or artwork. No emoji in the UI. No real brands/characters in art.
- Fonts: only files already in public/fonts, or OFL fonts found under /usr/share/fonts/truetype/google-fonts
  (subset them with `pyftsubset` to .woff2/.woff, unicode-range per script, and add the OFL text file).
- Do not start `sleep`-polling loops or leave servers running when you finish (kill what you started).

## The code in two minutes
- Pages: src/pages/*.astro (one file per URL; localized pages have their own file/slug).
- Shell: src/layouts/Layout.astro (head, consent, small inline scripts), src/components/HeaderIsland.tsx
  (top bar), GlobalFooterIsland.tsx, src/i18n/nav.ts (tools + their address per language),
  src/lib/i18n.ts (en/fr/es/de/pt/it UI strings), src/i18n/ui/<lang>.ts (16 other languages),
  src/i18n/langs.ts (the 22 languages, home page of each).
- Tools (React islands): HomepageIsland.tsx (home, 22 langs), SEOPageIsland.tsx (most tool pages),
  SimpleWheelIsland, YesNoWheelIsland, WeightedPickerProIsland, CoinFlipperIsland, DrawToolsIsland,
  SpinTheBottleIsland, TruthOrDareIsland, SecretSantaIsland, SpinningWheel.tsx (the canvas wheel),
  ParticipantInput.tsx (the list box), CustomizePanel.tsx (settings).
- Sections under the tool: src/components/bands/*.astro.
- CSS: src/styles/system.css (the design system, ~6400 lines: read the part you change, do not dump it),
  tod.css, santa-extra.css, src/index.css (tokens). Workspace layout classes: .ws-bleed > .ws
  (grid: left column | .ws-stage | .ws-panel), .stage-band (title + tool on the first screen).
- New CSS for a new feature goes in a NEW file under src/styles/ imported by the component that needs it
  (like tod.css), to keep merges clean; touch existing system.css rules only where your task requires.

## Checks you must run before reporting (all offline)
1. /home/claude/tools/typecheck.sh /home/claude/wt/<name>        (no output = OK; ~1–2 min)
2. python3 /home/claude/tools/check_astro_tags.py <each .astro you changed>
3. python3 /home/claude/tools/final_qa.py /home/claude/wt/<name>  (only embed/verification may lack an h1)
4. Screenshots you have LOOKED at (Read the PNG): desktop 1440x900 and 1366x768, phone 390x844, in at
   least fr, en, de, ru, ar (RTL) and ja — more when text length matters. A report cannot judge a layout.

## Rendering without Astro (there is no Astro build here)
- Islands render in a small harness. Make your own folder /tmp/h-<name>/ and:
  node /home/claude/tools/build_tw.mjs /home/claude/wt/<name> /tmp/h-<name>/tw.css
  ln -s /home/claude/wt/<name>/src/styles/system.css /tmp/h-<name>/system.css   (same for other css files)
  write an entry like /tmp/harness/e_home2.tsx (imports the island from "@/components/…", reads ?lang=,
  sets document.documentElement.lang, and `dir="rtl"` for ar) and bundle it:
  node /home/claude/tools/build_island.mjs /home/claude/wt/<name> /tmp/h-<name>/entry.tsx /tmp/h-<name>/out.js
  page: copy /tmp/harness/p_home2.html (links tw.css + system.css, <div id="root">, module script).
  When the Astro page wraps the island (e.g. <div class="stage-band"><h1 class="home-h1">…</h1>…), copy that
  wrapper markup and its texts into your harness page so the layout is the real one.
  serve: (cd /tmp/h-<name> && python3 -m http.server <a free port between 8800 and 8999>) in the background.
- Playwright: import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
  chromium.launch({ executablePath: '/usr/bin/google-chrome' }). Examples: /tmp/center.mjs (measures the
  wheel centre in 22 languages and many sizes), /tmp/disc.mjs, /home/claude/work/tod/harness/run.mjs.
  (Lines about "agent-proxy … accounts.google.com" in the output are harmless: ignore them.)
- Static .astro markup (bands, pages) cannot be built here: check the tags with check_astro_tags.py, and
  hand-assemble the HTML in your harness when you need to see CSS. The lead checks the real build on the
  Cloudflare preview after pushing.

## Languages
- 22: en fr es pt de it ja ko zh ru pl tr nl id vi ar th hi uk sv cs ro. Any visible string you add must
  exist in every language of the page it appears on, written the way a native writes it (not word for
  word), in the register the page already uses. Arabic is RTL: use logical CSS (margin-inline, inset-inline,
  text-align: start). Check long words (de, ru, hi, th, vi) for overflow.
- Never change a URL. Never remove hreflang/canonical. One h1 per page.

## Your report (final message, in French, max ~350 words)
What you did (files), what you checked (numbers, screenshots looked at), what you could not do, choices
you made and why, and a last section « Ce que j'ai appris » : 1–3 lines on a better or faster way of
working that the next agent should know. Give the commit hash and branch.
