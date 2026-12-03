// Page texts of the added languages, read from i18n/pages/<code>.ts (server side only).
import type { LocalePage } from '../types';

const mods = import.meta.glob<{ default: LocalePage }>('./*.ts', { eager: true });
export const LOCALE_PAGES: Record<string, LocalePage> = Object.fromEntries(
  Object.entries(mods)
    .filter(([path]) => !path.endsWith('/index.ts'))
    .map(([path, m]) => [path.replace(/^.*\/([\w-]+)\.ts$/, '$1'), m.default]),
);
