import { useState, useRef, useEffect } from "react";
import { ChevronDown, Sun, Moon, Maximize2, Minimize2, Share2, Upload, FileText, Table } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";

// Logo: a small six-segment wheel drawn in CSS (`.logo-mark-ed`, system.css),
// next to the wordmark set in the system font (`.logo-ed`).
const WheelLogo = () => <span className="logo-mark-ed" aria-hidden="true" />;

// Tool menu — ordered by GSC traffic priority (highest-volume keywords first).
// Names of the icon-only buttons, for screen readers and tooltips.
const A11Y: Record<string, { fsOn: string; fsOff: string; dark: string; light: string; share: string }> = {
  en: { fsOn: 'Enter fullscreen mode', fsOff: 'Exit fullscreen mode', dark: 'Switch to dark mode', light: 'Switch to light mode', share: 'Share this page' },
  fr: { fsOn: 'Passer en plein écran', fsOff: 'Quitter le plein écran', dark: 'Passer au thème sombre', light: 'Passer au thème clair', share: 'Partager cette page' },
  es: { fsOn: 'Pantalla completa', fsOff: 'Salir de pantalla completa', dark: 'Cambiar a modo oscuro', light: 'Cambiar a modo claro', share: 'Compartir esta página' },
  de: { fsOn: 'Vollbildmodus', fsOff: 'Vollbildmodus beenden', dark: 'Zum dunklen Design wechseln', light: 'Zum hellen Design wechseln', share: 'Diese Seite teilen' },
  pt: { fsOn: 'Entrar em tela cheia', fsOff: 'Sair da tela cheia', dark: 'Mudar para o modo escuro', light: 'Mudar para o modo claro', share: 'Compartilhar esta página' },
  it: { fsOn: 'Schermo intero', fsOff: 'Esci da schermo intero', dark: 'Passa al tema scuro', light: 'Passa al tema chiaro', share: 'Condividi questa pagina' },
};

// Labels resolved at render-time from the active language so French visitors on
// /tirage-au-sort don't see English entries in the dropdown. Each entry gets a
// dot in one of the six wheel colours (no emoji in the interface chrome).
import type { Translations } from '@/lib/i18n';
import { EXTRA_UI } from "@/i18n/extra";
import { ToolIcon, type ToolIconName } from "@/components/ToolIcon";
// The two newest wheels exist in English and in French only.
const EXTRA_TOOLS: Record<string, { path: string; label: string; subtitle: string; icon: ToolIconName }[]> = {
  en: [
    { path: "/wheel-spinner-for-presentations", label: "Presentation Wheel", subtitle: "Full screen, verifiable draw", icon: "presentation" },
    { path: "/fantasy-wheel-spinner", label: "Fantasy Wheel", subtitle: "Themed wheels for game nights", icon: "fantasy" },
  ],
  fr: [
    { path: "/tirage-au-sort-professionnel", label: "Roue pro", subtitle: "Plein écran, tirage vérifiable", icon: "presentation" },
    { path: "/roue-fantasy", label: "Roue fantasy", subtitle: "Roues à thème pour vos parties", icon: "fantasy" },
  ],
};
// Same tool, page written in the visitor's language (the pairs declared in each
// page's hreflang). Without this the French menu sent people to English pages.
const LOCAL_PATHS: Record<string, Record<string, string>> = {
  fr: { "/": "/tirage-au-sort", "/wheel-of-names": "/roue-des-noms", "/weighted-random-picker": "/tirage-au-sort-pondere", "/coin-flip": "/pile-ou-face", "/spin-the-bottle": "/jeu-de-la-bouteille" },
  es: { "/": "/sorteo-online", "/wheel-of-names": "/rueda-de-la-suerte", "/weighted-random-picker": "/ruleta-con-porcentajes" },
  pt: { "/": "/sorteio-online", "/wheel-of-names": "/roleta-de-nomes", "/weighted-random-picker": "/roleta-com-porcentagem" },
  it: { "/": "/sorteggio-online", "/wheel-of-names": "/ruota-dei-nomi", "/weighted-random-picker": "/ruota-con-percentuali" },
  de: { "/": "/zufallsgenerator", "/wheel-of-names": "/namenrad", "/weighted-random-picker": "/gluecksrad-mit-prozent" },
};
const buildToolLinks = (t: Translations): { path: string; label: string; subtitle?: string; icon: ToolIconName }[] => [
  { path: "/", label: t.navSpinWheel, icon: "wheel" },
  { path: "/wheel-of-names", label: t.navWheelOfNames, subtitle: t.navWheelOfNamesSubtitle, icon: "names" },
  { path: "/weighted-random-picker", label: t.navWeighted, subtitle: t.navWeightedSubtitle, icon: "weighted" },
  { path: "/yes-no-wheel", label: t.navYesNo, icon: "yesno" },
  { path: "/coin-flip", label: t.navCoinFlip, icon: "coin" },
  { path: "/decision-wheel", label: t.navDecisionWheel, icon: "decision" },
  { path: "/random-number-picker", label: t.navNumberPicker, icon: "number" },
  { path: "/giveaway-picker", label: t.navGiveaway, subtitle: t.navGiveawaySubtitle, icon: "giveaway" },
  { path: "/classroom-picker", label: t.navClassroom, icon: "classroom" },
  { path: "/truth-or-dare-wheel", label: t.navTruthDare, icon: "truth" },
  { path: "/party-wheel", label: t.navPartyWheel, icon: "party" },
  { path: "/spin-the-bottle", label: t.navSpinBottle, icon: "bottle" },
];

function parseParticipantsFromText(text: string): { pseudo: string; weight: number }[] {
  return text
    .split(/[\r\n,;]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0 && s.length <= 60)
    .slice(0, 200)
    .map(pseudo => ({ pseudo, weight: 1 }));
}

const HeaderIsland = () => {
  const { t, language } = useLanguage();
  const a11y = A11Y[language] ?? EXTRA_UI[language]?.a11y ?? A11Y.en;
  const localPaths = LOCAL_PATHS[language] ?? {};
  const homeHref = localPaths["/"] ?? "/";
  const baseLinks = buildToolLinks(t).map(l => ({ ...l, path: localPaths[l.path] ?? l.path }));
  const toolLinks = [...baseLinks.slice(0, 3), ...(EXTRA_TOOLS[language] ?? []), ...baseLinks.slice(3)];
  const [toolsOpen, setToolsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [pathname, setPathname] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const importRef = useRef<HTMLDivElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPathname(window.location.pathname);
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = saved ? saved === "dark" : prefersDark;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("light", !dark);

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setToolsOpen(false);
      if (importRef.current && !importRef.current.contains(e.target as Node)) setImportOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);

    const handleFsChange = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFsChange);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("fullscreenchange", handleFsChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.classList.toggle("light", !next);
  };

  const isActive = (path: string) => pathname === path;

  const handleShare = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Real Wheel Picker", url: window.location.href });
      else await navigator.clipboard.writeText(window.location.href);
    } catch { /* cancelled */ }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const participants = parseParticipantsFromText(text);
      if (participants.length > 0) {
        window.dispatchEvent(new CustomEvent("rwp:importParticipants", { detail: participants }));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
    setImportOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl backdrop-saturate-150 border-b border-border/70">
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between gap-2">
        <a href={homeHref} className="logo-ed shrink-0" aria-label={`Real Wheel Picker — ${t.navHome}`}>
          <WheelLogo />
          <span className="hidden sm:inline">Real Wheel Picker</span>
        </a>

        <nav className="flex items-center gap-0.5 md:gap-2 text-sm font-medium">
          <a
            href={homeHref}
            className={`hidden sm:block px-2.5 py-1.5 rounded-md transition-colors ${
              isActive(homeHref) ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.navHome}
          </a>

          {/* Explorer dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setToolsOpen(!toolsOpen)}
              aria-expanded={toolsOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                toolsOpen ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="max-w-[40vw] truncate">{t.navExploreTools}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${toolsOpen ? "rotate-180" : ""}`} />
            </button>
            {toolsOpen && (
              <div className="tools-menu absolute top-full left-0 mt-2 max-h-[min(76vh,620px)] overflow-y-auto bg-popover border border-border rounded-xl shadow-lg p-1.5 z-50">
                {toolLinks.map((tool) => (
                  <a
                    key={tool.path}
                    href={tool.path}
                    onClick={() => setToolsOpen(false)}
                    aria-current={isActive(tool.path) ? "page" : undefined}
                    className={`tools-menu-item ${isActive(tool.path) ? "is-current" : ""}`}
                  >
                    <ToolIcon name={tool.icon} />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-foreground leading-tight">{tool.label}</span>
                      {tool.subtitle && (
                        <span className="block text-xs text-muted-foreground mt-0.5 leading-snug">{tool.subtitle}</span>
                      )}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Import dropdown */}
          <div ref={importRef} className="relative hidden md:block">
            <button
              onClick={() => setImportOpen(!importOpen)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
                importOpen ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.navImport}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${importOpen ? "rotate-180" : ""}`} />
            </button>
            {importOpen && (
              <div className="absolute top-full right-0 mt-2 w-44 bg-popover border border-border rounded-xl shadow-lg py-1.5 z-50">
                <button
                  onClick={() => { setImportOpen(false); csvInputRef.current?.click(); }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <Table className="w-4 h-4 text-muted-foreground" />
                  {t.navImportCsv}
                </button>
                <button
                  onClick={() => { setImportOpen(false); txtInputRef.current?.click(); }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  {t.navImportTxt}
                </button>
              </div>
            )}
            <input ref={csvInputRef} type="file" accept=".csv" className="hidden" onChange={handleFileImport} />
            <input ref={txtInputRef} type="file" accept=".txt" className="hidden" onChange={handleFileImport} />
          </div>

          <button
            onClick={toggleFullscreen}
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors text-muted-foreground hover:text-foreground"
            title={t.navFullscreen}
            aria-label={isFs ? a11y.fsOff : a11y.fsOn}
            aria-pressed={isFs}
          >
            {isFs ? <Minimize2 className="w-4 h-4" aria-hidden="true" /> : <Maximize2 className="w-4 h-4" aria-hidden="true" />}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <LanguageSelector mode="simple" />
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title={isDark ? a11y.light : a11y.dark}
            aria-label={isDark ? a11y.light : a11y.dark}
            aria-pressed={isDark}
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            onClick={handleShare}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title={a11y.share}
            aria-label={a11y.share}
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};

const HeaderIslandWithProvider = ({ lang }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <HeaderIsland />
  </LanguageProvider>
);

export default HeaderIslandWithProvider;
