import { useState, useRef, useEffect } from "react";
import { hasListTool, LIST_TOOL_EVENT } from "@/hooks/useHeaderImport";
import { ChevronDown, Sun, Moon, Maximize2, Minimize2, Share2, Upload, FileText, Table } from "lucide-react";
import { readListFile } from "@/lib/importList";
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
// /tirage-au-sort don't see English entries in the dropdown. The list and the
// address of each tool in each language live in i18n/nav.ts (shared with the
// footer): every language falls back to its own home page (/ja, /pl…), never
// to the English one.
import { EXTRA_UI } from "@/i18n/extra";
import { homePath, santaLink, toolLinks as buildMenu } from "@/i18n/nav";
import { Glyph, ToolIcon } from "@/components/ToolIcon";

const HeaderIsland = () => {
  const { t, language } = useLanguage();
  const a11y = A11Y[language] ?? EXTRA_UI[language]?.a11y ?? A11Y.en;
  const homeHref = homePath(language);
  const toolLinks = buildMenu(t, language);
  // From November to Christmas, the Secret Santa of the page's language sits
  // in the bar, on every page: the season's most searched tool, one click away.
  const now = new Date();
  const santa = now.getMonth() === 10 || (now.getMonth() === 11 && now.getDate() <= 25) ? santaLink(language) : undefined;
  const [toolsOpen, setToolsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  // Import only makes sense where a list tool can receive it: the menu stays
  // invisible (its place kept, so nothing moves) until a tool says it is here.
  const [listTool, setListTool] = useState(false);
  useEffect(() => {
    if (hasListTool()) setListTool(true);
    const on = () => setListTool(true);
    window.addEventListener(LIST_TOOL_EVENT, on);
    return () => window.removeEventListener(LIST_TOOL_EVENT, on);
  }, []);
  const [pathname, setPathname] = useState("");
  const [isDark, setIsDark] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const importRef = useRef<HTMLDivElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);
  const xlsxInputRef = useRef<HTMLInputElement>(null);
  const [importNote, setImportNote] = useState<number | null>(null);
  const noteTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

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

  // A list from a file: plain text, CSV or TSV (a table gives one entry per
  // row: its name column, and its weights when a column holds them) or an
  // Excel workbook. Read in the browser (lib/importList.ts): nothing is sent.
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    setImportOpen(false);
    if (!file) return;
    let count = 0;
    try {
      // The list fields separate names with commas too: "Smith, John" stays one name.
      const participants = (await readListFile(file)).map((p) => ({ ...p, pseudo: p.pseudo.replace(/\s*,\s*/g, " ") }));
      count = participants.length;
      if (count > 0) window.dispatchEvent(new CustomEvent("rwp:importParticipants", { detail: participants }));
    } catch { /* not a file this page can read: the note says 0 */ }
    input.value = "";
    // How many entries came in, shown beside the button for a few seconds.
    setImportNote(count);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setImportNote(null), 4000);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl backdrop-saturate-150 border-b border-border/70">
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between gap-2">
        <a href={homeHref} className="logo-ed shrink-0" aria-label={`Real Wheel Picker — ${t.navHome}`}>
          <WheelLogo />
          <span className="hidden sm:inline">Real Wheel Picker</span>
        </a>

        <nav className="flex items-center gap-0.5 md:gap-2 text-sm font-medium min-w-0">
          <a
            href={homeHref}
            className={`hidden sm:block px-2.5 py-1.5 rounded-md transition-colors ${
              isActive(homeHref) ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.navHome}
          </a>

          {santa && (
            <a href={santa.path} className="nav-santa" aria-current={isActive(santa.path) ? "page" : undefined} title={santa.label}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><Glyph name="santa" /></svg>
              <span className="nav-santa-label">{santa.label}</span>
            </a>
          )}

          {/* Explorer dropdown */}
          <div ref={dropdownRef} className="tools-wrap relative min-w-0">
            <button
              onClick={() => setToolsOpen(!toolsOpen)}
              aria-expanded={toolsOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors max-w-full ${
                toolsOpen ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="min-w-0 truncate">{t.navExploreTools}</span>
              <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${toolsOpen ? "rotate-180" : ""}`} />
            </button>
            {toolsOpen && (
              <div className="tools-menu absolute top-full start-0 mt-2 max-h-[min(76vh,620px)] overflow-y-auto bg-popover border border-border rounded-xl shadow-lg p-1.5 z-50">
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
          <div ref={importRef} className={`relative hidden md:block ${listTool ? "" : "invisible"}`} aria-hidden={!listTool}>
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
            <span className={`import-note ${importNote === 0 ? "is-empty" : ""}`} role="status" aria-live="polite">
              {importNote === null ? "" : importNote > 0 ? `+${importNote}` : "0"}
            </span>
            {importOpen && (
              <div className="absolute top-full end-0 mt-2 w-44 bg-popover border border-border rounded-xl shadow-lg py-1.5 z-50">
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
                <button
                  onClick={() => { setImportOpen(false); xlsxInputRef.current?.click(); }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <Table className="w-4 h-4 text-muted-foreground" />
                  {/* "Import CSV" in each language, with the other format's name */}
                  {t.navImportCsv.replace(/CSV/i, "Excel")}
                </button>
              </div>
            )}
            <input ref={csvInputRef} type="file" accept=".csv,.tsv,text/csv" className="hidden" onChange={handleFileImport} />
            <input ref={txtInputRef} type="file" accept=".txt,text/plain" className="hidden" onChange={handleFileImport} />
            <input ref={xlsxInputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={handleFileImport} />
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
