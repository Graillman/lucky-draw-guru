// Test stand-in for i18n/extra.ts (which uses import.meta.glob): the same table, with static imports.
import ar from '@/i18n/ui/ar';
import cs from '@/i18n/ui/cs';
import hi from '@/i18n/ui/hi';
import id_ from '@/i18n/ui/id';
import ja from '@/i18n/ui/ja';
import ko from '@/i18n/ui/ko';
import nl from '@/i18n/ui/nl';
import pl from '@/i18n/ui/pl';
import ro from '@/i18n/ui/ro';
import ru from '@/i18n/ui/ru';
import sv from '@/i18n/ui/sv';
import th from '@/i18n/ui/th';
import tr from '@/i18n/ui/tr';
import uk from '@/i18n/ui/uk';
import vi from '@/i18n/ui/vi';
import zh from '@/i18n/ui/zh';
export const EXTRA_UI: Record<string, any> = { ar: ar, cs: cs, hi: hi, id: id_, ja: ja, ko: ko, nl: nl, pl: pl, ro: ro, ru: ru, sv: sv, th: th, tr: tr, uk: uk, vi: vi, zh: zh };
export const EXTRA_LANGS: any[] = [];
