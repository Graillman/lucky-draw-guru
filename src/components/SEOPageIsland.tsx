import { useState, useCallback, useRef, useEffect } from "react";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { useSpinCounter } from "@/hooks/useSpinCounter";
import DrawModes from "@/components/DrawModes";
import ParticipantInput from "@/components/ParticipantInput";
import DrawButton from "@/components/DrawButton";
import WinnerResult from "@/components/WinnerResult";
import { SpinningWheel } from "@/components/SpinningWheel";
import { Roulette } from "@/components/Roulette";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { DrawTitleInput } from "@/components/DrawTitleInput";
import { WinnersCountInput } from "@/components/WinnersCountInput";
import AdvancedModeExplainer from "@/components/AdvancedModeExplainer";
import LocalStorageNotice from "@/components/LocalStorageNotice";
import { useLocalStorageParticipants } from "@/hooks/useLocalStorageParticipants";
import { ParticipantEntry } from "@/components/ParticipantInput";
import { igFromBookmarklet, instagramEntries, type IgComment, type IgPaste } from "@/lib/instagramComments";

const DEFAULT_NAMES: ParticipantEntry[] = [
  { pseudo: "Alice", weight: 1 },
  { pseudo: "Bruno", weight: 1 },
  { pseudo: "Clara", weight: 1 },
  { pseudo: "David", weight: 1 },
  { pseudo: "Emma", weight: 1 },
  { pseudo: "Fatima", weight: 1 },
];


interface UseCase {
  icon: string;
  title: string;
  description: string;
}

interface SEOPageIslandProps {
  slug: string;
  h1?: string;
  subtitle?: string;
  microText?: string;
  howItWorksTitle?: string;
  howItWorksText?: string;
  whenToUseTitle?: string;
  useCases?: UseCase[];
  seoTitle?: string;
  seoText?: string;
  faqs?: Array<{ question: string; answer: string }>;
  relatedBlogPost?: { slug: string; title: string };
  defaultParticipants?: ParticipantEntry[];
  /** Pass `true` when the hosting Astro page already renders its own
   *  hero (h1 + subtitle). Prevents the duplicate h1 bug that surfaces
   *  for slugs that have a translated `pageT.h1` (e.g. random-name-picker
   *  in FR rendered both the English hero h1 from the Astro page AND the
   *  French h1 from this island, stacked one on top of the other).
   */
  hideHero?: boolean;
}

// Pages where the "Tirage Personnalisé" (advanced/weighted) mode is relevant
// Giveaway pages: entries are accounts. The box cleans up a pasted page copy
// into @usernames, and the draw has excluded accounts and backup winners.
const SOCIAL_SLUGS = new Set([
  'twitter-giveaway-picker', 'instagram-giveaway-picker', 'tiktok-giveaway-picker',
  'youtube-giveaway-picker', 'discord-giveaway-picker', 'facebook-giveaway-picker',
  'twitch-giveaway-picker', 'reddit-giveaway-picker', 'linkedin-giveaway-picker',
]);

const normAccount = (name: string) => name.trim().replace(/^@+/, '').toLowerCase();

const ADVANCED_ALLOWED_SLUGS = new Set([
  'weighted-random-picker',
  'classroom-picker',
  'instagram-giveaway-picker',
  'tiktok-giveaway-picker',
  'youtube-giveaway-picker',
  'twitter-giveaway-picker',
  'facebook-giveaway-picker',
  'twitch-giveaway-picker',
  'reddit-giveaway-picker',
  'linkedin-giveaway-picker',
  'discord-giveaway-picker',
]);

// Several winners can be drawn with the roulette (one ball per winner) or with
// the wheel. Labels of the switch, by language.
const ANIM_UI: Record<string, { label: string; wheel: string; roulette: string; launch: string; again: string }> = {
  en: { label: "Animation", wheel: "Wheel", roulette: "Roulette", launch: "Spin the Roulette", again: "Spin again" },
  fr: { label: "Animation", wheel: "Roue", roulette: "Roulette", launch: "Lancer la roulette", again: "Relancer la roulette" },
  es: { label: "Animación", wheel: "Rueda", roulette: "Ruleta", launch: "Girar la ruleta", again: "Girar de nuevo" },
  de: { label: "Animation", wheel: "Rad", roulette: "Roulette", launch: "Roulette drehen", again: "Erneut drehen" },
  pt: { label: "Animação", wheel: "Roda", roulette: "Roleta", launch: "Girar a roleta", again: "Girar novamente" },
  it: { label: "Animazione", wheel: "Ruota", roulette: "Roulette", launch: "Gira la roulette", again: "Gira di nuovo" },
};

const SEOPageIslandInner = ({ slug, h1, subtitle, microText, howItWorksTitle, howItWorksText, whenToUseTitle, useCases, seoTitle, seoText, faqs, relatedBlogPost, defaultParticipants: propDefaults, hideHero }: SEOPageIslandProps) => {
  const { participants, setParticipants, isLoaded } = useLocalStorageParticipants();
  const { t, language } = useLanguage();
  const allowAdvanced = ADVANCED_ALLOWED_SLUGS.has(slug);
  const [mode, setMode] = useState<"simple" | "advanced">(
    slug === "weighted-random-picker" ? "advanced" : "simple"
  );
  const [winners, setWinners] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [drawTitle, setDrawTitle] = useState("");
  const [winnersCount, setWinnersCount] = useState(1);
  const wheelSectionRef = useRef<HTMLDivElement>(null);

  const pageDefaults = propDefaults ?? DEFAULT_NAMES;
  // Until the visitor edits the list, the example names are shown in the box as
  // well as on the wheel (the box used to say "0 participants" under a wheel
  // full of names). They are only saved once the visitor changes something.
  const [touched, setTouched] = useState(false);
  const editableList = !touched && participants.length === 0 ? pageDefaults : participants;
  const handleListChange = useCallback((next: ParticipantEntry[]) => {
    setTouched(true);
    setParticipants(next);
  }, [setParticipants]);
  const isSocial = SOCIAL_SLUGS.has(slug);
  // Accounts that may not win (the host, the team): kept in the list, left out of the draw.
  const [excludeText, setExcludeText] = useState("");
  const excluded = new Set(excludeText.split(/[\s,;]+/).map(normAccount).filter(Boolean));
  const eligible = excluded.size ? editableList.filter(p => !excluded.has(normAccount(p.pseudo))) : editableList;
  const excludedCount = editableList.length - eligible.length;
  const displayParticipants = eligible.length >= 2 ? eligible : pageDefaults;
  // The official draw page (ProDraw) takes the list in its address, after the #:
  // one line per entry, so "each comment is an entry" keeps its extra chances.
  const openOfficialDraw = () => {
    const lines: string[] = [];
    for (const p of eligible) for (let i = 0; i < Math.max(1, Math.round(p.weight || 1)); i++) lines.push(p.pseudo);
    const bytes = new TextEncoder().encode(JSON.stringify({ n: lines.slice(0, 20000), ti: drawTitle || '' }));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    window.location.href = '/wheel-spinner-for-presentations#w=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  // Instagram: comments read from a pasted post page, and the giveaway's rules.
  // Changing a rule rebuilds the list from the pasted comments.
  const [ig, setIg] = useState<{ paste: IgPaste; base: string[]; asPasted: string } | null>(null);
  const [minTags, setMinTags] = useState(0);
  const [eachComment, setEachComment] = useState(false);
  const [keepPostAuthor, setKeepPostAuthor] = useState(false);
  const [requiredWord, setRequiredWord] = useState("");
  const [igNoteOpen, setIgNoteOpen] = useState(true);
  const igOpts = { minTags, includePostAuthor: keepPostAuthor, requiredWord };
  const igStats = ig ? instagramEntries(ig.paste, igOpts) : null;
  const handleInstagramPaste = useCallback((paste: IgPaste, base: string[], asPasted: string) => {
    setIgNoteOpen(true);
    setIg((prev) => {
      if (!prev) return { paste, base, asPasted };
      // Another copy of the post (more comments loaded): add the comments not seen yet.
      const key = (c: IgComment) => `${c.author.toLowerCase()}\n${c.text}`;
      const known = new Set(prev.paste.comments.map(key));
      return {
        paste: {
          postAuthor: prev.paste.postAuthor ?? paste.postAuthor,
          comments: [...prev.paste.comments, ...paste.comments.filter((c) => !known.has(key(c)))],
        },
        base: prev.base,
        asPasted,
      };
    });
  }, []);
  useEffect(() => {
    if (!ig) return;
    const stats = instagramEntries(ig.paste, { minTags, includePostAuthor: keepPostAuthor, requiredWord });
    const seen = new Set<string>();
    const list: ParticipantEntry[] = [];
    for (const line of ig.base) {
      const k = normAccount(line);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      list.push({ pseudo: line, weight: 1 });
    }
    for (const name of stats.names) {
      const k = normAccount(name);
      if (seen.has(k)) continue;
      seen.add(k);
      list.push({ pseudo: name, weight: eachComment ? stats.commentsPerAccount.get(k) ?? 1 : 1 });
    }
    handleListChange(list);
  }, [ig, minTags, eachComment, keepPostAuthor, requiredWord, handleListChange]);

  // Comments sent by the Instagram bookmark (see igBookmarklet): this tab was
  // opened by it at #from-instagram; it says "ready" to the Instagram tab and
  // takes the comments posted back, from www.instagram.com only.
  const [igWaiting, setIgWaiting] = useState(false);
  useEffect(() => {
    if (!isSocial || window.location.hash !== "#from-instagram") return;
    setIgWaiting(true);
    const opener = window.opener as Window | null;
    const ping = () => {
      try {
        opener?.postMessage({ rwp: "ready" }, "https://www.instagram.com");
      } catch {
        /* the Instagram tab was closed */
      }
    };
    ping();
    const timer = window.setInterval(ping, 1500);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://www.instagram.com") return;
      const paste = igFromBookmarklet(e.data);
      if (!paste) return;
      window.clearInterval(timer);
      setIgWaiting(false);
      handleInstagramPaste(paste, [], "");
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {
        /* keep the address as it is */
      }
      wheelSectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [isSocial, handleInstagramPaste]);
  const keepIgTextAsPasted = () => {
    if (!ig) return;
    const lines = [...new Set(ig.asPasted.split(/[\n,]+/).map((l) => l.trim()).filter(Boolean))];
    setIg(null);
    handleListChange(lines.map((pseudo) => ({ pseudo, weight: 1 })));
  };
  const wheelMode = ig && eachComment ? "advanced" : mode;
  // Backup winners, drawn after the winners, in case a winner does not answer.
  const [backups, setBackups] = useState(0);
  const maxBackups = Math.max(0, Math.min(5, displayParticipants.length - 1 - winnersCount));
  const backupsUsed = isSocial ? Math.min(backups, maxBackups) : 0;
  const totalWinners = winnersCount + backupsUsed;

  // The roulette or the wheel: the visitor's choice is kept on this device;
  // until there is one, the roulette takes the draws with several winners.
  const [animChoice, setAnimChoice] = useState<"wheel" | "roulette" | null>(null);
  useEffect(() => {
    try {
      const v = localStorage.getItem("rwp:anim");
      if (v === "wheel" || v === "roulette") setAnimChoice(v);
    } catch {}
  }, []);
  const anim = animChoice ?? (totalWinners > 1 ? "roulette" : "wheel");
  const chooseAnim = (v: "wheel" | "roulette") => {
    setAnimChoice(v);
    try { localStorage.setItem("rwp:anim", v); } catch {}
  };
  const animUi = ANIM_UI[language] ?? ANIM_UI.en;
  const [showConfetti, setShowConfetti] = useState(false);

  // Social proof counter
  const { globalCount, increment } = useSpinCounter({ withCount: true });
  // Draw history: last 5 results with timestamps
  const [drawHistory, setDrawHistory] = useState<Array<{ winners: string[]; time: number }>>([]);
  // Countdown timer (null = off)
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownEnabled, setCountdownEnabled] = useState(false);

  // Resolve page content from translations or fall back to English config props
  const pageT = t.seoPages?.[slug];
  const displayH1 = pageT?.h1 ?? h1;
  const displaySubtitle = pageT?.subtitle ?? subtitle;
  const displayMicroText = pageT?.microText ?? microText;
  const displayHowItWorksTitle = pageT?.howItWorksTitle ?? howItWorksTitle;
  const displayHowItWorksText = pageT?.howItWorksText ?? howItWorksText;
  const displayWhenToUseTitle = pageT?.whenToUseTitle ?? whenToUseTitle;
  const displayUseCases = pageT?.useCases ?? useCases;
  const displaySeoTitle = pageT?.seoTitle ?? seoTitle;
  const displaySeoText = pageT?.seoText ?? seoText;
  const displayFaqs = pageT?.faqs ?? faqs;

  // Load draw history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`rw_hist_${slug}`);
      if (saved) setDrawHistory(JSON.parse(saved));
    } catch {}
  }, [slug]);

  // Countdown: tick down every second, spin at 0
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setIsSpinning(true);
      setWinners([]);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c !== null ? c - 1 : null), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // A wheel partly off screen is brought into view before it spins; returns
  // the time to wait for the scroll.
  const scrollToWheel = useCallback(() => {
    const box = wheelSectionRef.current?.getBoundingClientRect();
    if (!box || (box.top >= 0 && box.bottom <= window.innerHeight + 40)) return 0;
    wheelSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    return 300;
  }, []);

  const handleDraw = useCallback(() => {
    if (isSpinning || countdown !== null || displayParticipants.length < 2) return;
    setWinners([]);
    const wait = scrollToWheel();
    if (countdownEnabled) {
      setTimeout(() => setCountdown(3), wait);
    } else {
      setTimeout(() => setIsSpinning(true), wait);
    }
  }, [isSpinning, countdown, countdownEnabled, displayParticipants.length, scrollToWheel]);

  const [winColor, setWinColor] = useState<string | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  const handleWheelComplete = useCallback((selectedWinners: string[], color?: string) => {
    if (selectedWinners.length > 0) setShowConfetti(true);
    setWinColor(color);
    setDrawCount((n) => n + 1);
    setWinners(selectedWinners);
    setIsSpinning(false);
    increment();
    const entry = { winners: selectedWinners.slice(0, winnersCount), time: Date.now() };
    setDrawHistory(prev => {
      const updated = [entry, ...prev].slice(0, 5);
      try { localStorage.setItem(`rw_hist_${slug}`, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, [slug, increment, winnersCount]);

  const handleRelaunch = useCallback(() => { setWinners([]); handleDraw(); }, [handleDraw]);

  const handleRemoveWinnersAndRespin = useCallback(() => {
    if (winners.length > 0) {
      const updatedParticipants = editableList.filter(p => !winners.includes(p.pseudo));
      handleListChange(updatedParticipants);
      setWinners([]);
      if (updatedParticipants.length >= 2) setTimeout(() => setIsSpinning(true), 100);
    }
  }, [winners, editableList, handleListChange]);

  // The whole page is rendered on the server (it used to send only a grey
  // placeholder until the saved list was read, so none of the text below was in
  // the HTML). Until the saved list is known the wheel shows the example names.
  const launch = (
    <DrawButton
      onDraw={handleDraw}
      isSpinning={isSpinning}
      disabled={displayParticipants.length < 2}
      participantCount={displayParticipants.length}
      mode={mode}
      label={anim === "roulette" ? animUi.launch : undefined}
    />
  );
  const useCaseCols = displayUseCases && displayUseCases.length % 3 === 0 ? "facts facts-cols is-three" : "facts facts-cols";

  return (
    <div>
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      {/* Hero: only when the page has not written its own */}
      {!hideHero && (displayH1 || displaySubtitle) && (
        <section className="page-hero is-compact">
          {displayH1 && <h1>{displayH1}</h1>}
          {displaySubtitle && <p>{displaySubtitle}</p>}
        </section>
      )}

      {/* The tool: the wheel as large as the screen allows, the list and the options beside it */}
      <div className="ws-bleed">
        <div className="ws">
          <section ref={wheelSectionRef} className="ws-stage">
            {countdown !== null && (
              <div className="tool-countdown" aria-live="assertive">{countdown === 0 ? "" : countdown}</div>
            )}
            {drawTitle && <h2 className="tool-title">{drawTitle}</h2>}
            {/* The roulette throws one ball per winner. The wheel lands on the first
                winner and draws the others without repeats; the ticket lists them all. */}
            {anim === "roulette" ? (
              <Roulette
                participants={displayParticipants}
                isSpinning={isSpinning}
                onComplete={handleWheelComplete}
                onSpin={handleDraw}
                mode={wheelMode}
                winnersCount={totalWinners}
              />
            ) : (
              <SpinningWheel
                participants={displayParticipants}
                isSpinning={isSpinning}
                onComplete={handleWheelComplete}
                onSpin={handleDraw}
                mode={wheelMode}
                winnersCount={totalWinners}
                clickToSpinLabel="Click to spin"
              />
            )}
            <div className="ws-launch-mobile">{!isSpinning && launch}</div>
            {winners.length > 0 && !isSpinning && (
              <WinnerResult
                overlay
                onClose={() => setWinners([])}
                winners={winners}
                onRelaunch={handleRelaunch}
                onRemoveWinnersAndRespin={handleRemoveWinnersAndRespin}
                canRemoveWinners={editableList.length > winners.length + 1}
                backups={backupsUsed}
                entries={displayParticipants.length}
                drawTitle={drawTitle}
                mode={mode}
                accent={winColor}
                drawNumber={drawCount}
                againLabel={anim === "roulette" ? animUi.again : undefined}
              />
            )}
          </section>

          <aside className="ws-panel">
            <div className="ws-panel-body">
          {allowAdvanced && <DrawModes mode={mode} onModeChange={setMode} />}
          {mode === "advanced" && <AdvancedModeExplainer participants={editableList} mode={mode} />}
          <ParticipantInput
            fill={mode !== "advanced"}
            mode={mode}
            participants={editableList}
            onParticipantsChange={handleListChange}
            smartPaste={isSocial}
            exampleList={!touched && participants.length === 0}
            onInstagramPaste={isSocial ? handleInstagramPaste : undefined}
          />
          {igWaiting && !ig && (
            <div className="rounded-lg bg-foreground/[0.05] px-3 py-2 text-xs leading-relaxed text-foreground" role="status">
              <p><span className="font-semibold">Waiting for the comments from Instagram…</span> They appear here as soon as the Instagram tab has read them. Keep that tab open.</p>
              <button type="button" className="mt-1 underline underline-offset-2 text-muted-foreground hover:text-foreground" onClick={() => setIgWaiting(false)}>Cancel</button>
            </div>
          )}
          {ig && igStats && igNoteOpen && (
            <div className="rounded-lg bg-foreground/[0.05] px-3 py-2 text-xs leading-relaxed text-foreground" role="status">
              <p>
                <span className="font-semibold">
                  {igStats.names.length} {igStats.names.length === 1 ? "account" : "accounts"} from {ig.paste.comments.length} Instagram {ig.paste.comments.length === 1 ? "comment" : "comments"}
                </span>
                {igStats.repeats > 0 && (eachComment
                  ? <>, {igStats.repeats} extra {igStats.repeats === 1 ? "comment counts" : "comments count"} as extra chances</>
                  : <>, {igStats.repeats} extra {igStats.repeats === 1 ? "comment" : "comments"} from the same accounts counted once</>)}.
                {ig.paste.postAuthor && !keepPostAuthor && igStats.hostComments > 0 && <> @{ig.paste.postAuthor} left out: it published the post.</>}
                {requiredWord.trim() && igStats.withoutWord > 0 && <> {igStats.withoutWord} {igStats.withoutWord === 1 ? "comment does" : "comments do"} not contain “{requiredWord.trim()}”.</>}
                {minTags > 0 && igStats.tooFewTags > 0 && <> {igStats.tooFewTags} {igStats.tooFewTags === 1 ? "comment tags" : "comments tag"} fewer than {minTags} {minTags === 1 ? "account" : "accounts"}.</>}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                {ig.paste.postAuthor && !keepPostAuthor && igStats.hostComments > 0 && (
                  <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setKeepPostAuthor(true)}>Put it back</button>
                )}
                {ig.asPasted && (
                  <button type="button" className="underline underline-offset-2 text-muted-foreground hover:text-foreground" onClick={keepIgTextAsPasted}>Keep the text as pasted</button>
                )}
                <button type="button" className="underline underline-offset-2 text-muted-foreground hover:text-foreground" onClick={() => setIgNoteOpen(false)}>Close</button>
              </div>
            </div>
          )}
          {isLoaded && participants.length > 0 && <LocalStorageNotice mode="simple" />}
          <div className="opt-list">
            <DrawTitleInput title={drawTitle} onTitleChange={setDrawTitle} />
            <WinnersCountInput
              count={winnersCount}
              onCountChange={setWinnersCount}
              maxWinners={Math.max(1, displayParticipants.length - 1)}
            />
            <div className="opt-row">
              <span className="opt-label" id="anim-label">{animUi.label}</span>
              <div className="seg is-inline" role="radiogroup" aria-labelledby="anim-label">
                {(["wheel", "roulette"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={anim === v}
                    disabled={isSpinning}
                    className={`seg-item${anim === v ? " is-active" : ""}`}
                    onClick={() => chooseAnim(v)}
                  >
                    {animUi[v]}
                  </button>
                ))}
              </div>
            </div>
            {isSocial && (
              <>
                <div className="opt-row">
                  <span className="opt-label" id="backups-label" title="Drawn after the winners, used in order if a winner does not answer.">Backup winners</span>
                  <div className="stepper" role="group" aria-labelledby="backups-label">
                    <button type="button" onClick={() => setBackups(Math.max(0, backupsUsed - 1))} disabled={backupsUsed <= 0} aria-label="−1">−</button>
                    <output className="stepper-value" aria-live="polite">{backupsUsed}</output>
                    <button type="button" onClick={() => setBackups(Math.min(maxBackups, backupsUsed + 1))} disabled={backupsUsed >= maxBackups} aria-label="+1">+</button>
                  </div>
                </div>
                {ig && (
                  <>
                    <div className="opt-row">
                      <span className="opt-label" id="tags-label" title="A comment counts only if it tags at least this many other accounts.">Tagged friends required</span>
                      <div className="stepper" role="group" aria-labelledby="tags-label">
                        <button type="button" onClick={() => setMinTags(Math.max(0, minTags - 1))} disabled={minTags <= 0} aria-label="−1">−</button>
                        <output className="stepper-value" aria-live="polite">{minTags}</output>
                        <button type="button" onClick={() => setMinTags(Math.min(5, minTags + 1))} disabled={minTags >= 5} aria-label="+1">+</button>
                      </div>
                    </div>
                    <div className="opt-row">
                      <label htmlFor="ig-word" className="opt-label" title="Only comments containing this word or hashtag count. Capitals and accents do not matter.">Required word</label>
                      <input
                        id="ig-word"
                        value={requiredWord}
                        onChange={(e) => setRequiredWord(e.target.value)}
                        placeholder="e.g. #giveaway"
                        maxLength={40}
                        className="opt-input"
                      />
                    </div>
                    <label className="opt-row" style={{ cursor: "pointer" }} title="Someone who commented three times gets three times the chances. Off: one entry per account.">
                      <span className="opt-label">Each comment is an entry</span>
                      <input
                        type="checkbox"
                        className="switch"
                        checked={eachComment}
                        onChange={(e) => setEachComment(e.target.checked)}
                      />
                    </label>
                  </>
                )}
                <div className="opt-row">
                  <label htmlFor="exclude-accounts" className="opt-label">Exclude</label>
                  <input
                    id="exclude-accounts"
                    value={excludeText}
                    onChange={(e) => setExcludeText(e.target.value)}
                    placeholder="@yourbrand, @teammate"
                    className="opt-input"
                    aria-describedby={excludedCount > 0 ? "exclude-hint" : undefined}
                  />
                </div>
                {excludedCount > 0 && (
                  <p id="exclude-hint" className="text-xs text-muted-foreground" style={{ marginTop: "0.375rem" }}>
                    {excludedCount} {excludedCount === 1 ? "account is" : "accounts are"} in the list but cannot win.
                  </p>
                )}
              </>
            )}
            <label className="opt-row" style={{ cursor: "pointer" }} title="Shows 3, 2, 1 before each spin. Handy on a stream or in front of a class.">
              <span className="opt-label">3-2-1 countdown</span>
              <input
                type="checkbox"
                className="switch"
                checked={countdownEnabled}
                onChange={(e) => setCountdownEnabled(e.target.checked)}
              />
            </label>
          </div>
          {isSocial && (
            <p className="text-sm" style={{ marginTop: "0.875rem" }}>
              <button type="button" className="link-ink font-semibold" onClick={openOfficialDraw}>Run it as an official draw, with a certificate</button>
              <span className="block text-xs text-muted-foreground" style={{ marginTop: "0.125rem" }}>Same list, equal chances, a result sealed before the spin and a link anyone can check.</span>
            </p>
          )}
            </div>
            <div className="ws-panel-foot">
              <div className="ws-launch-desk">{!isSpinning && launch}</div>
            </div>
          </aside>
        </div>
      </div>

      {/* Recent draws on this device */}
      {drawHistory.length > 0 && (
        <div className="draw-log" style={{ marginTop: "2.5rem" }}>
          <div className="draw-log-head">
            <span>Recent draws</span>
            <button
              type="button"
              onClick={() => {
                setDrawHistory([]);
                try { localStorage.removeItem(`rw_hist_${slug}`); } catch {}
              }}
              className="font-medium text-muted-foreground hover:text-foreground underline underline-offset-2"
            >
              Clear
            </button>
          </div>
          {drawHistory.map((entry, i) => {
            const diff = Math.floor((Date.now() - entry.time) / 1000);
            const rel = diff < 60 ? "just now" : diff < 3600 ? `${Math.floor(diff / 60)} min ago` : `${Math.floor(diff / 3600)} h ago`;
            return (
              <div key={i} className="draw-log-row">
                <span className="font-medium text-foreground">{entry.winners.join(", ")}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{rel}</span>
              </div>
            );
          })}
        </div>
      )}

      {globalCount > 500 && (
        <p className="text-center text-xs text-muted-foreground" style={{ marginTop: "1.5rem" }}>
          {new Intl.NumberFormat("en-US").format(globalCount)} spins on this site so far
        </p>
      )}

      {/* How it works */}
      {(displayHowItWorksTitle || displayHowItWorksText) && (
        <section className="band band-ruled band-split">
          {displayHowItWorksTitle && <h2 className="band-title">{displayHowItWorksTitle}</h2>}
          {displayHowItWorksText && <p className="doc-p">{displayHowItWorksText}</p>}
        </section>
      )}

      {/* When to use it */}
      {displayWhenToUseTitle && displayUseCases && displayUseCases.length > 0 && (
        <section className="band band-ruled">
          <h2 className="band-title">{displayWhenToUseTitle}</h2>
          <div className={useCaseCols}>
            {displayUseCases.map((useCase, i) => (
              <div key={i}>
                <h3>{useCase.title}</h3>
                <p>{useCase.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Longer explanation */}
      {(displaySeoTitle || displaySeoText) && (
        <section className="band band-ruled band-split">
          {displaySeoTitle && <h2 className="band-title">{displaySeoTitle}</h2>}
          <div>
            {displaySeoText && <p className="doc-p" dangerouslySetInnerHTML={{ __html: displaySeoText }} />}
            {relatedBlogPost && (
              <p className="doc-p" style={{ marginTop: "1rem" }}>
                {t.relatedBlogPostLabel} <a href={relatedBlogPost.slug}>{relatedBlogPost.title}</a>
              </p>
            )}
          </div>
        </section>
      )}

      {/* Questions */}
      {displayFaqs && displayFaqs.length > 0 && (
        <section className="band band-ruled band-split">
          <h2 className="band-title">{t.faqsTitle}</h2>
          <div className="faq">
            {displayFaqs.map(({ question, answer }, i) => (
              <details key={i}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

const SEOPageIsland = (props: SEOPageIslandProps) => (
  <LanguageProvider>
    <SEOPageIslandInner {...props} />
  </LanguageProvider>
);

export default SEOPageIsland;
