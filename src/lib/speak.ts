import { LANG_META, isSiteLang } from "@/i18n/langs";

/**
 * Reads a winner's name aloud with the browser's own voice (Web Speech API),
 * in the page's language. Nothing is sent anywhere by the site. Silent where
 * the browser has no voices.
 */
export function speakName(text: string, lang: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = isSiteLang(lang) ? LANG_META[lang].locale.replace("_", "-") : "en-US";
    u.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch { /* no voice */ }
}
