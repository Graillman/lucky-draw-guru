# The home's bench

Scenarios that drive the home's tool (`src/components/HomepageIsland.tsx`) in a
real browser, without building the site: the tool is bundled alone, a few
libraries are replaced by stand-ins (`stubs/`), and Playwright plays a visitor.
Run it before any change to the list, the draw, the results, sharing or saving.

    sh scripts/bench/run.sh

It needs esbuild, Playwright, tsx and Chrome. `TOOLS` says where the first three
live (default `/opt/npm-tools/node_modules`); Chrome is taken at
`/usr/bin/google-chrome`. Nothing here is part of the site or of its build.

| File | What it proves |
| --- | --- |
| `t1.mjs` | every line is an entry, commas, percentages, duplicates |
| `t2.mjs` | the ticket takes one line off and gives it back, results, remove after each draw |
| `t4.mjs` | elimination on the home and on the elimination pages (`?elim=1`) |
| `t5.mjs` | each line keeps its chance when the list changes |
| `t6.mjs` | Save writes a file that Import opens again as it was |
| `t7.mjs` | the results come back after a reload, and leave with Clear |
| `unit.ts`, `url.ts`, `file.mts` | the small libraries: lines taken off, the long link, the saved file |

The bench is not the site: after it passes, look at the Cloudflare preview on a
computer and on a phone, then at the real site.
