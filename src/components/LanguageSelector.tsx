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
const HOME_PATHS = new Set<string>(Object.values(LANG_META).map((m) => m.home));

interface LanguageSelectorProps {
  mode?: "simple" | "advanced";
}

export function LanguageSelector({ mode = "simple" }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();

  const handleSelect = (lang: Language) => {
    const here = window.location.pathname.replace(/\/$/, '') || '/';
    if (HOME_PATHS.has(here) && LANG_META[lang] && LANG_META[lang].home !== here) {
      window.location.href = LANG_META[lang].home;
      return;
    }
    setLanguage(lang);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 px-2 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <img src={flagSrc(language)} alt={language.toUpperCase()} width="20" height="14" className="rounded-[2px] object-cover" />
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
            <img src={flagSrc(lang)} alt={lang.toUpperCase()} width="20" height="14" className="rounded-[2px] object-cover" />
            <span className="text-sm">{languageNames[lang]}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
