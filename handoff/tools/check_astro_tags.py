#!/usr/bin/env python3
"""Rough structural check of .astro files: frontmatter fences, balanced tags
in the template, balanced braces in expressions. Usage: check_astro_tags.py FILE..."""
import re, sys

VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr","path","circle","rect","line","polyline","polygon","ellipse","stop","use"}


def strip_literals(text):
    """Replace template literals (with nested ${...} and nested backticks) and
    quoted strings inside {...} expressions by empty strings, so that '>' or
    '{' inside them do not confuse the tag scan."""
    out = []
    i, n = 0, len(text)
    brace = 0
    while i < n:
        ch = text[i]
        if ch == "`":
            # skip a template literal, honouring ${ ... } with nesting
            j = i + 1
            depth = 0
            stack = []
            while j < n:
                c = text[j]
                if c == "\\":
                    j += 2
                    continue
                if depth == 0 and c == "`":
                    break
                if c == "$" and j + 1 < n and text[j + 1] == "{":
                    depth += 1
                    j += 2
                    continue
                if depth > 0:
                    if c == "{":
                        depth += 1
                    elif c == "}":
                        depth -= 1
                    elif c == "`":
                        # nested template literal: skip it
                        k = j + 1
                        while k < n and text[k] != "`":
                            k += 2 if text[k] == "\\" else 1
                        j = k
                j += 1
            out.append('""')
            i = j + 1
            continue
        if brace > 0 and ch in "\"'":
            q = ch
            j = i + 1
            while j < n and text[j] != q and text[j] != "\n":
                j += 2 if text[j] == "\\" else 1
            out.append('""')
            i = j + 1
            continue
        if ch == "{":
            brace += 1
        elif ch == "}" and brace > 0:
            brace -= 1
        out.append(ch)
        i += 1
    return "".join(out)

def check(path):
    src = open(path, encoding="utf-8").read()
    errs = []
    body = src
    if src.startswith("---"):
        end = src.find("\n---", 3)
        if end < 0:
            return ["frontmatter not closed"]
        body = src[end + 4:]
    # drop <style>, <script> and comments
    body = re.sub(r"<style\b[^>]*>.*?</style>", "", body, flags=re.S)
    body = re.sub(r"<script\b[^>]*>.*?</script>", "", body, flags=re.S)
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    body = re.sub(r"\{/\*.*?\*/\}", "", body, flags=re.S)
    body = strip_literals(body)
    # braces balance (ignoring strings roughly)
    depth = 0
    for i, ch in enumerate(body):
        if ch == "{": depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                errs.append(f"unbalanced '}}' near char {i}")
                depth = 0
    if depth != 0:
        errs.append(f"{depth} unclosed '{{'")
    stack = []
    for m in re.finditer(r"<(/?)([A-Za-z][\w.:-]*)((?:[^>\"'{]|\"[^\"]*\"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*?)(/?)>", body):
        closing, name, attrs, selfclose = m.group(1), m.group(2), m.group(3), m.group(4)
        low = name.lower()
        line = body.count("\n", 0, m.start()) + 1
        if selfclose or (low in VOID and not closing):
            continue
        if not closing:
            stack.append((name, line))
        else:
            if not stack:
                errs.append(f"line ~{line}: stray </{name}>")
                continue
            top, tl = stack.pop()
            if top != name:
                errs.append(f"line ~{line}: </{name}> closes <{top}> opened at ~{tl}")
                # try to recover
                for k in range(len(stack) - 1, -1, -1):
                    if stack[k][0] == name:
                        del stack[k:]
                        break
    for name, line in stack[-5:]:
        errs.append(f"<{name}> opened at ~{line} never closed")
    return errs

bad = 0
for p in sys.argv[1:]:
    e = check(p)
    if e:
        bad += 1
        print(f"FAIL {p}")
        for x in e[:8]:
            print("   ", x)
    else:
        print(f"ok   {p}")
sys.exit(1 if bad else 0)
