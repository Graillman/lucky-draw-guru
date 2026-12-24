import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronRight, Copy, Ellipsis, Mail, MessageSquare, Share2, Users, X } from "lucide-react";
import { BrandIcon, BRAND_COLOR, type Brand } from "@/components/share/brandIcons";
import { shareWords } from "@/i18n/share";
import { leanWords } from "@/i18n/leanWords";
import { createShareLink, type ShareEntry } from "@/lib/shareLinks";

// The share window of every wheel: one short link (with a preview in chat
// apps) and the places people actually send a wheel to. The link is made when
// the window opens: opening it is the visitor asking to share, and a link
// ready at once lets each button open its app straight away (a window opened
// after waiting for the network is blocked as a pop-up).
//
// A native <dialog>: focus kept inside, Escape closes it, the page behind is
// inert, and the focus goes back to the button that opened it.

type Target =
  | { id: Brand | "linkedin" | "teams" | "email" | "sms"; name: string; href: (url: string, text: string) => string }
  | { id: "discord"; name: string };

const enc = encodeURIComponent;

// "short": the short link (a copy of the list kept on the server, a preview in
// chat apps). "local": the link that carries the wheel itself and stores
// nothing. Someone who once chooses the second keeps it: the window then stores
// nothing when it opens, until they ask for a short link again.
const MODE_KEY = "rwp:share-mode";
type Mode = "short" | "local";
function savedMode(): Mode {
  try { return localStorage.getItem(MODE_KEY) === "local" ? "local" : "short"; } catch { return "short"; }
}
function saveMode(m: Mode) {
  try { localStorage.setItem(MODE_KEY, m); } catch { /* private mode */ }
}

const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

function targetsFor(lang: string, words: ReturnType<typeof shareWords>, touch: boolean, native: boolean): Target[] {
  const all: Record<string, Target> = {
    whatsapp: { id: "whatsapp", name: "WhatsApp", href: (u, t) => `https://wa.me/?text=${enc(`${t} ${u}`)}` },
    discord: { id: "discord", name: "Discord" },
    telegram: { id: "telegram", name: "Telegram", href: (u, t) => `https://t.me/share/url?url=${enc(u)}&text=${enc(t)}` },
    facebook: { id: "facebook", name: "Facebook", href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}` },
    x: { id: "x", name: "X", href: (u, t) => `https://x.com/intent/post?text=${enc(t)}&url=${enc(u)}` },
    reddit: { id: "reddit", name: "Reddit", href: (u, t) => `https://www.reddit.com/submit?url=${enc(u)}&title=${enc(t)}` },
    email: { id: "email", name: words.email, href: (u, t) => `mailto:?subject=${enc(t)}&body=${enc(`${t}\n${u}`)}` },
    sms: { id: "sms", name: words.sms, href: (u, t) => `sms:?&body=${enc(`${t} ${u}`)}` },
    classroom: { id: "classroom", name: "Classroom", href: (u, t) => `https://classroom.google.com/share?url=${enc(u)}&title=${enc(t)}` },
    teams: { id: "teams", name: "Teams", href: (u, t) => `https://teams.microsoft.com/share?href=${enc(u)}&msgText=${enc(t)}` },
    bluesky: { id: "bluesky", name: "Bluesky", href: (u, t) => `https://bsky.app/intent/compose?text=${enc(`${t} ${u}`)}` },
    threads: { id: "threads", name: "Threads", href: (u, t) => `https://www.threads.net/intent/post?text=${enc(`${t} ${u}`)}` },
    linkedin: { id: "linkedin", name: "LinkedIn", href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}` },
    vk: { id: "vk", name: "VK", href: (u, t) => `https://vk.com/share.php?url=${enc(u)}&title=${enc(t)}` },
    line: { id: "line", name: "LINE", href: (u, t) => `https://social-plugins.line.me/lineit/share?url=${enc(u)}&text=${enc(t)}` },
    weibo: { id: "weibo", name: "微博", href: (u, t) => `https://service.weibo.com/share/share.php?url=${enc(u)}&title=${enc(t)}` },
  };
  // Twelve tiles, so the grid stays four by three: the apps of each country
  // first. On a phone, SMS and the phone's own share sheet (when it has one)
  // take the places of Teams and LinkedIn, which are used from a computer.
  const lists: Record<string, string[]> = {
    ru: ["telegram", "whatsapp", "vk", "discord", "x", "facebook", "email", "classroom", "teams", "bluesky", "reddit", "linkedin"],
    ja: ["line", "x", "discord", "whatsapp", "facebook", "telegram", "email", "classroom", "teams", "bluesky", "threads", "linkedin"],
    zh: ["weibo", "discord", "telegram", "x", "whatsapp", "reddit", "email", "classroom", "teams", "bluesky", "threads", "linkedin"],
  };
  const list = lists[lang === "uk" ? "ru" : lang === "th" ? "ja" : lang]
    ?? ["whatsapp", "discord", "telegram", "facebook", "x", "reddit", "email", "classroom", "teams", "bluesky", "threads", "linkedin"];
  const ids = touch
    ? list.filter((id) => id !== "teams" && (id !== "linkedin" || !native)).flatMap((id) => (id === "email" ? ["email", "sms"] : [id]))
    : list;
  return ids.map((id) => all[id]).filter(Boolean);
}

function Glyph({ id }: { id: Target["id"] }) {
  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" fill="#0A66C2">
        <path d={LINKEDIN_PATH} />
      </svg>
    );
  }
  if (id === "teams") return <Users style={{ color: "#6264A7" }} aria-hidden="true" />;
  if (id === "email") return <Mail aria-hidden="true" />;
  if (id === "sms") return <MessageSquare aria-hidden="true" />;
  // Black logos follow the text colour, so they stay visible in dark mode.
  return <BrandIcon brand={id} mono={BRAND_COLOR[id] === "#000000"} />;
}

async function copyText(text: string, input: HTMLInputElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page without clipboard permission: select and copy.
    if (!input) return false;
    input.focus();
    input.select();
    try { return document.execCommand("copy"); } catch { return false; }
  }
}

/** Another way to send the wheel (its video, its code for a site…), a row at the foot of the window. */
export interface ShareDoor {
  id: string;
  icon: ReactNode;
  label: string;
  hint: string;
  disabled?: boolean;
  /** A page (opened beside this one), or what the row does. */
  href?: string;
  onClick?: () => void;
}
/** With doors, the window shows this many apps, and the rest behind "More". */
const FEW = 4;

export interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  lang: string;
  /** Title of the draw, if any: it goes in the message and the preview. */
  title?: string;
  entries: ShareEntry[];
  /** Saved with the wheel: the page path ("p") and its look. */
  settings?: Record<string, unknown>;
  /** The link that carries the names itself (nothing saved): used when the short link cannot be made. */
  fallbackUrl: string;
  /** Where the page can publish to the gallery, its way to start (a confirmation first). */
  onPublish?: () => void;
  /** The home: the other ways to send the wheel are in this window too, and the apps are fewer at first. */
  doors?: ShareDoor[];
}

export default function ShareDialog({ open, onClose, lang, title, entries, settings, fallbackUrl, onPublish, doors }: ShareDialogProps) {
  const w = shareWords(lang);
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState<"short" | "long" | null>(null);
  const [said, setSaid] = useState("");
  const [canNative, setCanNative] = useState(false);
  const [touch, setTouch] = useState(false);
  // The window is only rendered in the browser (never on the server), so storage can be read here.
  const [mode, setMode] = useState<Mode>(savedMode);
  const [allApps, setAllApps] = useState(false);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setTouch(typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches);
  }, []);

  // Open and close the native dialog with the prop.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // The link, made each time the window opens (the same wheel gives the same link),
  // or the link that stores nothing for someone who chose it.
  const key = useMemo(() => JSON.stringify([title ?? "", entries, settings ?? {}, lang]), [title, entries, settings, lang]);
  useEffect(() => {
    setCopied(null);
    setSaid("");
  }, [open, key]);
  useEffect(() => {
    if (!open) return;
    let alive = true;
    setFailed(false);
    if (mode === "local") { setUrl(fallbackUrl); return; }
    setUrl(null);
    createShareLink({ title, entries, settings, lang }).then((u) => {
      if (!alive) return;
      if (u) setUrl(u);
      else { setUrl(fallbackUrl); setFailed(true); }
    });
    return () => { alive = false; };
  }, [open, key, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseMode = (m: Mode) => { saveMode(m); setMode(m); };

  // Closing goes through the dialog itself, so the focus goes back to the
  // button that opened it before the parent takes the window away.
  const close = useCallback(() => {
    const d = ref.current;
    if (d?.open) d.close();
    else onClose();
  }, [onClose]);

  const text = w.spin((title ?? "").trim());
  const ready = url !== null;

  const copy = useCallback(async (which: "short" | "long") => {
    const value = which === "short" ? url : fallbackUrl;
    if (!value) return;
    if (await copyText(value, which === "short" ? inputRef.current : null)) {
      setCopied(which);
      window.setTimeout(() => setCopied((c) => (c === which ? null : c)), 2200);
    }
  }, [url, fallbackUrl]);

  const discord = useCallback(async () => {
    if (!url) return;
    if (await copyText(url, inputRef.current)) setSaid(w.discord);
  }, [url, w.discord]);

  const native = useCallback(async () => {
    if (!url) return;
    try { await navigator.share({ title: text, text, url }); } catch { /* cancelled */ }
  }, [url, text]);

  const apps = targetsFor(lang, w, touch, canNative);
  const few = !!doors && !allApps;

  return (
    <dialog
      ref={ref}
      className={doors ? "share-dlg is-lean" : "share-dlg"}
      aria-labelledby="share-dlg-title"
      onClose={onClose}
      // A click on the backdrop (outside the window's box) closes it.
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <div className="share-dlg-body">
        <div className="share-dlg-head">
          <h2 id="share-dlg-title">{w.title}</h2>
          <button type="button" className="share-dlg-x" onClick={close} aria-label={w.close} title={w.close}>
            <X aria-hidden="true" />
          </button>
        </div>

        <label className="share-dlg-label" htmlFor="share-dlg-link">{w.link}</label>
        <div className="share-dlg-link">
          <input
            id="share-dlg-link"
            ref={inputRef}
            readOnly
            value={url ?? ""}
            placeholder={w.creating}
            aria-busy={!ready}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className="share-dlg-copy" onClick={() => copy("short")} disabled={!ready}>
            {copied === "short" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span>{copied === "short" ? w.copied : w.copy}</span>
          </button>
        </div>
        <p className="share-dlg-note">{failed ? w.failed : mode === "local" ? w.longHint : w.note}</p>

        <ul className={`share-dlg-grid${few ? " is-few" : ""}`}>
          {(few ? apps.slice(0, FEW) : apps).map((t) => (
            <li key={t.id}>
              {"href" in t ? (
                <a
                  className="share-dlg-app"
                  href={ready ? t.href(url!, text) : undefined}
                  aria-disabled={!ready}
                  target={t.id === "email" || t.id === "sms" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={(e) => { if (!ready) e.preventDefault(); }}
                >
                  <span className="share-dlg-icon"><Glyph id={t.id} /></span>
                  <span>{t.name}</span>
                </a>
              ) : (
                <button type="button" className="share-dlg-app" onClick={discord} disabled={!ready}>
                  <span className="share-dlg-icon"><Glyph id={t.id} /></span>
                  <span>{t.name}</span>
                </button>
              )}
            </li>
          ))}
          {/* The rest: the phone's own share sheet when it has one, else the other apps. */}
          {few && (
            <li>
              <button type="button" className="share-dlg-app" onClick={canNative && touch ? native : () => setAllApps(true)} disabled={canNative && touch && !ready}>
                <span className="share-dlg-icon"><Ellipsis aria-hidden="true" /></span>
                <span>{leanWords(lang).more}</span>
              </button>
            </li>
          )}
          {!doors && canNative && touch && (
            <li>
              <button type="button" className="share-dlg-app" onClick={native} disabled={!ready}>
                <span className="share-dlg-icon"><Share2 aria-hidden="true" /></span>
                <span>{w.more}</span>
              </button>
            </li>
          )}
        </ul>
        <p className="share-dlg-said" role="status" aria-live="polite">{said}</p>

        {!failed && mode === "short" && (
          <div className="share-dlg-long">
            <button
              type="button"
              onClick={async () => {
                // The link that stores nothing takes the field's place, already copied.
                chooseMode("local");
                if (await copyText(fallbackUrl, null)) {
                  setCopied("short");
                  window.setTimeout(() => setCopied((c) => (c === "short" ? null : c)), 2200);
                }
              }}
            >
              {copied === "long" ? w.copied : w.longLink}
            </button>
            <span>{w.longHint}</span>
          </div>
        )}
        {mode === "local" && (
          <div className="share-dlg-long">
            <button type="button" onClick={() => chooseMode("short")}>{w.makeShort}</button>
            <span>{w.note}</span>
          </div>
        )}
        {doors && doors.length > 0 && (
          <ul className="share-dlg-doors">
            {doors.map((d) => {
              const inside = (
                <>
                  <span className="pn-chip" data-act={d.id} aria-hidden="true">{d.icon}</span>
                  <span className="share-dlg-door-text"><b>{d.label}</b><span>{d.hint}</span></span>
                  <ChevronRight className="share-dlg-door-go" aria-hidden="true" />
                </>
              );
              return (
                <li key={d.id}>
                  {d.href
                    ? <a className="share-dlg-door" data-act={d.id} href={d.href} target="_blank" rel="noopener">{inside}</a>
                    : <button type="button" className="share-dlg-door" data-act={d.id} onClick={d.onClick} disabled={d.disabled}>{inside}</button>}
                </li>
              );
            })}
          </ul>
        )}
        {onPublish && (
          <div className="share-dlg-long">
            <button type="button" onClick={onPublish}>{w.gallery}</button>
            <span>{w.galleryHint}</span>
          </div>
        )}
      </div>
    </dialog>
  );
}
