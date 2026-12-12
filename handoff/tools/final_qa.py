#!/usr/bin/env python3
"""Final QA over the Astro pages of lucky-draw-guru (read-only).

Checks:
  - escaped narrow spaces inside quoted attributes (they stay literal)
  - internal hrefs that are not routes (routes.txt + new pages)
  - imports of components that no longer exist
  - pages with more than one <h1> / none
  - footer hydrated with client:load
  - FAQPage JSON-LD present but no visible <details>/<BandFaq>
Prints one line per problem, "OK" when none.
"""
import os
import re
import sys

ROOT = "/home/claude/lucky-draw-guru"
PAGES = os.path.join(ROOT, "src/pages")
routes = set()
for line in open("/home/claude/tools/routes.txt"):
    r = line.split(" ->")[0].strip()
    if r:
        routes.add(r.rstrip("/") or "/")
# pages created after routes.txt was made
for dirpath, _, files in os.walk(PAGES):
    for f in files:
        if f.endswith(".astro") and not f.startswith("["):
            rel = os.path.relpath(os.path.join(dirpath, f), PAGES)[:-6]
            rel = "/" + rel.replace("index", "").rstrip("/")
            routes.add(rel or "/")

problems = []
files = []
for dirpath, _, fs in os.walk(PAGES):
    for f in fs:
        if f.endswith(".astro"):
            files.append(os.path.join(dirpath, f))

comp_dir = os.path.join(ROOT, "src")
for path in sorted(files):
    s = open(path, encoding="utf-8").read()
    rel = os.path.relpath(path, ROOT)
    # 1. escapes inside quoted attributes
    for m in re.finditer(r'\s[a-zA-Z-]+="[^"]*\\u(202f|00a0)[^"]*"', s):
        problems.append(f"{rel}: escape inside a quoted attribute: {m.group(0)[:60]}")
    # 2. internal links
    for m in re.finditer(r'href=(?:"|\{["`])(/[^"`#?\s]*)', s):
        href = m.group(1).rstrip("/") or "/"
        if href.startswith("/fonts") or href.startswith("/_") or "." in href.split("/")[-1]:
            continue
        if href not in routes:
            problems.append(f"{rel}: link to unknown route {href}")
    # 3. imports of missing components
    for m in re.finditer(r"from '@/([^']+)'", s):
        target = m.group(1)
        base = os.path.join(comp_dir, target)
        if not any(os.path.exists(base + ext) for ext in ("", ".tsx", ".ts", ".astro", "/index.ts")):
            problems.append(f"{rel}: import of missing module @/{target}")
    # 4. h1 count (markup and h1= props)
    h1 = len(re.findall(r"<h1[\s>]", s)) + len(re.findall(r"\bh1=", s))
    if "Layout" in s and h1 == 0 and "ProPage" not in s and "FantasyPage" not in s and "Astro.redirect" not in s:
        problems.append(f"{rel}: no <h1>")
    if h1 > 1:
        problems.append(f"{rel}: {h1} <h1>")
    # 5. footer hydration
    if "GlobalFooterIsland client:load" in s:
        problems.append(f"{rel}: footer hydrated with client:load")
    # 6. FAQPage without a visible FAQ
    if '"FAQPage"' in s or "SchemaFAQ" in s:
        if "<details" not in s and "BandFaq" not in s and "faq=" not in s and "FaqAccordion" not in s:
            problems.append(f"{rel}: FAQPage JSON-LD without a visible FAQ")

print("\n".join(problems) if problems else "OK")
sys.exit(1 if problems else 0)
