// The game loads the cards of its language only, once the page is open: each
// file of ./decks becomes its own small script that the browser fetches when
// the game asks for it (and keeps in its cache for the next page that uses it,
// such as spin the bottle). A new language needs no change here.
import { flattenDecks, type TodDecks, type TodPrompt } from "./types";

// (one loader per file: Vite types a lazy glob as functions returning the module)
const FILES = import.meta.glob("./decks/*.ts") as Record<string, () => Promise<{ default: TodDecks }>>;

/** The cards of a language, English when it has none. */
export async function loadPrompts(lang: string): Promise<TodPrompt[]> {
  const file = FILES[`./decks/${lang}.ts`] ?? FILES["./decks/en.ts"];
  if (!file) return [];
  const mod = await file();
  return flattenDecks(mod.default);
}
