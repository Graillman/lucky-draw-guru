import { useCallback, useEffect, useRef, useState } from "react";
import type { SantaStrings } from "@/i18n/secretSanta";

// The gift tag of a participant, made and printed in the browser: "For" and
// the name they drew, a line to the person (taken from the page's "what to
// write" list, or their own), and the signature of a Secret Santa. Printed,
// it keeps the secret that handwriting would give away. The sheet holds four
// tags to cut out (one per gift, or a spare); nothing leaves the browser.

interface Props {
  /** The name drawn. */
  to: string;
  /** Lines to choose from (the page's card lines, in its language). */
  lines: string[];
  t: SantaStrings;
  onClose: () => void;
}

const LINE_MAX = 120;

function Tag({ to, line, t }: { to: string; line: string; t: SantaStrings }) {
  return (
    <div className="xm-tag">
      <span className="xm-tag-hole" aria-hidden="true" />
      <p className="xm-tag-to"><span>{t.tagFor}</span>{to}</p>
      {line.trim() && <p className="xm-tag-line">{line.trim()}</p>}
      <p className="xm-tag-from"><span>{t.tagFromLabel}</span>{t.tagFrom()}</p>
    </div>
  );
}

export default function GiftTag({ to, lines, t, onClose }: Props) {
  const choices = lines.filter((l) => l.trim());
  const [k, setK] = useState(0);
  const [line, setLine] = useState(choices[0] ?? "");
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { titleRef.current?.focus({ preventScroll: false }); }, []);

  const another = useCallback(() => {
    if (!choices.length) return;
    const next = (k + 1) % choices.length;
    setK(next);
    setLine(choices[next]);
  }, [choices, k]);

  const print = useCallback(() => {
    // Only the sheet of tags on paper (see .print-tag in santa-extra.css).
    const root = document.documentElement;
    root.classList.add("print-tag");
    const off = () => {
      root.classList.remove("print-tag");
      window.removeEventListener("afterprint", off);
    };
    window.addEventListener("afterprint", off);
    window.print();
    window.setTimeout(off, 1000);
  }, []);

  return (
    <div className="santa-tagmaker">
      <header className="santa-rv-head">
        <p className="santa-kicker">{t.rvKicker}</p>
        <h2 ref={titleRef} tabIndex={-1} className="santa-rv-title">{t.tagTitle}</h2>
      </header>

      <div className="santa-tag-preview">
        <Tag to={to} line={line} t={t} />
      </div>

      <div className="santa-tag-edit">
        <label htmlFor="santa-tag-line" className="santa-label">{t.tagLine}</label>
        <textarea
          id="santa-tag-line"
          className="santa-input"
          rows={2}
          maxLength={LINE_MAX}
          value={line}
          onChange={(e) => setLine(e.target.value)}
        />
        {choices.length > 1 && (
          <button type="button" className="santa-btn" onClick={another}>{t.tagAnother}</button>
        )}
      </div>

      <div className="santa-rv-foot">
        <button type="button" className="btn-launch" onClick={print}>{t.tagPrint}</button>
        <p className="santa-fine">{t.tagHint}</p>
        <button type="button" className="santa-link" onClick={onClose}>{t.tagBack}</button>
      </div>

      {/* What goes on paper: four tags to cut out. */}
      <div className="santa-tagsheet" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <div key={i} className="xm-tag-cut"><Tag to={to} line={line} t={t} /></div>)}
      </div>
    </div>
  );
}
