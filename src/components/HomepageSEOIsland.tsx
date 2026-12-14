import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";
import { ToolChip, toolVars, type ToolIconName } from "@/components/ToolIcon";
import StepArt, { type StepScene } from "@/components/bands/StepArt";

// The sections under the home's tool, in the markup of the shared sections
// (components/bands, styles in system.css): cards for the steps with a drawn
// scene each, one tile per wheel in its own colour and glyph (the chips of the
// top bar), facts as cards, use cases as links.
const SCENES: StepScene[] = ["list", "wheel", "winner"];

const HomepageSEOIslandInner = () => {
  const { t } = useLanguage();

  const wheels = [
    {
      title: "Wheel of Names",
      desc: "Paste a list, spin, and pick one name or several.",
      href: "/wheel-of-names",
      icon: "names" as ToolIconName,
    },
    {
      title: "Weighted wheel",
      desc: "Give each entry its own odds, then check them with a 10,000-spin simulation.",
      href: "/weighted-random-picker",
      icon: "weighted" as ToolIconName,
    },
    {
      title: "Giveaway picker",
      desc: "Paste your entrants or comments and draw one or several winners.",
      href: "/giveaway-picker",
      icon: "giveaway" as ToolIconName,
    },
    {
      title: "Presentation wheel",
      desc: "A clean wheel with a full-screen stage mode for meetings, classes and live events.",
      href: "/wheel-spinner-for-presentations",
      icon: "presentation" as ToolIconName,
    },
    {
      title: "Fantasy wheel",
      desc: "Arcane, dragon and forest themes for game nights and loot tables.",
      href: "/fantasy-wheel-spinner",
      icon: "fantasy" as ToolIconName,
    },
    {
      title: "Yes or No wheel",
      desc: "One spin for a quick decision.",
      href: "/yes-no-wheel",
      icon: "yesno" as ToolIconName,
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

  return (
    <div className="page-body" style={{ paddingBottom: 0 }}>

      {/* ── How it works: first, because it sits right under the tool ── */}
      <section className="band">
        <h2 className="band-title">{t.indexHowToTitle}</h2>
        <ol className="steps" role="list">
          {steps.map((step, i) => (
            <li key={step.title} className="has-art">
              <span className="step-art-box"><StepArt scene={SCENES[i]} /></span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── The wheels ── */}
      <section className="band is-tinted">
        <h2 className="band-title">One engine, six wheels.</h2>
        <p className="band-lede">
          Pick the wheel that fits the moment. All of them are free and work without an account.
        </p>
        <div className="tool-list">
          {wheels.map((w) => (
            <a key={w.href} href={w.href} className="tool" style={toolVars(w.icon)}>
              <ToolChip name={w.icon} />
              <div className="tool-text">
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
      <section className="band is-tinted tint-gold">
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
