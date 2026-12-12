import { BASE_LANGS, EXTRA_LANGS, LANG_META } from "@/i18n/langs";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/contexts/LanguageContext";
import { Language, languageNames } from "@/lib/i18n";

// Every language of the site, from i18n/langs.ts. Flags come from flagcdn (real
// images: emoji flags do not render on Windows).
const languages = [...BASE_LANGS, ...EXTRA_LANGS] as Language[];
const flagSrc = (lang: Language) => `https://flagcdn.com/w20/${LANG_META[lang]?.flag ?? 'un'}.png`;

// The home page of each language: picking a language on a home page opens that
// language's home; elsewhere the interface is translated where it stands.

interface LanguageSelectorProps {
  mode?: "simple" | "advanced";
}

export function LanguageSelector({ mode = "simple" }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();

  // A language is a page, not a coat of paint: switching the interface alone
  // left the page's own text in its first language (half-translated pages).
  //  1. The page lists its versions (<link rel="alternate" hreflang>): go to
  //     the one in that language, keeping a shared wheel in the address.
  //  2. Otherwise, that language's home page, which is entirely in it.
  //  3. Only when there is neither does the interface switch in place.
  const handleSelect = (lang: Language) => {
    // A language picked here is the visitor's choice: the site's address opens
    // in it from now on (the script of pages/index.astro), and a page in
    // another language offers the version in this one (Layout.astro).
    try { localStorage.setItem('rwp:lang', lang); } catch { /* storage off */ }
    const norm = (p: string) => p.replace(/\/$/, '') || '/';
    const here = norm(window.location.pathname);
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'))
      .filter((l) => l.hreflang.toLowerCase() !== 'x-default');
    const match = links.find((l) => l.hreflang.toLowerCase() === lang)
      ?? links.find((l) => l.hreflang.toLowerCase().split('-')[0] === lang);
    if (match) {
      const target = norm(new URL(match.href, window.location.href).pathname);
      if (target !== here) {
        window.location.href = target + window.location.search + window.location.hash;
        return;
      }
      setLanguage(lang);
      return;
    }
    const home = LANG_META[lang]?.home;
    if (home && norm(home) !== here) {
      window.location.href = home;
      return;
    }
    setLanguage(lang);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="lang-trigger flex items-center gap-1.5 px-2 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label={`${t.languageMenu} (${language.toUpperCase()})`}
          title={t.languageMenu}
        >
          <img src={flagSrc(language)} alt="" width="20" height="14" className="rounded-[2px] object-cover" />
          <span className="text-xs font-semibold">{language.toUpperCase()}</span>
          <ChevronDown className="w-3 h-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px] max-h-[70vh] overflow-y-auto bg-card shadow-xl border-border">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => handleSelect(lang)}
            className={`gap-3 cursor-pointer transition-all ${
              language === lang
                ? 'bg-primary/10 text-primary font-semibold'
                : 'hover:bg-muted'
            }`}
          >
            <img src={flagSrc(lang)} alt="" width="20" height="14" className="rounded-[2px] object-cover" />
            <span className="text-sm" lang={LANG_META[lang]?.hreflang ?? lang}>{languageNames[lang]}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
