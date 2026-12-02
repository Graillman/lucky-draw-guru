import type { CSSProperties } from "react";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";

// The six wheel colours (defined once in system.css). They are the only vivid
// colours on the page: the interface around them stays neutral.
const seg = (...c: string[]) =>
  `conic-gradient(from -90deg, ${c.map((v, i) => `${v} ${(360 / c.length) * i}deg ${(360 / c.length) * (i + 1)}deg`).join(", ")})`;

const ROSE = "var(--rose)", ORANGE = "var(--amber-2)", AMBER = "var(--amber)";
const GREEN = "var(--emerald)", SKY = "var(--sky)", VIOLET = "var(--violet)";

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
    { title: t.indexWhyFair, text: t.indexWhyFairText },
    { title: t.indexWhyFree, text: t.indexWhyFreeText },
    { title: t.indexWhyNoSignup, text: t.indexWhyNoSignupText },
    { title: t.indexWhyPrivate, text: t.indexWhyPrivateText },
  ];

  const useCases = [
    { title: "Giveaways", desc: "Draw winners from your list of entrants.", href: "/giveaway-picker" },
    { title: "Classrooms", desc: "Call on students at random.", href: "/classroom-picker" },
    { title: "Stand-ups", desc: "Decide who goes first today.", href: "/templates/standup-order-wheel" },
    { title: "Decisions", desc: "Settle it in one spin.", href: "/decision-wheel" },
    { title: "Raffles", desc: "More tickets, more chances: weight each entry.", href: "/weighted-random-picker" },
    { title: "Party games", desc: "Truth or dare, forfeits, challenges.", href: "/party-wheel" },
  ];

  const steps = [
    { title: t.indexHowToStep1Title, text: t.indexHowToStep1Text },
    { title: t.indexHowToStep2Title, text: t.indexHowToStep2Text },
    { title: t.indexHowToStep3Title, text: t.indexHowToStep3Text },
  ];

  // No cards: headings, lists and rules (classes in system.css). The only vivid
  // colours are the small wheels that show each tool.
  return (
    <div className="page-body" style={{ paddingBottom: 0 }}>

      {/* ── How it works: first, because it sits right under the tool ── */}
      <section className="band">
        <h2 className="band-title">{t.indexHowToTitle}</h2>
        <ol className="steps" role="list">
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── The wheels ── */}
      <section className="band">
        <h2 className="band-title">One engine, six wheels.</h2>
        <p className="band-lede">
          Pick the wheel that fits the moment. All of them are free and work without an account.
        </p>
        <div className="tool-list">
          {wheels.map((w) => (
            <a key={w.href} href={w.href} className="tool">
              <span className="mini-wheel" style={{ "--mw": w.conic } as CSSProperties} aria-hidden="true" />
              <div>
                <h3 className="tool-name">{w.title}</h3>
                <p className="tool-desc">{w.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Why this wheel ── */}
      <section className="band">
        <h2 className="band-title">{t.indexWhyTitle}</h2>
        <div className="facts facts-cols">
          {why.map(({ title, text }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Use cases ── */}
      <section className="band">
        <h2 className="band-title">Used wherever people need to decide fairly.</h2>
        <div className="link-list">
          {useCases.map(({ title, desc, href }) => (
            <a key={title} href={href}>
              <h3 className="tool-name">{title}</h3>
              <p className="tool-desc">{desc}</p>
            </a>
          ))}
        </div>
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
