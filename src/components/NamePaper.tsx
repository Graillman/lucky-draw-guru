import { type ChangeEvent, type ClipboardEvent, type CSSProperties, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Plus, RotateCcw, X } from "lucide-react";
import { type FieldShape, fieldShape, linePaints, listTicks, wrappedRows } from "@/lib/listTicks";
import type { GuideWords } from "@/i18n/guideWords";

/** Before the first paint in the browser; a plain effect where the page is written. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The line of a text that holds the character at `at`. */
const lineAt = (text: string, at: number) => {
  let line = 0;
  for (let i = text.indexOf("\n"); i >= 0 && i < at; i = text.indexOf("\n", i + 1)) line++;
  return line;
};

/** What the list has to say: what was just done, or what is left to do, and the button that goes with it. */
export interface Notice { say: string; act?: string; onAct?: () => void; undo?: boolean }

interface NamePaperProps {
  words: GuideWords;
  /** The list as text, one name per line, and what the field does with a letter or a paste. */
  text: string;
  onType: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onPaste: (e: ClipboardEvent<HTMLTextAreaElement>) => void;
  /** The field is left: the holes that keys leave in a list (a name erased, Enter twice) close. */
  onLeave: () => void;
  /** Takes line `i` off the list. */
  onRemoveLine: (i: number) => void;
  /** Adds what is written on the last line. False: that name was there already. */
  onAdd: (name: string) => boolean;
  /** A paste on the last line: true when it was a list, and has been taken. */
  onAddPaste: (raw: string) => boolean;
  /** The example names nobody has touched yet: one click selects one of them whole. */
  examples: ReadonlySet<string>;
  fieldId: string;
  /** The field's name, where no label stands above it. */
  fieldLabel?: string;
  disabled: boolean;
  paint?: (i: number, n: number) => string;
  /** Every line is an entry: a slice, and a paint, per line (see ParticipantInput). */
  everyLine?: boolean;
  /** Said at the foot of the paper until the next change. */
  notice: Notice | null;
  /** Empties the list (offered on the last line while nothing is written there). */
  clear?: { word: string; label: string; onClear: () => void };
  /** The list seen another way (a slider per name): in place of the field. */
  children?: ReactNode;
}

/**
 * The list of names as a sheet of paper: a line per name, each with the paint of its
 * slice, then the line that adds one. How each thing is done is where the eye is:
 *  - to change a name, click it and write. The line lights up in the paint of its slice;
 *  - to take it off, the button at the end of that line. It comes with the line one is on
 *    (the mouse over it, or the caret in it), so the list at rest is only names;
 *  - to add one, the line after the last, as in a phone's poll or reminders.
 * It stays one text field: selecting, pasting two hundred names, Ctrl+A work as in any text.
 */
export function NamePaper({ words, text, onType, onPaste, onLeave, onRemoveLine, onAdd, onAddPaste, examples, fieldId, fieldLabel, disabled, paint, everyLine = false, notice, clear, children }: NamePaperProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const added = useRef<HTMLInputElement>(null);
  const lines = useMemo(() => text.split("\n"), [text]);
  const [rows, setRows] = useState<number[] | undefined>(undefined);
  // (a long name takes two rows: what follows it moves down)
  const [shape, setShape] = useState<FieldShape | null>(null);
  useBeforePaint(() => {
    const box = field.current;
    if (!box) return;
    const read = () => setShape((was) => (was && was.room === fieldShape(box).room ? was : fieldShape(box)));
    read();
    if (typeof ResizeObserver !== "function") return;
    const watch = new ResizeObserver(read);
    watch.observe(box);
    return () => watch.disconnect();
  }, [!!children]);
  useBeforePaint(() => {
    if (!shape) return;
    const next = wrappedRows(text, shape);
    setRows((was) => (was?.join() === next?.join() ? was : next));
  }, [text, shape]);
  const at = rows && rows.length === lines.length ? rows : undefined;
  const tops = useMemo(() => { let y = 0; return lines.map((_, i) => { const top = y; y += at?.[i] ?? 1; return top; }); }, [lines, at]);
  const tall = tops.length ? tops[tops.length - 1] + (at?.[lines.length - 1] ?? 1) : 1;
  const paints = useMemo(() => (paint ? linePaints(lines, paint, everyLine) : []), [lines, paint, everyLine]);
  const ticks = useMemo(() => listTicks(paints, at), [paints, at]);

  // ── The line one is on: under the mouse, else where the caret is ──
  const [over, setOver] = useState<number | null>(null);
  const [caret, setCaret] = useState<number | null>(null);
  const on = over ?? caret;
  const line = !disabled && on !== null && lines[on]?.trim() ? on : null;
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    const sheet = e.currentTarget.getBoundingClientRect();
    const row = Math.floor((e.clientY - sheet.top) / (sheet.height / tall));
    let i = tops.length - 1;
    while (i > 0 && tops[i] > row) i--;
    setOver(row >= 0 && row < tall ? i : null);
  };
  const whereCaret = (e: SyntheticEvent<HTMLTextAreaElement>) => {
    const box = e.currentTarget;
    if (document.activeElement === box) setCaret(lineAt(box.value, box.selectionStart));
  };
  // The caret goes back to a line once the text has changed under it.
  const goTo = useRef<number | null>(null);
  useBeforePaint(() => {
    const box = field.current;
    const i = goTo.current;
    goTo.current = null;
    if (i === null || !box) return;
    // (taken off with the keys: the button goes with its line, the focus stays in the list)
    if (document.activeElement !== box) box.focus({ preventScroll: true });
    const to = lines.slice(0, Math.min(i, lines.length - 1)).reduce((n, l) => n + l.length + 1, 0);
    box.setSelectionRange(to, to);
    setCaret(lineAt(text, to));
  }, [text]);

  // An example name is there to be replaced: the click that lands on it selects it, and the
  // first letter typed takes its place. The others stay. (A second click places the caret.)
  const picked = useRef<number | null>(null);
  const pick = (e: MouseEvent<HTMLTextAreaElement>) => {
    const box = e.currentTarget;
    if (disabled || box.selectionStart !== box.selectionEnd) return;
    const i = lineAt(box.value, box.selectionStart);
    const again = picked.current === i;
    picked.current = again ? null : i;
    if (again || !examples.has(lines[i]?.trim() ?? "")) return;
    const from = lines.slice(0, i).reduce((n, l) => n + l.length + 1, 0);
    box.setSelectionRange(from, from + lines[i].length);
  };

  // Two clicks in a row are one: the next name has come under the pointer meanwhile.
  const tookAt = useRef(0);
  const take = (i: number) => {
    if (Date.now() - tookAt.current < 280) return;
    tookAt.current = Date.now();
    const at = document.activeElement;
    if (at === field.current || at?.classList.contains("pn-off")) goTo.current = i;
    onRemoveLine(i);
  };

  // ── The line that adds a name ──
  const [name, setName] = useState("");
  const [fresh, setFresh] = useState<{ key: number; line: number } | null>(null);
  const showLast = useRef(false);
  const add = (e: FormEvent) => {
    e.preventDefault();
    const typed = name.trim();
    if (!typed || disabled) return;
    if (onAdd(typed)) showLast.current = true;
    else {
      // it is there already: its line lights up
      const there = lines.findIndex((l) => l.trim().toLowerCase() === typed.toLowerCase());
      if (there >= 0) {
        const box = scroll.current;
        if (box) box.scrollTop = (box.scrollHeight * tops[there]) / tall - box.clientHeight / 2;
        setFresh((was) => ({ key: (was?.key ?? 0) + 1, line: there }));
      }
    }
    setName("");
    added.current?.focus();
  };
  // The new name shows: the list goes down to it, its line lights up for a moment.
  useBeforePaint(() => {
    if (!showLast.current) return;
    showLast.current = false;
    const box = scroll.current;
    if (box) box.scrollTop = box.scrollHeight;
    setFresh((was) => ({ key: (was?.key ?? 0) + 1, line: lines.length - 1 }));
  }, [text]);

  const place = (i: number) => ({ "--top": tops[i] ?? 0, "--rows": at?.[i] ?? 1, "--paint": paints[i] ?? "transparent" }) as CSSProperties;

  return (
    <div
      className="pn-paper"
      // (the paper under the last line: where a new name would be written by hand)
      onClick={(e) => { if (e.target === e.currentTarget && !disabled) added.current?.focus(); }}
    >
      {children ? <div ref={scroll} className="pn-scroll">{children}</div> : (
        <div ref={scroll} className="pn-scroll" data-empty={text === "" ? "" : undefined}>
          <div className="pn-sheet" onPointerMove={follow} onPointerLeave={() => setOver(null)} style={{ "--tall": tall } as CSSProperties}>
            {line !== null && <span className="pn-band" style={place(line)} aria-hidden="true" />}
            {fresh && lines[fresh.line] && <span key={fresh.key} className="pn-band is-new" style={place(fresh.line)} aria-hidden="true" />}
            <textarea
              ref={field}
              id={fieldId}
              className="pn-field"
              aria-label={fieldLabel}
              rows={1}
              value={text}
              onChange={(e) => { setOver(null); picked.current = null; onType(e); }}
              onPaste={(e) => { setOver(null); onPaste(e); }}
              onSelect={whereCaret}
              onFocus={whereCaret}
              onClick={pick}
              onBlur={(e) => {
                // (the button at the end of the line keeps its line)
                if (!(e.relatedTarget instanceof HTMLElement && e.relatedTarget.classList.contains("pn-off"))) { setCaret(null); onLeave(); }
                picked.current = null;
              }}
              readOnly={disabled}
              aria-disabled={disabled || undefined}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              style={ticks ? { backgroundImage: ticks } : undefined}
            />
            {line !== null && (
              <button
                type="button"
                className="pn-off"
                data-by={over !== null ? "mouse" : "caret"}
                style={place(line)}
                aria-label={`${words.remove}: ${lines[line].trim()}`}
                title={words.remove}
                // (the field keeps the focus, so a phone's keyboard stays)
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => take(line)}
                onBlur={(e) => { if (e.relatedTarget !== field.current) setCaret(null); }}
              >
                <X aria-hidden="true" />
                <span>{words.remove}</span>
              </button>
            )}
          </div>
        </div>
      )}
      <form className="pn-add" onSubmit={add}>
        <Plus aria-hidden="true" />
        <input
          ref={added}
          type="text"
          value={name}
          placeholder={words.add}
          aria-label={words.add}
          enterKeyHint="next"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          onChange={(e) => setName(e.target.value)}
          onPaste={(e) => {
            if (!disabled && onAddPaste(e.clipboardData.getData("text/plain"))) { e.preventDefault(); setName(""); }
          }}
          onKeyDown={(e) => {
            // (nothing written: back to the last name, as in any list)
            if (name !== "" || children || !(e.key === "Backspace" || e.key === "ArrowUp") || text === "") return;
            e.preventDefault();
            field.current?.focus();
            field.current?.setSelectionRange(text.length, text.length);
          }}
        />
        {name.trim() ? (
          <button type="submit" className="pn-add-go" onMouseDown={(e) => e.preventDefault()} disabled={disabled}>{words.addGo}</button>
        ) : clear ? (
          <button type="button" className="pn-clear" onClick={(e) => { clear.onClear(); if (e.detail === 0) added.current?.focus(); }} disabled={disabled} aria-label={clear.label} title={clear.label}>{clear.word}</button>
        ) : null}
      </form>
      {notice && <NoticeLine notice={notice} disabled={disabled} />}
    </div>
  );
}

/** What was just done, and the way back; or what is left to do. It waits: it goes with the next change, not after a few seconds. */
export function NoticeLine({ notice, disabled = false }: { notice: Notice; disabled?: boolean }) {
  return (
    <p className="pn-toast" key={notice.say}>
      <span>{notice.say}</span>
      {notice.act && (
        // (a name being written keeps the focus: on a phone, the keyboard closing would move
        // the line from under the finger)
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={notice.onAct} disabled={disabled}>
          {notice.undo && <RotateCcw aria-hidden="true" />}
          {notice.act}
        </button>
      )}
    </p>
  );
}
