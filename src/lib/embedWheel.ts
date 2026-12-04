// Shared by the wheel other sites show in a frame (/embed) and by the page that
// writes the code to paste (/spin-wheel-widget). Kept apart from both so the
// builder does not load the wheel to write an address.

export const EMBED_LANGS = ["en", "fr", "es", "pt", "de", "it"] as const;
export type EmbedLang = (typeof EMBED_LANGS)[number];

export const EMBED_MAX_ENTRIES = 200;
export const EMBED_MAX_LENGTH = 60;

export const EMBED_ORIGIN = "https://realwheelpicker.com";

/** Where the credit link leads: the tool's home in the wheel's language. */
export const EMBED_HOME: Record<EmbedLang, string> = {
  en: "/", fr: "/tirage-au-sort", es: "/sorteo-online", pt: "/sorteio-online", de: "/zufallsgenerator", it: "/sorteggio-online",
};

/** Words before the "Real Wheel Picker" link, under the frame and inside it. */
export const EMBED_CREDIT: Record<EmbedLang, string> = {
  en: "Wheel by", fr: "Roue par", es: "Ruleta de", pt: "Roleta por", de: "Rad von", it: "Ruota di",
};

export const EMBED_LAUNCH: Record<EmbedLang, string> = {
  en: "Spin the wheel", fr: "Lancer la roue", es: "Girar la ruleta", pt: "Girar a roleta", de: "Rad drehen", it: "Gira la ruota",
};

export function isEmbedLang(value: string | null): value is EmbedLang {
  return value !== null && (EMBED_LANGS as readonly string[]).includes(value);
}

/** One name per line when there are line breaks, otherwise names separated by commas. */
export function parseNames(raw: string): string[] {
  return (raw.includes("\n") ? raw.split(/\r?\n/) : raw.split(","))
    .map((n) => n.trim().slice(0, EMBED_MAX_LENGTH))
    .filter(Boolean)
    .slice(0, EMBED_MAX_ENTRIES);
}

/**
 * Query string of an embedded wheel. Names are joined with commas, which keeps
 * the link short and readable; with line breaks instead when a name contains a
 * comma ("Smith, Anna"), so that it stays one name.
 */
export function embedQuery(names: string[], title: string, lang: EmbedLang, dark: boolean, clear = false): string {
  const enc = (s: string) => encodeURIComponent(s).replace(/%20/g, "+");
  const sep = names.some((n) => n.includes(",")) ? "%0A" : ",";
  const parts = [`names=${names.map(enc).join(sep)}`];
  if (title) parts.push(`title=${enc(title)}`);
  if (lang !== "en") parts.push(`lang=${lang}`);
  // A wheel over a video (stream overlay) has no background of its own.
  if (clear) parts.push("bg=transparent");
  else if (dark) parts.push("theme=dark");
  return parts.join("&");
}

/** Escapes text placed inside an HTML attribute or element of the code to paste. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
