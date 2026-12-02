import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowRight, Check, Gift, GraduationCap, Lock, PartyPopper,
  ShieldCheck, Shuffle, Trophy, UserX, Users,
} from "lucide-react";

// The six wheel colours (defined once in system.css). They are the only vivid
// colours on the page: the interface around them stays neutral.
const seg = (...c: string[]) =>
  `conic-gradient(from -90deg, ${c.map((v, i) => `${v} ${(360 / c.length) * i}deg ${(360 / c.length) * (i + 1)}deg`).join(", ")})`;

const ROSE = "var(--rose)", ORANGE = "var(--amber-2)", AMBER = "var(--amber)";
const GREEN = "var(--emerald)", SKY = "var(--sky)", VIOLET = "var(--violet)";

// Small static wheel used as the "product shot" of each card.
const MiniWheel = ({ conic }: { conic: string }) => (
  <div
    className="relative w-20 h-20 rounded-full shrink-0"
    style={{ background: conic, boxShadow: "0 8px 20px -10px rgb(0 0 0 / 0.4)" }}
    aria-hidden="true"
  >
    <div className="absolute rounded-full bg-card" style={{ inset: "36%", boxShadow: "0 1px 2px rgb(0 0 0 / 0.25)" }} />
    <div
      className="absolute bg-foreground"
      style={{ right: "-5px", top: "50%", transform: "translateY(-50%)", width: "9px", height: "12px", clipPath: "polygon(0 50%, 100% 0, 100% 100%)" }}
    />
  </div>
);

const HomepageSEOIslandInner = () => {
  const { t } = useLanguage();

  const wheels = [
    {
      title: "Wheel of Names",
      desc: "Paste a list, spin, and pick one name or several.",
      href: "/wheel-of-names",
      conic: seg(ROSE, ORANGE, AMBER, GREEN, SKY, VIOLET),
    },
    {
      title: "Weighted wheel",
      desc: "Give each entry its own odds, then check them with a 10,000-spin simulation.",
      href: "/weighted-random-picker",
      conic: "conic-gradient(from -90deg, var(--sky) 0deg 180deg, var(--emerald) 180deg 270deg, var(--amber) 270deg 330deg, var(--rose) 330deg 360deg)",
    },
    {
      title: "Giveaway picker",
      desc: "Paste your entrants or comments and draw one or several winners.",
      href: "/giveaway-picker",
      conic: seg(VIOLET, ROSE, ORANGE, AMBER, VIOLET, ROSE, ORANGE, AMBER),
    },
    {
      title: "Presentation wheel",
      desc: "A clean wheel with a full-screen stage mode for meetings, classes and live events.",
      href: "/wheel-spinner-for-presentations",
      conic: seg("#0a66e8", "#5aa5ff", "#0a3f9c", "#9cc8ff", "#0a66e8", "#5aa5ff", "#0a3f9c", "#9cc8ff"),
    },
    {
      title: "Fantasy wheel",
      desc: "Arcane, dragon and forest themes for game nights and loot tables.",
      href: "/fantasy-wheel-spinner",
      conic: seg("#3b2a6b", "#b98a2f", "#6b3fa0", "#1f2a52", "#8f6a1f", "#4a2f7a"),
    },
    {
      title: "Yes or No wheel",
      desc: "One spin for a quick decision.",
      href: "/yes-no-wheel",
      conic: seg(GREEN, ROSE, GREEN, ROSE, GREEN, ROSE),
    },
  ];

  const why = [
    { Icon: ShieldCheck, title: t.indexWhyFair, text: t.indexWhyFairText },
    { Icon: Check, title: t.indexWhyFree, text: t.indexWhyFreeText },
    { Icon: UserX, title: t.indexWhyNoSignup, text: t.indexWhyNoSignupText },
    { Icon: Lock, title: t.indexWhyPrivate, text: t.indexWhyPrivateText },
  ];

  const useCases = [
    { Icon: Gift, title: "Giveaways", desc: "Draw winners from your list of entrants.", href: "/giveaway-picker" },
    { Icon: GraduationCap, title: "Classrooms", desc: "Call on students at random.", href: "/classroom-picker" },
    { Icon: Users, title: "Stand-ups", desc: "Decide who goes first today.", href: "/templates/standup-order-wheel" },
    { Icon: Shuffle, title: "Decisions", desc: "Settle it in one spin.", href: "/decision-wheel" },
    { Icon: Trophy, title: "Raffles", desc: "More tickets, more chances: weight each entry.", href: "/weighted-random-picker" },
    { Icon: PartyPopper, title: "Party games", desc: "Truth or dare, forfeits, challenges.", href: "/party-wheel" },
  ];

  const steps = [
    { n: "1", title: t.indexHowToStep1Title, text: t.indexHowToStep1Text },
    { n: "2", title: t.indexHowToStep2Title, text: t.indexHowToStep2Text },
    { n: "3", title: t.indexHowToStep3Title, text: t.indexHowToStep3Text },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 space-y-24">

      {/* ── The wheels ── */}
      <section className="pt-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">One engine, six wheels.</h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Pick the wheel that fits the moment. All of them are free and work without an account.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wheels.map((w) => (
            <a
              key={w.href}
              href={w.href}
              className="lift-ed group flex items-center gap-5 p-5 rounded-2xl border border-border bg-card no-underline"
            >
              <MiniWheel conic={w.conic} />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-foreground">{w.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{w.desc}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Open
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Why this wheel ── */}
      <section>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground max-w-2xl">{t.indexWhyTitle}</h2>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {why.map(({ Icon, title, text }) => (
            <div key={title}>
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Use cases ── */}
      <section>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground max-w-2xl">
          Used wherever people need to decide fairly.
        </h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {useCases.map(({ Icon, title, desc, href }) => (
            <a key={title} href={href} className="group bg-card p-6 no-underline transition-colors hover:bg-muted">
              <Icon className="w-5 h-5 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-foreground">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="rounded-3xl border border-border bg-card px-6 py-10 md:px-12 md:py-14">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">{t.indexHowToTitle}</h2>
        <ol className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <li key={step.n} className="flex gap-4 items-start">
              <span className="w-8 h-8 rounded-full border border-border text-sm font-semibold text-foreground flex items-center justify-center shrink-0 tabular-nums">
                {step.n}
              </span>
              <div>
                <p className="text-base font-semibold text-foreground">{step.title}</p>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

    </div>
  );
};

const HomepageSEOIsland = ({ lang }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <HomepageSEOIslandInner />
  </LanguageProvider>
);

export default HomepageSEOIsland;
