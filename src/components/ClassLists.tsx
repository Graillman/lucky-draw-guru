// Classes remembered on this device (MARKET.md B4): named lists ("5e B",
// "Monday stand-up"), the last used first, one tap to switch; everyone once
// before anyone twice; who is away today; who was picked and when. One piece
// that the name wheels mount through an opt-in prop (SimpleWheelIsland on
// /roue-des-noms and its sisters, SEOPageIsland on /wheel-of-names and
// /classroom-picker): every other page of those islands is left as it was.
//
// The island keeps its list (the box), its wheel and its board; this hook
// gives it:
//  - `bar`: one row at the top of the list (the class's name, which opens the
//    menu, and "Take attendance"), and under it a line of status: how many
//    names have not been picked in this round, how many are away;
//  - `roster`: who is here today, shown in place of the box while it is open;
//  - `pool`: what the wheel may draw (the names away and, with the rule of
//    turns, those already drawn in this round, left out);
//  - `onDrawn`: the island tells who was picked; the class keeps it;
//  - `board`: the class's log for the board's results (Copy, CSV, Clear).
// The open class takes the box's names as they are typed (the class IS the
// list while it is open); the page's own list is kept aside meanwhile and
// comes back with "Quick list".
//
// Stored in localStorage only (lib/classLists.ts); a file or a link whose
// fragment carries the names moves a class to another device.
import {
  useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Download, FileText, GraduationCap, Link2, Lock, Pencil, Plus, RotateCcw, Trash2, Upload, UserCheck } from "lucide-react";
import type { BoardRow } from "@/components/WorkBoard";
import { classWords } from "@/i18n/classWords";
import { readListFile } from "@/lib/importList";
import { boardCsv, boardLocale, boardText, boardTime } from "@/lib/boardResults";
import { readWheelFromHash } from "@/lib/wheelShare";
import { sharedIdFromLocation } from "@/lib/shareLinks";
import {
  type ClassDraft, type SavedClass, CLASS_NAME_MAX, STORE_KEY,
  awayToday, classLink, classState, classesFile, cleanClassName, cleanNames, dayKey, fileSlug, hourKey, makeClass,
  mergeDrafts, nameFromFile, namesCsv, readActive, readClassLink, readClasses, readClassesFile, readQuick, sameNames,
  saveFile, stripClassLink, uniqueName, withAway, withNames, withPick, writeActive, writeClasses, writeQuick,
} from "@/lib/classLists";

/** Files the import reads: a file of classes saved here, or a list (lib/importList.ts). */
const IMPORT_ACCEPT = ".json,.csv,.tsv,.txt,.xlsx,application/json,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
/** How long a message with "Undo" stays (CHARTER rule 6: 6–8 s). */
const TOAST_MS = 8000;

export interface ClassListsInput {
  /** The page opted in (the island's `classes` prop). */
  enabled: boolean;
  lang: string;
  /** The names in the island's box, as typed. */
  names: readonly string[];
  /** Puts names in the island's box (a class opened, the page's own list back). */
  setNames: (names: string[]) => void;
  /** The box shows the page's example: a class made from it starts empty. */
  isExample: boolean;
  /** A draw is running: the class cannot change under it. */
  busy: boolean;
  /** The island has put its saved list in the box (the class this page had open comes after it). */
  ready: boolean;
  /**
   * The island's own round of "remove each winner" (SEOPageIsland): the names
   * it took out of the box, the box with them back in place, and how to end
   * that round. A list saved as a class takes all its names, and those drawn
   * count as picked in the class's first round.
   */
  quickRound?: { out: string[]; full: string[]; clear: () => void };
}

export interface ClassBoard {
  rows: BoardRow[];
  copyText: () => string;
  onCsv: () => void;
  onClear: () => void;
  /** The class's name, at the end of the board's head. */
  aside: ReactNode;
}

export interface ClassListsApi {
  /** The class open on this page, or null (the page's own list). */
  active: SavedClass | null;
  /** The open class follows "everyone once before anyone twice": the island's "remove the winner" steps aside. */
  rotating: boolean;
  /** Some names here have been drawn in this round: the last ones may be drawn one by one. */
  underWay: boolean;
  /** The entries the wheel may draw. */
  pool: <T extends { pseudo: string }>(entries: T[]) => T[];
  /** Who was picked (the first one's slice colour, for the board). */
  onDrawn: (names: string[], color?: string) => void;
  bar: ReactNode;
  rosterOpen: boolean;
  roster: ReactNode;
  board: ClassBoard | null;
  /** The class's picks, newest first (a phone shows them where its results are). */
  recent: { key: string; name: string; at: number }[];
  clearLog: () => void;
  /** A shared wheel took the box: the class closes, untouched. */
  detach: () => void;
}

interface Toast { id: number; text: string; undo?: () => void }
type FocusTarget = "switch" | "field" | "list" | "undo" | "roster" | "attend";

// ── The menu: a list of classes and what can be done with them ──────────────
// Drawn over the page (a portal): the panel's body scrolls and would clip it.
// The menu-button pattern: the first choice (the open class) takes the focus,
// arrows move, Escape and Tab close it and give the focus back to its button.
function ClassMenu({ anchor, id, label, noteId, onClose, children }: {
  anchor: RefObject<HTMLButtonElement>; id: string; label: string; noteId: string; onClose: (refocus: boolean) => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // (first drawn see-through, where it can be measured and take the focus)
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0, top: 0, left: 0 });

  useLayoutEffect(() => {
    let raf = 0;
    const measure = () => {
      const a = anchor.current;
      const m = ref.current;
      if (!a || !m) return;
      const r = a.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) { closeRef.current(false); return; }
      const width = Math.min(m.offsetWidth, vw - 16);
      const rtl = getComputedStyle(a).direction === "rtl";
      const left = Math.max(8, Math.min(rtl ? r.right - width : r.left, vw - 8 - width));
      const below = vh - r.bottom - 14;
      const above = r.top - 14;
      const up = below < 300 && above > below;
      setPlace(up ? { left, bottom: vh - r.top + 6, maxHeight: above } : { left, top: r.bottom + 6, maxHeight: below });
    };
    measure();
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    window.addEventListener("resize", later);
    window.addEventListener("scroll", later, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", later);
      window.removeEventListener("scroll", later, true);
    };
  }, [anchor]);

  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const first = m.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]') ?? m.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)');
    const raf = requestAnimationFrame(() => first?.focus({ preventScroll: true }));
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (m.contains(t) || anchor.current?.contains(t)) return;
      closeRef.current(false);
    };
    document.addEventListener("pointerdown", outside, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [anchor]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // (an item a computer does not show is skipped)
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? []).filter((el) => el.getClientRects().length > 0);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => { e.preventDefault(); items[(i + items.length) % items.length]?.focus(); };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? items.length - 1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); closeRef.current(true); }
  };

  return createPortal(
    <div ref={ref} id={id} role="menu" aria-label={label} aria-describedby={noteId} className="cl-menu" style={place} onKeyDown={onKeyDown}>
      {children}
    </div>,
    document.body,
  );
}

export function useClassLists({ enabled, lang, names, setNames, isExample, busy, ready, quickRound }: ClassListsInput): ClassListsApi {
  const w = classWords(lang);
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const ids = {
    menu: `cl-menu-${uid}`, head: `cl-head-${uid}`, move: `cl-move-${uid}`, note: `cl-note-${uid}`,
    field: `cl-field-${uid}`, roster: `cl-roster-${uid}`, rosterTitle: `cl-roster-title-${uid}`,
  };

  const [classes, setClasses] = useState<SavedClass[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState<{ kind: "save" | "new" | "rename"; value: string } | null>(null);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  // Read by the actions, which run after the render that made them.
  const classesRef = useRef(classes);
  classesRef.current = classes;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const namesRef = useRef(names);
  namesRef.current = names;
  const setNamesRef = useRef(setNames);
  setNamesRef.current = setNames;
  const quickRoundRef = useRef(quickRound);
  quickRoundRef.current = quickRound;
  const pageRef = useRef<string | null>(null);
  const arrived = useRef(false);
  // The box's content before a class's names were put in it: until the box
  // shows something else, that content is not an edit of the class.
  const hold = useRef<string | null>(null);
  // The colour of the winning slice of this visit's picks (the board's dot).
  const colors = useRef(new Map<number, string>());
  const btnRef = useRef<HTMLButtonElement>(null);
  const attendRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rosterRef = useRef<HTMLElement>(null);
  const focusNext = useRef<FocusTarget | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const toastHeld = useRef(false);

  // ── Saving ────────────────────────────────────────────────────────────────
  const commit = useCallback((next: SavedClass[]) => {
    classesRef.current = next;
    setClasses(next);
    writeClasses(next);
  }, []);
  const change = useCallback((id: string, fn: (c: SavedClass) => SavedClass) => {
    commit(classesRef.current.map((c) => (c.id === id ? fn(c) : c)));
  }, [commit]);

  // A message under the class's row; with Undo it stays 8 s (longer while the pointer or the focus is on it).
  const say = useCallback((text: string, undo?: () => void, focusUndo = false) => {
    window.clearTimeout(toastTimer.current);
    const id = Date.now();
    setToast({ id, text, undo });
    toastHeld.current = false;
    const arm = () => {
      toastTimer.current = window.setTimeout(() => {
        if (toastHeld.current) arm();
        else setToast((t) => (t?.id === id ? null : t));
      }, undo ? TOAST_MS : 4000);
    };
    arm();
    if (undo && focusUndo) focusNext.current = "undo";
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Puts names in the island's box.
  const putList = useCallback((list: string[]) => {
    hold.current = namesRef.current.join("\n");
    setNamesRef.current(list);
  }, []);

  /** Opens a class (its names go in the box), or goes back to the page's own list (null). */
  const openClass = useCallback((id: string | null, { list = true, aside }: { list?: boolean; aside?: string[] } = {}) => {
    const here = pageRef.current;
    if (!here) return;
    if (id) {
      // The page's own list waits aside while classes are open.
      if (!activeRef.current) writeQuick(here, aside ?? namesRef.current);
      const c = classesRef.current.find((x) => x.id === id);
      if (!c) return;
      writeActive(here, id);
      activeRef.current = id;
      setActiveId(id);
      change(id, (x) => ({ ...x, used: Date.now() }));
      if (list) putList(c.names);
    } else {
      writeActive(here, null);
      activeRef.current = null;
      setActiveId(null);
      if (list) putList(readQuick(here) ?? []);
    }
    setRosterOpen(false);
  }, [change, putList]);

  /** A class carried by the address (#class=…): added to this device (once) and opened. */
  const takeLink = useCallback((): boolean => {
    const linked = readClassLink(window.location.hash);
    if (!linked) return false;
    stripClassLink();
    const before = activeRef.current;
    const { list: next, added, found } = mergeDrafts(classesRef.current, [linked]);
    const c = added[0] ?? found[0];
    if (added.length > 0) commit(next);
    if (c) {
      openClass(c.id);
      if (added.length > 0) {
        say(w.fromLink(c.name), () => {
          commit(classesRef.current.filter((x) => x.id !== c.id));
          openClass(before && classesRef.current.some((x) => x.id === before) ? before : null);
        });
      }
    }
    return true;
  }, [commit, openClass, say, w]);

  // ── Arrival: this device's classes, the class this page had open, or one carried by a link ──
  // (once the island has its own saved list in the box: that list is the one kept aside)
  useEffect(() => {
    if (!enabled || !ready || arrived.current) return;
    arrived.current = true;
    const here = window.location.pathname;
    pageRef.current = here;
    const list = readClasses();
    classesRef.current = list;
    setClasses(list);
    const id = readActive(here);
    const c = id ? list.find((x) => x.id === id) : undefined;
    // A shared wheel opened over this page takes the box: the class stays closed.
    const shared = !!sharedIdFromLocation() || readWheelFromHash().length >= 2;
    if (id && (!c || shared)) writeActive(here, null);
    if (c && !shared) {
      activeRef.current = c.id;
      setActiveId(c.id);
    }
    // A class carried by the link opens over it (Undo comes back to it).
    if (takeLink()) return;
    if (c && !shared) putList(c.names);
  }, [enabled, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // A link to this same page pasted in the address bar: only the # changes, the page stays.
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => {
    if (!enabled) return;
    const onHash = () => { if (arrived.current && !busyRef.current) takeLink(); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [enabled, takeLink]);

  // Another tab changed the classes.
  useEffect(() => {
    if (!enabled) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORE_KEY) return;
      const list = readClasses();
      classesRef.current = list;
      setClasses(list);
      // the open class's names changed there: the box follows
      const open = list.find((c) => c.id === activeRef.current);
      if (open && !sameNames(open.names, cleanNames(namesRef.current))) putList(open.names);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [enabled, putList]);

  // The open class is the box: every edit of the box is the class's names.
  const namesKey = names.join("\n");
  useEffect(() => {
    if (!enabled || !activeId) return;
    if (hold.current !== null) {
      if (namesKey === hold.current) return;
      hold.current = null;
    }
    const c = classesRef.current.find((x) => x.id === activeId);
    if (!c) return;
    const list = cleanNames(namesRef.current);
    if (sameNames(list, c.names)) return;
    change(c.id, (x) => withNames(x, list));
  }, [enabled, activeId, namesKey, change]);

  // The focus goes where the last action sent it, once the row is drawn again.
  useEffect(() => {
    const f = focusNext.current;
    if (!f) return;
    focusNext.current = null;
    if (f === "switch") btnRef.current?.focus();
    else if (f === "attend") attendRef.current?.focus();
    else if (f === "undo") undoRef.current?.focus();
    else if (f === "field") { fieldRef.current?.focus(); fieldRef.current?.select(); }
    else if (f === "roster") (rosterRef.current?.querySelector<HTMLElement>("input") ?? rosterRef.current?.querySelector<HTMLElement>("button"))?.focus();
    else barRef.current?.closest(".ws-panel")?.querySelector<HTMLTextAreaElement>("textarea")?.focus();
  });

  // ── What the island reads ─────────────────────────────────────────────────
  const active = enabled && activeId ? classes.find((c) => c.id === activeId) ?? null : null;
  const today = dayKey();
  const state = useMemo(() => (active ? classState(active, today) : null), [active, today]);
  const away = useMemo(() => (active ? awayToday(active, today) : new Set<string>()), [active, today]);

  const pool = useCallback(<T extends { pseudo: string }>(entries: T[]): T[] => {
    if (!state) return entries;
    const allowed = new Set(state.pool);
    return entries.filter((e) => allowed.has(e.pseudo.trim()));
  }, [state]);

  const onDrawn = useCallback((picked: string[], color?: string) => {
    const id = activeRef.current;
    const c = id ? classesRef.current.find((x) => x.id === id) : undefined;
    if (!c) return;
    const at = Date.now();
    const { next, restarted } = withPick(c, picked, at);
    if (next === c) return;
    if (color) colors.current.set(at, color);
    change(c.id, () => next);
    if (restarted) say(w.roundDone);
  }, [change, say, w]);

  const clearLog = useCallback(() => {
    const id = activeRef.current;
    const c = id ? classesRef.current.find((x) => x.id === id) : undefined;
    if (!c || c.log.length === 0) return;
    const before = c.log;
    change(c.id, (x) => ({ ...x, log: [] }));
    say(w.logCleared, () => change(c.id, (x) => ({ ...x, log: [...before, ...x.log] })));
  }, [change, say, w]);

  const detach = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = null;
    setActiveId(null);
    if (pageRef.current) writeActive(pageRef.current, null);
    setRosterOpen(false);
  }, []);

  // ── Actions of the menu ───────────────────────────────────────────────────
  const closeMenu = useCallback((refocus: boolean) => {
    setMenuOpen(false);
    if (refocus) btnRef.current?.focus();
  }, []);
  const startForm = (kind: "save" | "new" | "rename") => {
    closeMenu(false);
    setForm({ kind, value: kind === "rename" && active ? active.name : "" });
    focusNext.current = "field";
  };
  const cancelForm = () => {
    setForm(null);
    focusNext.current = "switch";
  };
  const submitForm = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const name = cleanClassName(form.value);
    if (!name) return;
    if (form.kind === "rename") {
      if (active) change(active.id, (x) => ({ ...x, name: uniqueName(name, classesRef.current.filter((o) => o.id !== x.id).map((o) => o.name)) }));
      setForm(null);
      focusNext.current = "switch";
      return;
    }
    // "Save this list as a class" takes the box's names (not the page's
    // example), with any the page's own round took out of it; "New class"
    // starts empty, the box ready for a paste.
    const fromBox = form.kind === "save" && !isExample;
    const qr = fromBox ? quickRoundRef.current : undefined;
    const carried = !!qr && qr.out.length > 0;
    const c = makeClass(
      uniqueName(name, classesRef.current.map((x) => x.name)),
      fromBox ? cleanNames(carried && qr ? qr.full : namesRef.current) : [],
      carried && qr ? { round: qr.out } : undefined,
    );
    commit([c, ...classesRef.current]);
    if (carried) qr?.clear();
    openClass(c.id, { list: !fromBox || carried, aside: carried && qr ? qr.full : undefined });
    setForm(null);
    focusNext.current = fromBox ? "switch" : "list";
  };

  const removeActive = () => {
    const c = active;
    if (!c) return;
    closeMenu(false);
    const at = classesRef.current.findIndex((x) => x.id === c.id);
    commit(classesRef.current.filter((x) => x.id !== c.id));
    // The names stay in the box, as the page's own list.
    openClass(null, { list: false });
    say(w.deleted(c.name), () => {
      const list = [...classesRef.current];
      list.splice(Math.max(0, Math.min(at, list.length)), 0, c);
      commit(list);
      openClass(c.id);
    }, true);
  };

  const exportJson = () => saveFile(`classes-${dayKey()}.json`, classesFile(classesRef.current), "application/json");
  const exportNames = () => { if (active) saveFile(`${fileSlug(active.name)}.csv`, namesCsv(active, w.csv.name), "text/csv;charset=utf-8"); };
  const loc = boardLocale(lang);
  const exportLog = () => {
    if (!active) return;
    const lines = active.log.map((p, i) => ({ n: i + 1, cells: [active.name, p.name, dayKey(p.at), hourKey(p.at)] }));
    saveFile(`${fileSlug(active.name)}-${dayKey()}.csv`, boardCsv([w.csv.class, w.csv.name, w.csv.date, w.csv.time], lines, loc), "text/csv;charset=utf-8");
  };
  const copyLink = async () => {
    if (!active) return;
    const url = classLink(active, window.location.href);
    try {
      await navigator.clipboard.writeText(url);
      say(w.linkCopied);
    } catch {
      window.prompt(w.copyLink, url);
    }
  };
  const importFile = async (file: File) => {
    let drafts: ClassDraft[] | null = null;
    try {
      if (/\.json$/i.test(file.name) || file.type === "application/json") drafts = readClassesFile(await file.text());
      if (!drafts) {
        const list = cleanNames((await readListFile(file)).map((e) => e.pseudo));
        if (list.length > 0) drafts = [{ name: nameFromFile(file.name), names: list, rotation: true, round: [], log: [], used: Date.now() }];
      }
    } catch {
      drafts = null;
    }
    if (!drafts || drafts.length === 0) { say(w.nothingFound); return; }
    const before = activeRef.current;
    const { list, added, found } = mergeDrafts(classesRef.current, drafts);
    if (added.length === 0) {
      if (found[0]) openClass(found[0].id);
      say(w.alreadyHere);
      return;
    }
    commit(list);
    openClass(added.reduce((a, b) => (b.used > a.used ? b : a)).id);
    say(w.imported(added.length), () => {
      const gone = new Set(added.map((c) => c.id));
      commit(classesRef.current.filter((c) => !gone.has(c.id)));
      openClass(before && classesRef.current.some((c) => c.id === before) ? before : null);
    });
  };

  const toggleRoster = () => {
    setRosterOpen((o) => {
      focusNext.current = o ? "attend" : "roster";
      return !o;
    });
  };

  if (!enabled) {
    return {
      active: null, rotating: false, underWay: false, pool: (e) => e, onDrawn: () => {}, bar: null,
      rosterOpen: false, roster: null, board: null, recent: [], clearLog: () => {}, detach: () => {},
    };
  }

  // ── The menu ──────────────────────────────────────────────────────────────
  const sorted = [...classes].sort((a, b) => b.used - a.used);
  const menu = menuOpen ? (
    <ClassMenu anchor={btnRef} id={ids.menu} label={w.menu} noteId={ids.note} onClose={closeMenu}>
      {/* said first, plainly: where the lists are kept */}
      <p className="cl-menu-note" id={ids.note}><Lock aria-hidden="true" /><span>{w.privacy}</span></p>
      {sorted.length > 0 && (
        <>
          <div role="group" aria-labelledby={ids.head}>
            <p className="cl-menu-head" id={ids.head} role="presentation">{w.yourClasses}</p>
            {sorted.map((c) => (
              <button
                key={c.id}
                type="button"
                role="menuitemradio"
                aria-checked={c.id === activeId}
                className="cl-mi"
                data-cl="class"
                onClick={() => { closeMenu(true); if (c.id !== activeId) openClass(c.id); }}
              >
                <span className="cl-mi-mark" aria-hidden="true">{c.id === activeId && <Check />}</span>
                <span className="cl-mi-text"><b>{c.name}</b></span>
                <span className="cl-mi-count" aria-label={w.count(c.names.length)}>{c.names.length}</span>
              </button>
            ))}
            <button
              type="button"
              role="menuitemradio"
              aria-checked={!activeId}
              className="cl-mi"
              data-cl="quick"
              onClick={() => { closeMenu(true); if (activeId) openClass(null); }}
            >
              <span className="cl-mi-mark" aria-hidden="true">{!activeId && <Check />}</span>
              <span className="cl-mi-text">{w.quick}</span>
            </button>
          </div>
          <div className="cl-mi-sep" role="separator" />
        </>
      )}
      {active ? (
        <>
          <button type="button" role="menuitem" className="cl-mi" data-cl="new" onClick={() => startForm("new")}>
            <Plus aria-hidden="true" /><span className="cl-mi-text">{w.newClass}</span>
          </button>
          <button type="button" role="menuitem" className="cl-mi" data-cl="rename" onClick={() => startForm("rename")}>
            <Pencil aria-hidden="true" /><span className="cl-mi-text">{w.rename}</span>
          </button>
          <button type="button" role="menuitemcheckbox" aria-checked={active.rotation} className="cl-mi" data-cl="turns" onClick={() => change(active.id, (x) => ({ ...x, rotation: !x.rotation, round: [] }))}>
            <span className="cl-mi-mark is-box" aria-hidden="true">{active.rotation && <Check />}</span>
            <span className="cl-mi-text"><b>{w.rotation}</b><small>{w.rotationHint}</small></span>
          </button>
          {state?.underWay && (
            <button type="button" role="menuitem" className="cl-mi" data-cl="round" onClick={() => { closeMenu(true); change(active.id, (x) => ({ ...x, round: [] })); }}>
              <RotateCcw aria-hidden="true" /><span className="cl-mi-text">{w.newRound}</span>
            </button>
          )}
          <button type="button" role="menuitem" className="cl-mi is-danger" data-cl="delete" onClick={removeActive}>
            <Trash2 aria-hidden="true" /><span className="cl-mi-text">{w.remove}</span>
          </button>
        </>
      ) : (
        // (the page's example is nobody's list: from it, the choice says what it does, a new class)
        <button type="button" role="menuitem" className="cl-mi" data-cl={isExample ? "new" : "save"} onClick={() => startForm(isExample ? "new" : "save")}>
          <Plus aria-hidden="true" /><span className="cl-mi-text"><b>{isExample ? w.newClass : w.saveAs}</b><small>{w.saveAsHint}</small></span>
        </button>
      )}
      <div className="cl-mi-sep" role="separator" />
      <div role="group" aria-labelledby={ids.move}>
        <p className="cl-menu-head" id={ids.move} role="presentation">{w.move}</p>
        {classes.length > 0 && (
          <button type="button" role="menuitem" className="cl-mi" data-cl="json" onClick={() => { closeMenu(true); exportJson(); }}>
            <Download aria-hidden="true" /><span className="cl-mi-text">{w.exportJson}</span>
          </button>
        )}
        {active && (
          <button type="button" role="menuitem" className="cl-mi" data-cl="names" onClick={() => { closeMenu(true); exportNames(); }}>
            <FileText aria-hidden="true" /><span className="cl-mi-text">{w.exportCsv}</span>
          </button>
        )}
        {/* (a computer has this file on the board: CSV) */}
        {active && active.log.length > 0 && (
          <button type="button" role="menuitem" className="cl-mi is-phone" data-cl="log" onClick={() => { closeMenu(true); exportLog(); }}>
            <FileText aria-hidden="true" /><span className="cl-mi-text">{w.exportLog}</span>
          </button>
        )}
        {active && (
          <button type="button" role="menuitem" className="cl-mi" data-cl="link" onClick={() => { closeMenu(true); void copyLink(); }}>
            <Link2 aria-hidden="true" /><span className="cl-mi-text"><b>{w.copyLink}</b><small>{w.copyLinkHint}</small></span>
          </button>
        )}
        <button type="button" role="menuitem" className="cl-mi" data-cl="import" onClick={() => { closeMenu(true); fileRef.current?.click(); }}>
          <Upload aria-hidden="true" /><span className="cl-mi-text"><b>{w.importFile}</b><small>{w.importHint}</small></span>
        </button>
      </div>
    </ClassMenu>
  ) : null;

  // ── The row at the top of the list, and its line of status ────────────────
  const status = active && state
    ? active.rotation
      ? w.notPicked(state.left, state.present.length)
      : state.away > 0 ? w.present(state.present.length, active.names.length) : ""
    : "";
  const bar = (
    <div ref={barRef} className="cl-bar" data-class={active ? "open" : undefined}>
      <input
        ref={fileRef}
        type="file"
        accept={IMPORT_ACCEPT}
        className="cl-file"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void importFile(file);
        }}
      />
      {form ? (
        <form className="cl-form" onSubmit={submitForm}>
          <label className="cl-form-label" htmlFor={ids.field}>{w.nameLabel}</label>
          <div className="cl-form-row">
            <input
              ref={fieldRef}
              id={ids.field}
              className="cl-input"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); cancelForm(); } }}
              maxLength={CLASS_NAME_MAX}
              placeholder={w.namePlaceholder}
              autoComplete="off"
              enterKeyHint="done"
              spellCheck={false}
            />
            <button type="submit" className="cl-btn is-strong" disabled={!form.value.trim()}>{w.save}</button>
            <button type="button" className="cl-btn" onClick={cancelForm}>{w.cancel}</button>
          </div>
        </form>
      ) : (
        <div className="cl-row">
          <button
            ref={btnRef}
            type="button"
            className="cl-switch"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? ids.menu : undefined}
            disabled={busy}
            onClick={() => setMenuOpen((o) => !o)}
            onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setMenuOpen(true); } }}
          >
            <GraduationCap aria-hidden="true" />
            <span className="cl-switch-name">{active ? active.name : w.myClasses}</span>
            <ChevronDown aria-hidden="true" className="cl-switch-chev" />
          </button>
          {active && (
            <button
              ref={attendRef}
              type="button"
              className="cl-attend"
              aria-expanded={rosterOpen}
              aria-controls={rosterOpen ? ids.roster : undefined}
              onClick={toggleRoster}
            >
              <UserCheck aria-hidden="true" />
              <span>{w.attendance}</span>
            </button>
          )}
        </div>
      )}
      {toast ? (
        <p className="cl-toast" onMouseEnter={() => { toastHeld.current = true; }} onMouseLeave={() => { toastHeld.current = false; }} onFocus={() => { toastHeld.current = true; }} onBlur={() => { toastHeld.current = false; }}>
          <span>{toast.text}</span>
          {toast.undo && (
            <button
              ref={undoRef}
              type="button"
              onClick={() => {
                const undo = toast.undo;
                window.clearTimeout(toastTimer.current);
                setToast(null);
                undo?.();
                focusNext.current = "switch";
              }}
            >
              <RotateCcw aria-hidden="true" />
              {w.undo}
            </button>
          )}
        </p>
      ) : active && (status || (state && state.away > 0)) ? (
        <p className="cl-status" aria-live="polite">
          <span>{status}</span>
          {active.rotation && state && state.away > 0 && <> <span>· {w.away(state.away)}</span></>}
        </p>
      ) : null}
      {/* what the messages say, for screen readers (a region that stays in the page) */}
      <p className="cl-sr" role="status">{toast?.text ?? ""}</p>
      {menu}
    </div>
  );

  // ── Who is here today, in place of the box ────────────────────────────────
  const roster = active && rosterOpen ? (
    <section ref={rosterRef} className="cl-roster" id={ids.roster} aria-labelledby={ids.rosterTitle}>
      <h3 className="cl-roster-title" id={ids.rosterTitle}>{w.whoIsHere}</h3>
      <p className="cl-roster-hint">{w.rosterHint}</p>
      {active.names.length === 0 ? (
        <p className="cl-roster-hint">{w.noNames}</p>
      ) : (
        <div className="cl-chips" role="group" aria-labelledby={ids.rosterTitle}>
          {active.names.map((n) => (
            <label key={n} className="cl-chip">
              <input
                type="checkbox"
                checked={!away.has(n)}
                disabled={busy}
                onChange={(e) => change(active.id, (x) => withAway(x, n, !e.target.checked, dayKey()))}
              />
              <span>{n}</span>
            </label>
          ))}
        </div>
      )}
      {/* after the names (the keyboard reaches them first): everyone back, and Done */}
      <div className="cl-roster-foot">
        {state && state.away > 0 && (
          <button type="button" className="cl-link" disabled={busy} onClick={() => change(active.id, (x) => ({ ...x, absent: [], absentDay: dayKey() }))}>
            <RotateCcw aria-hidden="true" />
            {w.everyoneHere}
          </button>
        )}
        <button type="button" className="cl-btn is-strong" onClick={toggleRoster}>{w.done}</button>
      </div>
    </section>
  ) : null;

  // ── The class's picks on the board ────────────────────────────────────────
  const board: ClassBoard | null = active ? {
    rows: active.log.map((p, i) => ({
      key: `${p.at}-${i}`,
      n: i + 1,
      label: p.name,
      color: colors.current.get(p.at),
      at: p.at,
      time: boardTime(p.at, loc),
    })).reverse(),
    copyText: () => boardText(active.log.map((p, i) => ({ n: i + 1, cells: [p.name, `${dayKey(p.at)} ${hourKey(p.at)}`] }))),
    onCsv: exportLog,
    onClear: clearLog,
    aside: <span className="cl-board-class" title={active.name}>{active.name}</span>,
  } : null;

  return {
    active,
    rotating: !!active?.rotation,
    underWay: !!state?.underWay,
    pool,
    onDrawn,
    bar,
    rosterOpen: !!roster,
    roster,
    board,
    recent: active ? active.log.map((p, i) => ({ key: `${p.at}-${i}`, name: p.name, at: p.at })).reverse() : [],
    clearLog,
    detach,
  };
}
