// The invitation written on the wheel around its hub, in the site's 22
// languages: a line above the hub ("Click to spin" with a mouse, "Tap to
// spin" on a touch screen) and, where the page has the keys, a smaller line
// below it ("or Ctrl+↵"). Short on purpose: each line follows an arc of the
// wheel (SpinningWheel measures and fits it).

export interface SpinInvite {
  /** Above the hub, with a mouse or a trackpad. */
  click: string;
  /** Above the hub, on a touch screen. */
  tap: string;
  /** Below the hub: `{keys}` is the page's shortcut, "Ctrl+Enter" (⌘ on a Mac). */
  keys: string;
  /** What the Enter key is called on that language's keyboards, when it is not "Enter". */
  enter?: string;
  /** What the Ctrl key is called there, when it is not "Ctrl". */
  ctrl?: string;
}

export const SPIN_INVITE: Record<string, SpinInvite> = {
  en: { click: "Click to spin", tap: "Tap to spin", keys: "or press {keys}" },
  fr: { click: "Cliquez pour lancer", tap: "Appuyez pour lancer", keys: "ou {keys}", enter: "Entrée" },
  es: { click: "Haz clic para girar", tap: "Toca para girar", keys: "o pulsa {keys}", enter: "Intro" },
  pt: { click: "Clique para girar", tap: "Toque para girar", keys: "ou aperte {keys}" },
  de: { click: "Klicken zum Drehen", tap: "Tippen zum Drehen", keys: "oder {keys}", ctrl: "Strg" },
  it: { click: "Clicca per girare", tap: "Tocca per girare", keys: "o premi {keys}", enter: "Invio" },
  ja: { click: "クリックで回す", tap: "タップで回す", keys: "または {keys}" },
  ko: { click: "클릭해서 돌리기", tap: "탭해서 돌리기", keys: "또는 {keys}" },
  zh: { click: "点击转动", tap: "点击转动", keys: "或按 {keys}" },
  ru: { click: "Нажмите, чтобы крутить", tap: "Нажмите, чтобы крутить", keys: "или {keys}" },
  uk: { click: "Натисніть, щоб крутити", tap: "Натисніть, щоб крутити", keys: "або {keys}" },
  pl: { click: "Kliknij i zakręć", tap: "Dotknij i zakręć", keys: "lub {keys}" },
  tr: { click: "Çevirmek için tıkla", tap: "Çevirmek için dokun", keys: "veya {keys}" },
  nl: { click: "Klik om te draaien", tap: "Tik om te draaien", keys: "of {keys}" },
  id: { click: "Klik untuk memutar", tap: "Ketuk untuk memutar", keys: "atau tekan {keys}" },
  vi: { click: "Nhấp để quay", tap: "Chạm để quay", keys: "hoặc nhấn {keys}" },
  ar: { click: "انقر للتدوير", tap: "اضغط للتدوير", keys: "أو {keys}" },
  th: { click: "คลิกเพื่อหมุน", tap: "แตะเพื่อหมุน", keys: "หรือกด {keys}" },
  hi: { click: "क्लिक करके घुमाएँ", tap: "टैप करके घुमाएँ", keys: "या {keys}" },
  sv: { click: "Klicka för att snurra", tap: "Tryck för att snurra", keys: "eller {keys}" },
  cs: { click: "Klikněte a roztočte", tap: "Klepněte a roztočte", keys: "nebo {keys}" },
  ro: { click: "Apasă ca să învârți", tap: "Atinge ca să învârți", keys: "sau {keys}" },
};
