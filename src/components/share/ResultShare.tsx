import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { AlertCircle, Check, Copy, ImageDown, Loader2, Send, Share2 } from "lucide-react";
import { onPhone, sharesPictures, useCardImage, type ShareImageInput } from "@/components/ShareImageButton";
import { leanWords } from "@/i18n/leanWords";

// The winner's ticket has one way out: "Share". It used to line up four (Copy,
// Share, Image, X), three of which the first already held.
//  - On a phone: its own share sheet, with the picture of the result, the text and
//    the page's address (Copy, Messages, a story… are in it).
//  - On a computer, or in an app's browser that has no share sheet: a short menu
//    that grows from the button (save the picture, copy the text, another app).
//  - Nothing to choose between: the text is copied at once.
// Google's Santa Tracker went from a row of buttons to one with the Web Share API
// and saw about 20 % more shares (web.dev, "Web Share").
// What was done is said on the button itself, for a moment.

type Said = { ok: boolean; label: string };

/** The time the menu takes to go back into its button (styles/result-share.css). */
const CLOSE_MS = 110;

export default function ResultShare({ lang, label, title, text, build, copy, copied, copyFailed }: {
  lang: string;
  /** The ticket's own word: "Share". */
  label: string;
  /** Subject of a message, when the app that receives it has one. */
  title: string;
  /** The text of the result, built when it is asked for. */
  text: () => string;
  /** The picture of the result (null: there is none, only the text is shared). */
  build: (() => ShareImageInput) | null;
  copy: (text: string) => Promise<boolean>;
  copied: string;
  copyFailed: { label: string; hint: string };
}) {
  const w = leanWords(lang);
  const image = useCardImage({ lang, build, copied, copyFailed: copyFailed.label });
  const [menu, setMenu] = useState<"open" | "closing" | null>(null);
  const [said, setSaid] = useState<Said | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const timers = useRef<{ said?: number; close?: number }>({});
  useEffect(() => { const t = timers.current; return () => { window.clearTimeout(t.said); window.clearTimeout(t.close); }; }, []);

  const say = useCallback((s: Said) => {
    window.clearTimeout(timers.current.said);
    setSaid(s);
    timers.current.said = window.setTimeout(() => setSaid(null), s.ok ? 2400 : 6000);
  }, []);
  // The picture's own news, on the button too.
  const { status, words } = image;
  useEffect(() => {
    if (status === "saved") say({ ok: true, label: words.saved });
    if (status === "failed") say({ ok: false, label: words.failed });
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const native = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const close = useCallback((back = true) => {
    setMenu((m) => (m === "open" ? "closing" : m));
    window.clearTimeout(timers.current.close);
    timers.current.close = window.setTimeout(() => setMenu(null), CLOSE_MS);
    if (back) button.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (menu !== "open") return;
    list.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(false); };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [menu, close]);

  const copyText = async () => {
    const ok = await copy(text());
    say({ ok, label: ok ? copied : copyFailed.label });
  };
  const shareText = async () => {
    try {
      await navigator.share({ title, text: text(), url: window.location.href });
    } catch (e) {
      // Closed by the visitor: nothing to do. Refused (blocked, no app to send to): the text is copied.
      if ((e as DOMException)?.name !== "AbortError") await copyText();
    }
  };

  const press = () => {
    if (menu === "open") { close(); return; }
    if (native && onPhone()) {
      if (build && sharesPictures()) image.run();
      else void shareText();
      return;
    }
    if (!build && !native) { void copyText(); return; }
    window.clearTimeout(timers.current.close);
    setMenu("open");
  };
  const pick = (act: () => void) => (e: MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); close(); act(); };

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
    if (to !== null) {
      e.preventDefault();
      items[(to + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      // (the menu, not the ticket under it)
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") close(false);
  };

  const busy = status === "busy";
  const Icon = said ? (said.ok ? Check : AlertCircle) : busy ? Loader2 : Share2;
  return (
    <div className="tkshare" ref={root}>
      <button
        ref={button}
        type="button"
        className="tkshare-btn"
        onClick={press}
        aria-haspopup={native && onPhone() ? undefined : build || native ? "menu" : undefined}
        aria-expanded={menu ? menu === "open" : undefined}
        aria-busy={busy || undefined}
        data-said={said ? (said.ok ? "ok" : "error") : undefined}
        title={said && !said.ok ? copyFailed.hint : undefined}
      >
        <Icon className={busy && !said ? "is-turning" : undefined} aria-hidden="true" />
        <span>{said?.label ?? label}</span>
      </button>
      {menu && (
        <div ref={list} className={`tkshare-menu${menu === "closing" ? " is-closing" : ""}`} role="menu" aria-label={label} onKeyDown={onKeys}>
          {build && (
            <button type="button" role="menuitem" tabIndex={-1} data-act="image" onClick={pick(image.run)}>
              <ImageDown aria-hidden="true" />
              <span>{w.saveImage}</span>
            </button>
          )}
          <button type="button" role="menuitem" tabIndex={-1} data-act="copy" onClick={pick(() => { void copyText(); })}>
            <Copy aria-hidden="true" />
            <span>{w.copyText}</span>
          </button>
          {native && (
            <button type="button" role="menuitem" tabIndex={-1} data-act="share" onClick={pick(() => { void shareText(); })}>
              <Send aria-hidden="true" />
              <span>{w.otherApp}</span>
            </button>
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite" aria-atomic="true">{said?.label ?? ""}</p>
    </div>
  );
}
