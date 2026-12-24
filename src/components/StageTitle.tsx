import { type CSSProperties, type FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil } from "lucide-react";
import { titleEm, titleHalfEm } from "@/lib/titleWidth";
import type { GuideWords } from "@/i18n/guideWords";

/** Before the first paint in the browser; a plain effect where the page is written. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MOST = 80;

/**
 * The title of the draw, written where it is read: above the wheel, in the place of the
 * page's own title. (It was a field among the options, and its words came out small, under
 * the wheel: two places for one thing.) A click on the title makes it a field, its words
 * selected as when a file is renamed; Enter, "OK" or a click elsewhere keep what is
 * written, Escape gives it up; emptied, the page's title comes back.
 *
 * The page's h1 stays in the page, word for word, for whoever reads the page without its
 * looks: it is only taken off the screen while the visitor's title stands there
 * (styles/home-stage.css, [data-titled]).
 */
export function StageTitle({ title, onChange, words, disabled }: { title: string; onChange: (title: string) => void; words: GuideWords; disabled: boolean }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const own = useRef("");
  const field = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const writing = draft !== null;

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".stage-band > .stage-title");
    const h1 = el?.querySelector<HTMLElement>(".home-h1-main") ?? el?.querySelector<HTMLElement>("h1");
    if (!el || !h1) return;
    own.current = (h1.textContent ?? "").replace(/\s+/g, " ").trim();
    // Where the words of the page's title are (the title's box is as wide as the stage): the
    // button lies over them, and its pencil stands after the last one, on that word's line.
    const measure = () => {
      if (el.hasAttribute("data-titled")) return;
      const range = document.createRange();
      range.selectNodeContents(h1);
      const words = Array.from(range.getClientRects()).filter((r) => r.width > 1);
      if (words.length === 0) return;
      const box = el.getBoundingClientRect();
      const rtl = getComputedStyle(el).direction === "rtl";
      const last = words[words.length - 1];
      const left = Math.min(...words.map((r) => r.left)), right = Math.max(...words.map((r) => r.right));
      const top = Math.min(...words.map((r) => r.top)), bottom = Math.max(...words.map((r) => r.bottom));
      const put = (name: string, px: number) => el.style.setProperty(name, `${Math.round(px * 100) / 100}px`);
      put("--h1-from", rtl ? box.right - right : left - box.left);
      put("--h1-to", rtl ? box.right - left : right - box.left);
      put("--h1-end", rtl ? box.right - last.left : last.right - box.left);
      put("--h1-top", top - box.top);
      put("--h1-high", bottom - top);
      put("--h1-last", (last.top + last.bottom) / 2 - top);
      put("--h1-tall", (el.querySelector("h1") ?? h1).getBoundingClientRect().height);
    };
    measure();
    setHost(el);
    if (typeof ResizeObserver !== "function") return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    watch.observe(h1);
    void document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, []);

  useBeforePaint(() => {
    host?.toggleAttribute("data-titled", writing || title !== "");
    document.documentElement.removeAttribute("data-own-title");
  }, [host, writing, title]);
  useBeforePaint(() => {
    if (writing) field.current?.select();
  }, [writing]);

  if (!host) return null;
  const close = (keep: boolean) => {
    if (draft === null) return;
    const text = draft.replace(/\s+/g, " ").trim();
    if (keep) onChange(text === own.current ? "" : text);
    setDraft(null);
    window.requestAnimationFrame(() => { if (document.activeElement === document.body) button.current?.focus({ preventScroll: true }); });
  };
  // (a long title is written smaller, on its one line; a very long one, or one on a phone, on
  // two, no wider than they need: the pencil stays beside them)
  const text = writing ? draft : title;
  const size = { "--st-em": Math.max(4, titleEm(text)), "--st-half": Math.max(4, titleHalfEm(text)) } as CSSProperties;

  return createPortal(
    writing ? (
      <form className="st-form" style={size} onSubmit={(e: FormEvent) => { e.preventDefault(); close(true); }}>
        <input
          ref={field}
          className="st-field"
          value={draft}
          maxLength={MOST}
          placeholder={own.current}
          aria-label={words.editTitle}
          enterKeyHint="done"
          autoComplete="off"
          spellCheck={false}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => close(true)}
          onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(false); } }}
        />
        {/* (pressed before the field is left: the press is what keeps the title) */}
        <button type="submit" className="st-ok" onMouseDown={(e) => e.preventDefault()}>OK</button>
      </form>
    ) : (
      <button
        ref={button}
        type="button"
        className={title ? "st-title is-own" : "st-title"}
        style={size}
        disabled={disabled}
        title={words.editTitle}
        aria-label={title ? `${words.editTitle}: ${title}` : words.editTitle}
        onClick={() => setDraft(title || own.current)}
      >
        {title && <span className="st-words" dir="auto">{title}</span>}
        <span className="st-pen"><Pencil aria-hidden="true" /><span>{words.edit}</span></span>
      </button>
    ),
    host,
  );
}
