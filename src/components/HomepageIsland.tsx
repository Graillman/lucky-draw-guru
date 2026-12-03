import { useState, useCallback, useRef, useEffect, useMemo, ChangeEvent } from "react";
import { useSpinCounter } from "@/hooks/useSpinCounter";
import { useWheelSound } from "@/hooks/useWheelSound";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useLanguage } from "@/contexts/LanguageContext";
import ParticipantInput, { ParticipantEntry } from "@/components/ParticipantInput";
import DrawButton from "@/components/DrawButton";
import { SpinningWheel } from "@/components/SpinningWheel";
import LocalStorageNotice from "@/components/LocalStorageNotice";
import { useLocalStorageParticipants } from "@/hooks/useLocalStorageParticipants";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { WHEEL_THEMES } from "@/components/WheelThemePicker";
import { CustomizePanel, useCustomizeConfig } from "@/components/CustomizePanel";
import { Share2, Settings2, Maximize2, Minimize2, BookMarked, ImagePlus, Plus, X, ChevronDown, Pencil, Code } from "lucide-react";
import { buildShareURL, readShareURLConfig } from "@/hooks/useShareableURL";
import { saveWheel, getWheelById } from "@/lib/wheelGallery";
import { supabaseEnabled } from "@/lib/supabase";
import { cryptoRandomInts } from "@/lib/cryptoRandom";
import { EMBED_MAX_ENTRIES, embedQuery, isEmbedLang } from "@/lib/embedWheel";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { EXTRA_UI } from "@/i18n/extra";

// Interface strings that used to be hard-coded (some in French on every
// language). `n` is an already formatted number.
type HomeUI = {
  addTitle: string; titlePh: string; results: (n: string) => string; running: (n: string) => string;
  computing: string; drawsCount: string; pubTitle: string; pubText: string; pubOk: string; cancel: string;
  /** Fields printed on the winner's ticket, and the locale used for its date. */
  tDate: string; tTime: string; tEntries: string; locale: string;
  /** Toolbar link to the page that writes the code to put this wheel on another site. */
  embed: string; embedTitle: string;
};
const HOME_UI: Record<string, HomeUI> = {
  en: {
    addTitle: "Add a title", titlePh: "Title of your draw",
    results: n => `Results of ${n} draws`, running: n => `${n} draws…`, computing: "Calculating", drawsCount: "Number of draws",
    pubTitle: "Publish this wheel to the public gallery?",
    pubText: "Its title and every entry will be visible to anyone. Do not publish the names of real people. To keep a wheel private, use Share: the link contains the wheel and nothing is stored online.",
    pubOk: "Publish", cancel: "Cancel",
    tDate: "Date", tTime: "Time", tEntries: "Entries", locale: "en-US",
    embed: "Embed", embedTitle: "Put this wheel on your website",
  },
  fr: {
    addTitle: "Ajouter un titre", titlePh: "Titre du tirage",
    results: n => `Résultats de ${n} tirages`, running: n => `${n} tirages…`, computing: "Calcul en cours", drawsCount: "Nombre de tirages",
    pubTitle: "Publier cette roue dans la galerie publique ?",
    pubText: "Son titre et toutes ses entrées seront visibles par tout le monde. Ne publiez pas de noms de personnes réelles. Pour garder une roue privée, utilisez Partager : le lien contient la roue et rien n'est enregistré en ligne.",
    pubOk: "Publier", cancel: "Annuler",
    tDate: "Date", tTime: "Heure", tEntries: "Entrées", locale: "fr-FR",
    embed: "Intégrer", embedTitle: "Mettre cette roue sur votre site",
  },
  es: {
    addTitle: "Añadir un título", titlePh: "Título del sorteo",
    results: n => `Resultados de ${n} sorteos`, running: n => `${n} sorteos…`, computing: "Calculando", drawsCount: "Número de sorteos",
    pubTitle: "¿Publicar esta rueda en la galería pública?",
    pubText: "Su título y todas sus entradas serán visibles para cualquiera. No publiques nombres de personas reales. Para mantener una rueda privada, usa Compartir: el enlace contiene la rueda y no se guarda nada en línea.",
    pubOk: "Publicar", cancel: "Cancelar",
    tDate: "Fecha", tTime: "Hora", tEntries: "Entradas", locale: "es-ES",
    embed: "Insertar", embedTitle: "Poner esta rueda en tu web",
  },
  de: {
    addTitle: "Titel hinzufügen", titlePh: "Titel der Ziehung",
    results: n => `Ergebnisse von ${n} Ziehungen`, running: n => `${n} Ziehungen…`, computing: "Berechnung läuft", drawsCount: "Anzahl der Ziehungen",
    pubTitle: "Dieses Rad in der öffentlichen Galerie veröffentlichen?",
    pubText: "Titel und alle Einträge sind dann für jeden sichtbar. Veröffentliche keine Namen echter Personen. Um ein Rad privat zu halten, nutze „Teilen“: Der Link enthält das Rad, online wird nichts gespeichert.",
    pubOk: "Veröffentlichen", cancel: "Abbrechen",
    tDate: "Datum", tTime: "Uhrzeit", tEntries: "Einträge", locale: "de-DE",
    embed: "Einbetten", embedTitle: "Dieses Rad auf deiner Website zeigen",
  },
  pt: {
    addTitle: "Adicionar um título", titlePh: "Título do sorteio",
    results: n => `Resultados de ${n} sorteios`, running: n => `${n} sorteios…`, computing: "Calculando", drawsCount: "Número de sorteios",
    pubTitle: "Publicar esta roda na galeria pública?",
    pubText: "O título e todas as entradas ficarão visíveis para qualquer pessoa. Não publique nomes de pessoas reais. Para manter uma roda privada, use Compartilhar: o link contém a roda e nada é guardado online.",
    pubOk: "Publicar", cancel: "Cancelar",
    tDate: "Data", tTime: "Hora", tEntries: "Entradas", locale: "pt-BR",
    embed: "Incorporar", embedTitle: "Colocar esta roda no seu site",
  },
  it: {
    addTitle: "Aggiungi un titolo", titlePh: "Titolo dell'estrazione",
    results: n => `Risultati di ${n} estrazioni`, running: n => `${n} estrazioni…`, computing: "Calcolo in corso", drawsCount: "Numero di estrazioni",
    pubTitle: "Pubblicare questa ruota nella galleria pubblica?",
    pubText: "Il titolo e tutte le voci saranno visibili a chiunque. Non pubblicare nomi di persone reali. Per mantenere privata una ruota, usa Condividi: il link contiene la ruota e non viene salvato nulla online.",
    pubOk: "Pubblica", cancel: "Annulla",
    tDate: "Data", tTime: "Ora", tEntries: "Voci", locale: "it-IT",
    embed: "Incorpora", embedTitle: "Metti questa ruota sul tuo sito",
  },
};

// A saved list that is still one language's example names was never edited:
// it is replaced by the examples of the page's language.
const EXAMPLE_KEYS = new Set<string>();
const isUntouchedExample = (list: ParticipantEntry[]) => EXAMPLE_KEYS.has(list.map((p) => p.pseudo).join('|'));

const DEFAULT_NAMES: ParticipantEntry[] = [
  { pseudo: "Alice", weight: 1 },
  { pseudo: "Bruno", weight: 1 },
  { pseudo: "Clara", weight: 1 },
  { pseudo: "David", weight: 1 },
  { pseudo: "Emma", weight: 1 },
  { pseudo: "Fatima", weight: 1 },
  { pseudo: "Gabriel", weight: 1 },
  { pseudo: "Hannah", weight: 1 },
];
EXAMPLE_KEYS.add(DEFAULT_NAMES.map((p) => p.pseudo).join('|'));
for (const u of Object.values(EXTRA_UI)) EXAMPLE_KEYS.add(u.names.join('|'));

// Fullscreen toggle button
function FullscreenButton() {
  const [isFs, setIsFs] = useState(false);
  useEffect(() => {
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  return (
    <button
      onClick={toggle}
      title={isFs ? "Exit fullscreen" : "Fullscreen"}
      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
    >
      {isFs
        ? <Minimize2 className="w-4 h-4" />
        : <Maximize2 className="w-4 h-4" />
      }
    </button>
  );
}

// Odometer digit roller — digital clock style
function OdometerDigit({ value, size = '2rem' }: { value: number; size?: string }) {
  return (
    <span className="odometer-digit" style={{ height: size, width: `calc(${size} * 0.65)`, display: 'inline-block', overflow: 'hidden', position: 'relative' }}>
      <span
        className="odometer-strip flex flex-col"
        style={{
          transform: `translateY(-${value * 10}%)`,
          height: '1000%',
          transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
          position: 'absolute', top: 0, left: 0, right: 0,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => (
          <span key={d} style={{ height: '10%', lineHeight: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function OdometerNumber({ value, size = '2rem' }: { value: number; size?: string }) {
  const str = new Intl.NumberFormat('en-US').format(value);
  return (
    <span className="font-mono font-bold text-foreground tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', height: size, overflow: 'hidden' }}>
      {str.split('').map((char, i) =>
        /\d/.test(char) ? (
          <OdometerDigit key={i} value={parseInt(char)} size={size} />
        ) : (
          <span key={i} style={{ width: `calc(${size} * 0.35)`, display: 'inline-block', textAlign: 'center', lineHeight: size }}>
            {char}
          </span>
        )
      )}
    </span>
  );
}

// Extra wheel data (wheels 2-5)
interface ExtraWheel {
  participants: ParticipantEntry[];
}

const HomepageIslandInner = () => {
  const { participants, setParticipants, isLoaded } = useLocalStorageParticipants();
  const { t, language } = useLanguage();
  const ui = HOME_UI[language] ?? (EXTRA_UI[language]?.home as HomeUI | undefined) ?? HOME_UI.en;
  // A new wheel shows example names in the language of the page.
  const defaultNames = useMemo<ParticipantEntry[]>(() => EXTRA_UI[language]?.names?.map((pseudo) => ({ pseudo, weight: 1 })) ?? DEFAULT_NAMES, [language]);
  // Publishing a wheel makes its entries public: always ask first.
  const [confirmPublish, setConfirmPublish] = useState(false);
  const { increment } = useSpinCounter();

  const { playTick, playFanfare } = useWheelSound();
  const [customizeConfig, setCustomizeConfig] = useCustomizeConfig();
  const [showCustomize, setShowCustomize] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [drawTitle, setDrawTitle] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [winnerHistory, setWinnerHistory] = useState<string[][]>([]);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const MULTIPLIERS = [1, 10, 100, 1_000, 10_000] as const;
  const [multiplierIdx, setMultiplierIdx] = useState(0);
  const multiplier = MULTIPLIERS[multiplierIdx];
  const [showMultiplierDropdown, setShowMultiplierDropdown] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcProgress, setCalcProgress] = useState(0);
  const [multiResults, setMultiResults] = useState<{name: string; count: number; pct: number}[] | null>(null);
  const [activeTab, setActiveTab] = useState<number | 'results'>(0); // 0..N = wheel panel, 'results' = results tab
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  // When and among how many the draw was made: printed on the winner's ticket.
  const [drawStamp, setDrawStamp] = useState<{ at: Date; entries: number } | null>(null);
  const [wheelBgImage, setWheelBgImage] = useState<string | null>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  // Responsive wheel size — fills available height below nav
  const [viewportH, setViewportH] = useState(800);
  useEffect(() => {
    const update = () => setViewportH(window.innerHeight);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Listen for import events from HeaderIsland
  useEffect(() => {
    const handleImport = (e: CustomEvent) => {
      const imported: ParticipantEntry[] = e.detail;
      if (Array.isArray(imported) && imported.length > 0) {
        setParticipants(imported);
      }
    };
    window.addEventListener('rwp:importParticipants', handleImport as EventListener);
    return () => window.removeEventListener('rwp:importParticipants', handleImport as EventListener);
  }, [setParticipants]);

  // Multi-wheel state
  const [extraWheels, setExtraWheels] = useState<ExtraWheel[]>([]);
  const [wheelIsSpinning, setWheelIsSpinning] = useState<boolean[]>([false]);

  // Multi-wheel winner collection: wait for ALL wheels to finish
  const pendingWinnersRef = useRef<Map<number, string>>(new Map());
  const [winnersForRemoval, setWinnersForRemoval] = useState<Array<{name: string, wheelIdx: number}>>([]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setWheelBgImage(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  useEffect(() => {
    if (!isLoaded || hasInitialized) return;
    setHasInitialized(true);

    // ?wheel=UUID — load from gallery (Supabase)
    const params = new URLSearchParams(window.location.search);
    const wheelId = params.get('wheel');
    if (wheelId) {
      getWheelById(wheelId).then(w => {
        if (w && w.items.length >= 2) {
          setParticipants(w.items.map(pseudo => ({ pseudo, weight: 1 })));
          setDrawTitle(w.title);
          if (w.theme && WHEEL_THEMES[w.theme]) {
            setCustomizeConfig({ ...customizeConfig, theme: w.theme });
          }
        } else if (participants.length === 0) {
          setParticipants(defaultNames);
        }
      });
      return;
    }

    // ?entries=... — legacy share URL
    const shared = readShareURLConfig();
    if (shared && shared.items && shared.items.length > 0) {
      setParticipants(shared.items);
      if (shared.title) setDrawTitle(shared.title);
    } else if (participants.length === 0 || isUntouchedExample(participants)) {
      setParticipants(defaultNames);
    }
  }, [isLoaded, hasInitialized]);

  const handleShare = () => {
    const url = buildShareURL(participants.length > 0 ? participants : defaultNames, drawTitle || undefined);
    navigator.clipboard.writeText(url).then(() => {
      toast.success(t.toastLinkCopied, { description: t.toastLinkCopiedDesc });
    }).catch(() => {
      toast.error(t.toastCopyFailed);
    });
  };

  const [isSaving, setIsSaving] = useState(false);
  const handleSaveWheel = async () => {
    const names = (participants.length > 0 ? participants : defaultNames).map(p => p.pseudo);
    if (names.length < 2) return;
    setIsSaving(true);
    const title = drawTitle || 'My Wheel';
    const id = await saveWheel({
      title,
      items: names,
      theme: customizeConfig.theme || 'default',
      border_style: customizeConfig.borderStyle || 'default',
      author_name: 'Anonymous',
    });
    setIsSaving(false);
    if (id) {
      const url = `${window.location.origin}/gallery`;
      navigator.clipboard.writeText(url).catch(() => {});
      toast.success(t.toastWheelSaved, { description: t.toastGalleryCopied });
    } else {
      toast.error(t.toastSaveFailed);
    }
  };

  const displayParticipants = participants.length >= 2 ? participants : defaultNames;
  const displayParticipantsRef = useRef(displayParticipants.length);
  displayParticipantsRef.current = displayParticipants.length;

  // Total wheel count: 1 primary + extras
  const totalWheels = 1 + extraWheels.length;

  // Participants for each wheel (index 0 = primary)
  const getWheelParticipants = useCallback((idx: number): ParticipantEntry[] => {
    if (idx === 0) return displayParticipants;
    const extra = extraWheels[idx - 1];
    return extra && extra.participants.length >= 2 ? extra.participants : defaultNames;
  }, [displayParticipants, extraWheels]);

  // BUG FIX: was 7495 — almost certainly a typo. With devicePixelRatio=2 it
  // produced a 14990x14990 canvas (~900MB GPU memory) and froze the browser.
  // 480 matches SpinningWheel's default and the rest of the codebase.
  const singleWheelSize = 480;
  const wheelOffsetY = 25;

  const wheelSize = totalWheels === 1 ? singleWheelSize : totalWheels === 2 ? 300 : totalWheels === 3 ? 220 : totalWheels === 4 ? 180 : 155;

  // The stage takes the colour of the slice passing the pointer (see .stage-band).
  const stageRef = useRef<HTMLDivElement>(null);
  const setGlow = useCallback((color: string) => { stageRef.current?.style.setProperty('--glow', color); }, []);

  // Spin a specific wheel
  const handleWheelSpin = useCallback((idx: number) => {
    if (wheelIsSpinning[idx]) return;
    setWheelIsSpinning(prev => {
      const a = [...prev];
      a[idx] = true;
      return a;
    });
  }, [wheelIsSpinning]);

  // Wheel complete handler — just records the winner, doesn't show modal yet
  const handleWheelComplete = useCallback((idx: number) => (selectedWinners: string[]) => {
    pendingWinnersRef.current.set(idx, selectedWinners[0]);
    setWheelIsSpinning(prev => {
      const a = [...prev];
      a[idx] = false;
      return a;
    });
  }, []);

  // Show modal only when ALL spinning wheels have finished
  useEffect(() => {
    if (wheelIsSpinning.some(Boolean)) return;
    if (pendingWinnersRef.current.size === 0) return;

    const entries = Array.from(pendingWinnersRef.current.entries());
    const allWinners = entries.map(([, name]) => name);
    const removal = entries.map(([idx, name]) => ({ wheelIdx: idx, name }));
    pendingWinnersRef.current.clear();

    setWinners(allWinners);
    setWinnersForRemoval(removal);
    setSpinCount(increment());
    setWinnerHistory(prev => [allWinners, ...prev].slice(0, 20));
    setDrawStamp({ at: new Date(), entries: displayParticipantsRef.current });
    setShowWinnerModal(true);
    if (customizeConfig.launchConfetti) setShowConfetti(true);
    if (customizeConfig.resultSoundEnabled) playFanfare();
  }, [wheelIsSpinning]); // eslint-disable-line react-hooks/exhaustive-deps

  // Primary wheel draw (button below wheel)
  const handleDraw = useCallback(() => {
    if (wheelIsSpinning[0] || displayParticipants.length < 2) return;
    setWheelIsSpinning(prev => { const a = [...prev]; a[0] = true; return a; });
  }, [wheelIsSpinning, displayParticipants.length]);

  const handleCloseModal = useCallback(() => {
    setShowWinnerModal(false);
    setWinners([]);
    setWinnersForRemoval([]);
  }, []);

  const handleRemoveFromModal = useCallback(() => {
    winnersForRemoval.forEach(({ name, wheelIdx }) => {
      if (wheelIdx === 0) {
        setParticipants(prev => prev.filter(p => p.pseudo !== name));
      } else {
        const eIdx = wheelIdx - 1;
        setExtraWheels(prev => {
          const next = [...prev];
          if (next[eIdx]) next[eIdx] = { participants: next[eIdx].participants.filter(p => p.pseudo !== name) };
          return next;
        });
      }
    });
    setShowWinnerModal(false);
    setWinners([]);
    setWinnersForRemoval([]);
  }, [winnersForRemoval, setParticipants]);

  // Add wheel (max 5 total)
  const addWheel = useCallback(() => {
    if (totalWheels >= 5) return;
    setExtraWheels(prev => [...prev, { participants: [...defaultNames] }]);
    setWheelIsSpinning(prev => [...prev, false]);
    setActiveTab(totalWheels); // select the new wheel's tab
  }, [totalWheels]);

  // Remove wheel N (N >= 1)
  const removeWheel = useCallback((idx: number) => {
    if (idx < 1) return;
    setExtraWheels(prev => prev.filter((_, i) => i !== idx - 1));
    setWheelIsSpinning(prev => prev.filter((_, i) => i !== idx));
    setActiveTab(idx > 1 ? idx - 1 : 0);
  }, []);

  // Get/set participants for current panel tab
  const activePanelParticipants: ParticipantEntry[] = activeTab === 'results' ? [] :
    activeTab === 0 ? participants :
    extraWheels[activeTab - 1]?.participants ?? defaultNames;

  const setActivePanelParticipants = useCallback((ps: ParticipantEntry[]) => {
    if (activeTab === 'results') return;
    if (activeTab === 0) {
      setParticipants(ps);
    } else {
      const eIdx = (activeTab as number) - 1;
      setExtraWheels(prev => {
        const next = [...prev];
        next[eIdx] = { participants: ps };
        return next;
      });
    }
  }, [activeTab, setParticipants]);

  if (!isLoaded) {
    return (
      <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--gradient-bg)" }}>
        <Toaster position="top-center" richColors />
        <div className="relative z-10">
          <main className="max-w-7xl mx-auto px-4 pb-2">
            <div className="animate-pulse space-y-4 pt-4">
              <div className="h-8 bg-muted rounded-lg w-64 mx-auto" />
              <div className="h-4 bg-muted rounded w-48 mx-auto" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  const anySpinning = wheelIsSpinning.some(Boolean);

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--gradient-bg)" }}>
      <Toaster position="top-center" richColors />
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />

      {/* Publish confirmation: the gallery is public */}
      {confirmPublish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmPublish(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="publish-title" className="bg-card rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h2 id="publish-title" className="text-lg font-semibold text-foreground">{ui.pubTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{ui.pubText}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setConfirmPublish(false)} className="px-4 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors">{ui.cancel}</button>
              <button onClick={() => { setConfirmPublish(false); handleSaveWheel(); }} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">{ui.pubOk}</button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-spin results modal */}
      {multiResults && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setMultiResults(null)}>
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="bg-primary px-6 py-3 flex items-center justify-between shrink-0">
              <p className="text-primary-foreground font-bold text-base">
                {ui.results(multiplier.toLocaleString())}
              </p>
              <button onClick={() => setMultiResults(null)} className="text-primary-foreground/70 hover:text-primary-foreground text-xl font-bold">✕</button>
            </div>
            <div className="overflow-y-auto p-4 space-y-1.5">
              {multiResults.map((r, i) => (
                <div key={r.name} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${i === 0 ? 'bg-primary/15 border border-primary/30' : i < 3 ? 'bg-muted/50' : 'bg-muted/20'}`}>
                  <span className={`text-xs font-bold w-5 shrink-0 ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}.</span>
                  <span className={`flex-1 font-semibold truncate ${i === 0 ? 'text-foreground text-base' : i < 3 ? 'text-foreground text-sm' : 'text-muted-foreground text-xs'}`}>{r.name}</span>
                  <span className={`font-mono font-bold shrink-0 ${i === 0 ? 'text-primary text-base' : 'text-muted-foreground text-xs'}`}>{r.count}×</span>
                  <span className={`font-mono shrink-0 ${i === 0 ? 'text-primary text-sm' : 'text-muted-foreground text-xs'}`}>({r.pct.toFixed(1)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Winner: a ticket with the name, and the facts of the draw on its stub */}
      {showWinnerModal && winners.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={handleCloseModal}>
          <div className="ticket" role="dialog" aria-modal="true" aria-label={t.winnerModalTitle} onClick={e => e.stopPropagation()}>
            <div className="ticket-main">
              <p className="ticket-kicker">{drawTitle || t.winnerModalTitle}</p>
              {winners.length === 1 ? (
                <p className="ticket-name">{winners[0]}</p>
              ) : (
                <div className="ticket-names">
                  {winners.map((w, i) => (
                    <p key={i}>{w}</p>
                  ))}
                </div>
              )}
            </div>
            <div className="ticket-stub">
              {drawStamp && (
                <dl className="ticket-facts">
                  <div><dt>{ui.tDate}</dt><dd>{drawStamp.at.toLocaleDateString(ui.locale, { day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
                  <div><dt>{ui.tTime}</dt><dd>{drawStamp.at.toLocaleTimeString(ui.locale, { hour: '2-digit', minute: '2-digit' })}</dd></div>
                  <div><dt>{ui.tEntries}</dt><dd>{drawStamp.entries.toLocaleString(ui.locale)}</dd></div>
                </dl>
              )}
              <div className="ticket-actions">
                {customizeConfig.showRemoveButton && winnersForRemoval.some(({ wheelIdx }) => {
                  const wp = wheelIdx === 0 ? participants : extraWheels[wheelIdx - 1]?.participants ?? [];
                  return wp.length > 2;
                }) && (
                  <button onClick={handleRemoveFromModal} className="ticket-btn">
                    {t.winnerModalRemove}
                  </button>
                )}
                <button onClick={handleCloseModal} className="ticket-btn ticket-btn-solid" autoFocus>
                  {t.winnerModalClose}
                </button>
              </div>
              <p className="ticket-issuer">realwheelpicker.com</p>
            </div>
          </div>
        </div>
      )}

      {showCustomize && (
        <CustomizePanel
          config={customizeConfig}
          onChange={setCustomizeConfig}
          onClose={() => setShowCustomize(false)}
        />
      )}

      {/* Calculating overlay for multi-spin */}
      {isCalculating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-card rounded-2xl shadow-2xl p-8 text-center space-y-5 max-w-sm w-full mx-4">
            <div className="mx-auto w-10 h-10 rounded-full border-4 border-muted border-t-primary animate-spin" aria-hidden="true" />
            <div>
              <p className="text-xl font-bold text-foreground">{ui.running(multiplier.toLocaleString())}</p>
              <p className="text-sm text-muted-foreground mt-1">{ui.computing}</p>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-100"
                style={{ width: `${calcProgress}%` }}
              />
            </div>
            <div className="flex justify-center gap-1">
              {[0,1,2,3,4].map(i => (
                <span key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        </div>
      )}


      <div className="relative z-10">
        <main className="max-w-7xl mx-auto px-4 pb-2">

          {/* MAIN AREA: 2-column on desktop — wheel right-aligned to minimize gap with panel */}
          <div className="flex flex-col lg:flex-row lg:justify-center gap-4 lg:gap-10 items-center lg:items-start">

            {/* LEFT: Wheel zone */}
            <div className="on-stage min-w-0 w-full lg:w-auto flex flex-col items-center gap-3">

              {/* Title + wheel wrapped together so title centers over the wheel */}
              <div className="flex flex-col items-center gap-2" style={wheelOffsetY !== 0 ? { marginTop: wheelOffsetY } : undefined}>

                {/* Draw title — centered above wheel */}
                {editingTitle ? (
                  <input
                    ref={titleInputRef}
                    autoFocus
                    value={drawTitle}
                    onChange={e => setDrawTitle(e.target.value)}
                    onBlur={() => setEditingTitle(false)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') setEditingTitle(false); }}
                    placeholder={ui.titlePh}
                    className="text-center text-xl md:text-2xl font-bold bg-transparent border-b-2 outline-none w-72 text-primary border-primary"
                  />
                ) : (
                  <button
                    onClick={() => setEditingTitle(true)}
                    className={`group flex items-center gap-2 transition-colors hover:text-primary ${drawTitle ? "text-xl md:text-2xl font-bold text-foreground" : "text-sm font-medium text-muted-foreground"}`}
                  >
                    <span>{drawTitle || ui.addTitle}</span>
                    <Pencil className={`shrink-0 transition-opacity ${drawTitle ? "w-4 h-4 opacity-0 group-hover:opacity-50" : "w-3.5 h-3.5 opacity-60"}`} />
                  </button>
                )}

                {/* Wheels row */}
                <div ref={stageRef} className={`flex flex-row flex-nowrap gap-2 justify-center items-center max-w-full ${totalWheels > 1 ? "overflow-x-auto" : "wheel-stage"}`}>
                  {Array.from({ length: totalWheels }, (_, idx) => (
                    <SpinningWheel
                      key={idx}
                      participants={getWheelParticipants(idx)}
                      isSpinning={wheelIsSpinning[idx] ?? false}
                      onComplete={handleWheelComplete(idx)}
                      mode="simple"
                      winnersCount={1}
                      onSpin={() => handleWheelSpin(idx)}
                      onTick={customizeConfig.spinSoundEnabled
                        ? () => playTick(customizeConfig.tickSound)
                        : undefined}
                      colors={WHEEL_THEMES[customizeConfig.theme]?.colors}
                      borderStyle={customizeConfig.borderStyle}
                      backgroundImage={idx === 0 ? (wheelBgImage ?? undefined) : undefined}
                      size={wheelSize}
                      spinDuration={customizeConfig.spinDuration}
                      clickToSpinLabel={t.clickToSpin}
                      clickToSpinSub={t.clickToSpinSub}
                      compact={totalWheels > 1}
                      wheelShape={customizeConfig.wheelShape}
                      hubTheme={customizeConfig.hubTheme}
                      marquee={totalWheels === 1}
                      onPointerColor={totalWheels === 1 ? setGlow : undefined}
                    />
                  ))}
                </div>

              </div>{/* end title+wheel centering wrapper */}

              {/* Toolbar: Save | Share | Add Image | Fullscreen */}
              <div className="order-last flex items-center justify-center gap-1 px-1 flex-wrap">
                {/* Publishing needs the database; the build has no Supabase settings yet,
                    so the button would always end on "could not save". */}
                {supabaseEnabled && (
                <button
                    onClick={() => setConfirmPublish(true)}
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-foreground/[0.06] transition-colors text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
                    title={ui.pubTitle}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>{isSaving ? t.toolbarSaving : t.toolbarSave}</span>
                  </button>
                )}
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-foreground/[0.06] transition-colors text-xs font-medium text-muted-foreground hover:text-foreground"
                  title="Copy shareable link"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{t.share}</span>
                </button>
                <a
                  href={`/spin-wheel-widget?${embedQuery(
                    displayParticipants.map(p => p.pseudo.trim().slice(0, 60)).filter(Boolean).slice(0, EMBED_MAX_ENTRIES),
                    (drawTitle || "").trim().slice(0, 60),
                    isEmbedLang(language) ? language : "en",
                    false,
                  )}`}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-foreground/[0.06] transition-colors text-xs font-medium text-muted-foreground hover:text-foreground"
                  title={ui.embedTitle}
                >
                  <Code className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{ui.embed}</span>
                </a>
                <button
                  onClick={() => imgInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-foreground/[0.06] transition-colors text-xs font-medium text-muted-foreground hover:text-foreground"
                  title="Add background image to wheel"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{wheelBgImage ? t.toolbarChangeImage : t.toolbarAddImage}</span>
                </button>
                <input ref={imgInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                {wheelBgImage && (
                  <button
                    onClick={() => setWheelBgImage(null)}
                    className="px-2 py-1.5 rounded-xl border border-border bg-card/60 hover:border-destructive/40 transition-all text-xs text-muted-foreground hover:text-destructive"
                    title="Remove image"
                  >✕</button>
                )}
                {/* Full screen is of no use on a phone (and iPhones do not offer it). */}
                <span className="hidden sm:inline-flex"><FullscreenButton /></span>
              </div>

              {/* Spin button + multiplier dropdown (single wheel only) */}
              {totalWheels === 1 && !wheelIsSpinning[0] && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 justify-center">
                    <DrawButton onDraw={() => {
                      if (multiplier === 1) { handleDraw(); return; }
                      // Multi-spin: show calculating animation then results
                      const parts = displayParticipants;
                      if (parts.length < 2) return;
                      setIsCalculating(true);
                      setCalcProgress(0);
                      // Animate progress bar
                      const startTime = Date.now();
                      const duration = Math.min(1200 + multiplier * 0.02, 3000);
                      const tick = () => {
                        const p = Math.min((Date.now() - startTime) / duration * 100, 99);
                        setCalcProgress(p);
                        if (p < 99) requestAnimationFrame(tick);
                      };
                      requestAnimationFrame(tick);
                      // Calculate results
                      const counts: Record<string, number> = {};
                      parts.forEach(p => { counts[p.pseudo] = 0; });
                      const picks = cryptoRandomInts(multiplier, parts.length);
                      for (let i = 0; i < picks.length; i++) counts[parts[picks[i]].pseudo]++;
                      const results = Object.entries(counts)
                        .map(([name, count]) => ({ name, count, pct: (count / multiplier) * 100 }))
                        .sort((a, b) => b.count - a.count);
                      setTimeout(() => {
                        setCalcProgress(100);
                        setTimeout(() => {
                          setIsCalculating(false);
                          setMultiResults(results);
                          setSpinCount(prev => prev + multiplier);
                          increment();
                          if (customizeConfig.launchConfetti) setShowConfetti(true);
                        }, 200);
                      }, duration);
                    }} isSpinning={false} disabled={displayParticipants.length < 2} participantCount={displayParticipants.length} mode="simple" />
                    {/* Multiplier dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setShowMultiplierDropdown(v => !v)}
                        className="flex items-center justify-center gap-1.5 px-3.5 h-[53px] rounded-[14px] border-2 border-foreground/15 bg-card text-foreground font-bold text-sm hover:border-foreground/40 transition-colors min-w-[68px]"
                        title={ui.drawsCount}
                      >
                        x{multiplier.toLocaleString()}
                        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                      </button>
                      {showMultiplierDropdown && (
                        <div className="absolute bottom-full mb-1 left-0 bg-card border border-border rounded-xl shadow-2xl overflow-hidden z-30 min-w-[96px]" onClick={e => e.stopPropagation()}>
                          {MULTIPLIERS.map((m, i) => (
                            <button
                              key={m}
                              onClick={() => { setMultiplierIdx(i); setShowMultiplierDropdown(false); }}
                              className={`w-full px-4 py-2 text-sm font-bold text-left transition-colors ${multiplierIdx === i ? 'bg-primary/15 text-primary' : 'hover:bg-muted/60 text-muted-foreground'}`}
                            >
                              x{m.toLocaleString()}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Entries / Results panel */}
            <div className="w-full lg:w-80 shrink-0 bg-card rounded-2xl border border-border shadow-sm overflow-hidden">

              {/* Tabs: one per wheel, then the results. With a single wheel the
                  first tab is simply called "Entries". */}
              <div className="flex border-b border-border overflow-x-auto" role="tablist">
                {Array.from({ length: totalWheels }, (_, idx) => (
                  <button
                    key={idx}
                    role="tab"
                    aria-selected={activeTab === idx}
                    onClick={() => setActiveTab(idx)}
                    className={`panel-tab ${activeTab === idx ? 'is-active' : ''}`}
                  >
                    {totalWheels === 1 ? ui.tEntries : `${t.wheelPrefix} ${idx + 1}`}
                  </button>
                ))}
                <button
                  role="tab"
                  aria-selected={activeTab === 'results'}
                  onClick={() => setActiveTab('results')}
                  className={`panel-tab ${activeTab === 'results' ? 'is-active' : ''}`}
                >
                  {t.indexResultsTab}
                  {winnerHistory.length > 0 && <span className="panel-tab-count">{winnerHistory.length}</span>}
                </button>
              </div>

              {/* Wheel entries tab */}
              {activeTab !== 'results' && (
                <div className="p-4 space-y-3">
                  <ParticipantInput
                    mode="simple"
                    participants={activePanelParticipants}
                    onParticipantsChange={setActivePanelParticipants}
                  />
                  {activeTab === 0 && participants.length > 0 && <LocalStorageNotice mode="simple" />}

                  {/* Remove wheel button (not for wheel 1) */}
                  {(activeTab as number) > 0 && (
                    <button
                      onClick={() => removeWheel(activeTab as number)}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-destructive/30 text-xs font-medium text-destructive/70 hover:text-destructive hover:border-destructive hover:bg-destructive/5 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t.removeWheel} {t.wheelPrefix} {(activeTab as number) + 1}
                    </button>
                  )}

                  {/* Add wheel button */}
                  {totalWheels < 5 && (
                    <button
                      onClick={addWheel}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-dashed border-border hover:border-foreground/40 hover:bg-foreground/[0.04] transition-colors text-[13px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t.addWheel}
                    </button>
                  )}
                </div>
              )}

              {/* Results tab */}
              {activeTab === 'results' && (
                <div className="p-4">
                  {winnerHistory.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-muted-foreground">{t.indexNoResults}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {winnerHistory.map((draw, i) => (
                        <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-secondary/30">
                          <span className="text-xs text-muted-foreground w-6 text-right shrink-0">{winnerHistory.length - i}.</span>
                          <span className="text-sm font-medium text-foreground">{draw.join(', ')}</span>
                        </div>
                      ))}
                      <button
                        onClick={() => setWinnerHistory([])}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors mt-2 block"
                      >
                        {t.indexClearResults}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

const HomepageIsland = ({ lang }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <HomepageIslandInner />
  </LanguageProvider>
);

export default HomepageIsland;
