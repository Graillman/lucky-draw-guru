import { useEffect, useMemo, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import ImportListButton from "@/components/ImportListButton";
import {
  EMBED_CREDIT, EMBED_HOME, EMBED_LANGS, EMBED_LAUNCH, EMBED_MAX_ENTRIES, EMBED_ORIGIN,
  type EmbedLang, embedQuery, escapeHtml, isEmbedLang, parseNames,
} from "@/lib/embedWheel";
import { WORLD_NAMES } from "@/i18n/worldNames";

// Writes the code that puts a wheel on another site: an iframe of /embed with
// the list in its address, then a visible credit line. The credit line sits
// outside the iframe, in the host page itself, so it is a real link.

const SIZES = [
  { id: "s", label: "Small", width: "400", height: "520" },
  { id: "m", label: "Medium", width: "600", height: "680" },
  { id: "l", label: "Large", width: "800", height: "760" },
  { id: "full", label: "Full width", width: "100%", height: "720" },
] as const;
type Size = (typeof SIZES)[number];

const LANG_NAMES: Record<EmbedLang, string> = {
  en: "English", fr: "Français", es: "Español", pt: "Português", de: "Deutsch", it: "Italiano",
};

// (the site's example names, i18n/worldNames.ts)
const EXAMPLE = WORLD_NAMES.join("\n");
// Past this length some platforms cut the address: the list should be shorter.
const MAX_ADDRESS = 8000;

const EmbedBuilderIsland = () => {
  const [text, setText] = useState(EXAMPLE);
  const [title, setTitle] = useState("");
  const [lang, setLang] = useState<EmbedLang>("en");
  const [back, setBack] = useState<"light" | "dark" | "clear">("light");
  const dark = back === "dark";
  const clear = back === "clear";
  const [size, setSize] = useState<Size>(SIZES[1]);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  // A wheel sent from another page of the site (?names=…&title=…&lang=…) is
  // loaded here once the page is on screen.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const names = parseNames(params.get("names") ?? "");
    if (names.length >= 2) setText(names.join("\n"));
    const t = params.get("title");
    if (t) setTitle(t.trim().slice(0, 60));
    const l = params.get("lang");
    if (isEmbedLang(l)) setLang(l);
  }, []);

  const names = useMemo(() => parseNames(text), [text]);
  const cleanTitle = title.trim().slice(0, 60);
  const query = embedQuery(names, cleanTitle, lang, dark, clear);
  const address = `${EMBED_ORIGIN}/embed?${query}`;
  const tooFew = names.length < 2;
  const tooLong = address.length > MAX_ADDRESS;

  // The preview reloads a moment after typing stops, not on every key.
  const [previewQuery, setPreviewQuery] = useState(query);
  useEffect(() => {
    const id = window.setTimeout(() => setPreviewQuery(query), 450);
    return () => window.clearTimeout(id);
  }, [query]);

  const frameTitle = cleanTitle || EMBED_LAUNCH[lang];
  const code =
    `<iframe src="${escapeHtml(address)}" width="${size.width}" height="${size.height}" ` +
    `style="border:0;border-radius:12px;max-width:100%" title="${escapeHtml(frameTitle)}" loading="lazy"></iframe>\n` +
    `<p style="margin:6px 0 0;font:13px/1.4 system-ui,sans-serif">${EMBED_CREDIT[lang]} ` +
    `<a href="${EMBED_ORIGIN}${EMBED_HOME[lang]}">Real Wheel Picker</a></p>`;

  const copy = async (what: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(what === "code" ? code : address);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  const blocked = tooFew || tooLong;

  return (
    <div className="tool-grid embed-builder">
      <div className="tool-wheel">
        {tooFew ? (
          <p className="embed-preview embed-preview-empty" style={{ height: `${size.height}px` }}>
            Add at least 2 names to see the wheel.
          </p>
        ) : (
          <iframe
            key={previewQuery}
            src={`/embed?${previewQuery}`}
            title="Preview of the wheel as your visitors will see it"
            className={`embed-preview ${clear ? "is-clear" : ""}`}
            style={{
              width: size.width === "100%" ? "100%" : `min(100%, ${size.width}px)`,
              height: `${size.height}px`,
            }}
          />
        )}
      </div>

      <div className="tool-panel">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="embed-names" className="opt-label">Names, one per line</label>
            <ImportListButton onImport={(entries) => setText(entries.map((e) => e.pseudo).join("\n"))} label="Import" title="Import a file (CSV, TXT, Excel)" />
          </div>
          <textarea
            id="embed-names"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            spellCheck={false}
            aria-describedby="embed-names-help"
            className="mt-1.5 w-full rounded-[10px] border border-border bg-background px-3 py-2 text-[15px] leading-6 text-foreground"
          />
          <p id="embed-names-help" className="mt-1 text-xs text-muted-foreground" aria-live="polite">
            {tooFew
              ? "Add at least 2 names."
              : tooLong
                ? "This list is too long to fit in a link. Shorten the names or remove some."
                : `${names.length} ${names.length === 1 ? "name" : "names"}, up to ${EMBED_MAX_ENTRIES}. Visitors spin the wheel; only you can change the list.`}
          </p>
        </div>

        <div className="opt-list">
          <div className="opt-row">
            <label htmlFor="embed-title" className="opt-label">Title</label>
            <input
              id="embed-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={60}
              placeholder="Optional"
              className="opt-input"
            />
          </div>
          <div className="opt-row">
            <label htmlFor="embed-lang" className="opt-label">Language</label>
            <select
              id="embed-lang"
              value={lang}
              onChange={(e) => isEmbedLang(e.target.value) && setLang(e.target.value)}
              className="opt-input"
            >
              {EMBED_LANGS.map((l) => (
                <option key={l} value={l}>{LANG_NAMES[l]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="seg" role="radiogroup" aria-label="Background">
          {([["light", "Light"], ["dark", "Dark"], ["clear", "Transparent"]] as const).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={back === v}
              onClick={() => setBack(v)}
              className={`seg-item ${back === v ? "is-active" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
        {clear && (
          <p className="text-xs leading-5 text-muted-foreground">
            For a stream: in OBS or Streamlabs, add a <strong className="text-foreground">Browser</strong> source and paste the link (Copy the link). The wheel shows over your scene with nothing behind it; use the source’s <strong className="text-foreground">Interact</strong> window to spin.
          </p>
        )}

        <div className="seg" role="radiogroup" aria-label="Size">
          {SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={size.id === s.id}
              onClick={() => setSize(s)}
              className={`seg-item ${size.id === s.id ? "is-active" : ""}`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div>
          <p className="opt-label" id="embed-code-label">Code to paste</p>
          <pre className="embed-code mt-1.5" aria-labelledby="embed-code-label" tabIndex={0}>{code}</pre>
          <div className="embed-copy">
            <button type="button" onClick={() => copy("code")} disabled={blocked} className="ticket-btn ticket-btn-solid">
              {copied === "code" ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copied === "code" ? "Code copied" : "Copy the code"}
            </button>
            <button type="button" onClick={() => copy("link")} disabled={blocked} className="ticket-btn">
              {copied === "link" ? "Link copied" : "Copy the link"}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Notion and Google Sites ask for a link rather than code: copy the link.{" "}
            {!blocked && (
              <a href={address} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-2">
                Open the wheel in a new tab
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </p>
          <p className="sr-only" aria-live="polite">{copied === "code" ? "Code copied" : copied === "link" ? "Link copied" : ""}</p>
        </div>
      </div>
    </div>
  );
};

export default EmbedBuilderIsland;
