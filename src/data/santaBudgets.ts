// Secret Santa: the amounts people set for the gift, as each page's readers
// write them. Quick picks under the budget field of the event details
// (components/SecretSantaIsland.tsx); the same steps price the gift ideas.
//
// France, the United States, the United Kingdom, Germany, Spain and Brazil
// come from what the first search results of December 2026 put in their
// titles ("à 5, 10, 15 et 20 €", "$10, $20 and $25 limits", "under £5, £10
// and £15", "bis 5, 10 und 20 Euro", "de 5, 10 y 20 euros", "até 30, 50 e
// 100 reais"). The other currencies are set around the amount each
// translator had given as the example of the budget field.

import type { SantaLang } from "@/i18n/secretSanta";

export const BUDGET_PICKS: Record<SantaLang, string[]> = {
  en: ["$10", "$15", "$20", "$25", "$50"],
  fr: ["5 €", "10 €", "15 €", "20 €", "30 €"],
  es: ["5 €", "10 €", "15 €", "20 €", "30 €"],
  pt: ["R$ 30", "R$ 50", "R$ 80", "R$ 100", "R$ 150"],
  de: ["5 €", "10 €", "15 €", "20 €", "30 €"],
  it: ["5 €", "10 €", "15 €", "20 €", "30 €"],
  nl: ["€ 5", "€ 10", "€ 15", "€ 20", "€ 25"],
  pl: ["20 zł", "30 zł", "50 zł", "70 zł", "100 zł"],
  tr: ["250 TL", "500 TL", "750 TL", "1000 TL", "1500 TL"],
  ru: ["500 ₽", "1 000 ₽", "1 500 ₽", "2 000 ₽", "3 000 ₽"],
  uk: ["200 грн", "300 грн", "500 грн", "700 грн", "1000 грн"],
  cs: ["100 Kč", "200 Kč", "300 Kč", "500 Kč", "1000 Kč"],
  sv: ["50 kr", "100 kr", "150 kr", "200 kr", "300 kr"],
  ro: ["30 de lei", "50 de lei", "100 de lei", "150 de lei", "200 de lei"],
};

/** English is read in several countries: pounds for a British browser, euros for an Irish one. */
const EN_REGIONS: Record<string, string[]> = {
  GB: ["£5", "£10", "£15", "£20", "£30"],
  IE: ["€5", "€10", "€15", "€20", "€30"],
};

/**
 * The quick picks of a page. `region`: the country of the browser's language
 * ("GB" of "en-GB"), read once the page runs in a browser; without it, the
 * page's own list (what the server writes).
 */
export function budgetPicks(lang: string, region?: string): string[] {
  if (lang === "en" && region && EN_REGIONS[region]) return EN_REGIONS[region];
  return BUDGET_PICKS[lang as SantaLang] ?? BUDGET_PICKS.en;
}

/** The first number written in a budget ("20 €", "$25", "1 000 ₽", "R$ 50" → 20, 25, 1000, 50), or null. */
export function budgetAmount(text: string | undefined): number | null {
  const m = /\d[\d\s  .,]*/.exec(text ?? "");
  if (!m) return null;
  // spaces and thin spaces group thousands; a comma or a dot followed by exactly three digits too
  let digits = m[0].replace(/[\s  ]/g, "").replace(/[.,](?=\d{3}(\D|$))/g, "");
  digits = digits.replace(",", ".");
  const n = parseFloat(digits);
  return Number.isFinite(n) && n > 0 ? n : null;
}
