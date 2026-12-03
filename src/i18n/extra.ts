// Interface texts of the added languages, read from i18n/ui/<code>.ts.
import type { ExtraUI } from './types';

const mods = import.meta.glob<{ default: ExtraUI }>('./ui/*.ts', { eager: true });
export const EXTRA_UI: Record<string, ExtraUI> = Object.fromEntries(
  Object.entries(mods).map(([path, m]) => [path.replace(/^.*\/([\w-]+)\.ts$/, '$1'), m.default]),
);
