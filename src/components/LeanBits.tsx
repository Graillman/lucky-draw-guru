import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

// Small parts of the home's panel (HomepageIsland, styles/panel.css): a sentence
// with its key words in bold, the pill that glides from one choice to the next,
// and the row of an option with its icon on a chip of the wheel's paint.

/** Before the first paint in the browser; a plain effect where the page is written. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** `text` with the words of `bold` in <b>. The sentence is the same for a screen reader. */
export function Strong({ text, bold }: { text: string; bold: string[] }) {
  const parts: ReactNode[] = [];
  let rest = text;
  bold.forEach((word, i) => {
    const at = rest.indexOf(word);
    if (at < 0) return;
    parts.push(rest.slice(0, at), <b key={i}>{word}</b>);
    rest = rest.slice(at + word.length);
  });
  return <>{parts}{rest}</>;
}

/**
 * The pill under the chosen item of a row (tabs, a choice of two): it glides to
 * the next one, its front edge first, its back edge after. The row is
 * `position: relative`; its chosen item says aria-selected or aria-checked. Until
 * this has run, the item wears the pill itself (the page as it is written).
 * `chosen`: what is chosen, and anything that moves the items (a tab that comes).
 */
export function useGlide<T extends HTMLElement = HTMLDivElement>(chosen: string) {
  const ref = useRef<T>(null);
  const last = useRef<{ left: number; right: number } | null>(null);
  useBeforePaint(() => {
    const row = ref.current;
    if (!row) return;
    const place = (moves: boolean) => {
      const on = row.querySelector<HTMLElement>('[aria-selected="true"], [aria-checked="true"]');
      if (!on || !on.offsetWidth) return;
      const left = on.offsetLeft;
      const right = row.clientWidth - left - on.offsetWidth;
      const was = last.current;
      if (was && was.left === left && was.right === right) return;
      row.dataset.glide = !moves || !was ? "still" : left > was.left ? "right" : "left";
      row.style.setProperty("--gl", `${left}px`);
      row.style.setProperty("--gr", `${right}px`);
      last.current = { left, right };
    };
    place(true);
    // (a new width, another font: the pill is put back under its item, with no movement)
    if (typeof ResizeObserver !== "function") return;
    const watch = new ResizeObserver(() => place(false));
    watch.observe(row);
    return () => watch.disconnect();
  }, [chosen]);
  return ref;
}

/** A choice between two or three words (radio buttons), its pill gliding. */
export function Choice<V extends string | boolean>({ value, options, onChange, labelledBy, disabled }: {
  value: V;
  options: readonly { value: V; label: string; title?: string }[];
  onChange: (value: V) => void;
  labelledBy: string;
  disabled?: boolean;
}) {
  const ref = useGlide(String(value));
  return (
    <div ref={ref} className="seg is-inline pn-glide" role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`seg-item${value === o.value ? " is-active" : ""}`}
          title={o.title}
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
