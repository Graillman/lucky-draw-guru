// The two faces of the coin of CoinFlipperIsland, and the same two pictures
// small, for the key under the coin.
//
// Brass, a reeded rim, the side's name along the top and the site's name
// along the bottom. Heads shows a head: a laureate profile, the effigy of
// the coin (heads, face, Kopf, testa, cara: in every language of the coin
// that side is the one with the head). Tails shows the value: a big 1
// between two laurel branches (tails, pile, Zahl, croce, cruz, coroa: the
// value side, the common side of a euro coin). Our own drawing: no mint's
// artwork, no real person.
import { useId } from "react";
import { BRANCH_LEAVES, BROW, DEEP, EAR, EYE, HAIR, HEAD, INK, JAW, LEAF, LEAVES, MOUTH, NOSTRIL, RIBBON, SERIF, STEMS, STRANDS, WREATH } from "@/lib/coinArt";

export type Side = "heads" | "tails";

// The pictures' paths and inks: lib/coinArt.ts (the coin's image card draws them too).
/** One face of the coin, as large as its box. */
export function Face({ side, label }: { side: Side; label: string }) {
  const id = `cf-${side}-${useId().replace(/:/g, "")}`;
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg viewBox="0 0 200 200" className={`cf-face cf-${side}`} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-g`} cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#fff4c8" />
          <stop offset="0.35" stopColor="#f0cd6a" />
          <stop offset="0.75" stopColor="#c9962f" />
          <stop offset="1" stopColor="#8f6519" />
        </radialGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a6" />
          <stop offset="0.5" stopColor="#b9862a" />
          <stop offset="1" stopColor={DEEP} />
        </linearGradient>
        <linearGradient id={`${id}-relief`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffefb0" />
          <stop offset="0.55" stopColor="#e2b453" />
          <stop offset="1" stopColor="#b58226" />
        </linearGradient>
        <path id={`${id}-top`} d="M 36 100 A 64 64 0 0 1 164 100" />
        <path id={`${id}-bottom`} d="M 29 100 A 71 71 0 0 0 171 100" />
      </defs>
      <circle cx="100" cy="100" r="98" fill={`url(#${id}-r)`} />
      <g stroke={DEEP} strokeWidth="1.4" opacity="0.55">
        {ticks.map((a) => {
          const r = (a * Math.PI) / 180;
          return <line key={a} x1={100 + Math.cos(r) * 92} y1={100 + Math.sin(r) * 92} x2={100 + Math.cos(r) * 98} y2={100 + Math.sin(r) * 98} />;
        })}
      </g>
      <circle cx="100" cy="100" r="88" fill={`url(#${id}-g)`} />
      <circle cx="100" cy="100" r="80" fill="none" stroke="#a9782a" strokeWidth="1.5" opacity="0.7" />
      <circle cx="100" cy="100" r="79" fill="none" stroke="#fff3c4" strokeWidth="1" opacity="0.6" transform="translate(0.8 0.8)" />
      <text fontFamily={SERIF} fontWeight="800" fontSize="14" letterSpacing="3" fill={INK}>
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">{label}</textPath>
      </text>
      <text fontFamily={SERIF} fontWeight="700" fontSize="8.5" letterSpacing="2.2" fill={INK} opacity="0.8">
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">★ REALWHEELPICKER ★</textPath>
      </text>
      {side === "heads" ? (
        <g transform="translate(103 98)">
          {/* the head in relief: its shadow, the metal, then the details */}
          <path d={HEAD} fill="#6e4b10" opacity="0.35" transform="translate(1.6 1.8)" />
          <path d={HEAD} fill={`url(#${id}-relief)`} stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
          <path d={HAIR} fill="#c99532" opacity="0.45" />
          <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
            <path d={STRANDS} strokeWidth="1.5" opacity="0.8" />
            <path d={EYE} strokeWidth="1.5" />
            <path d={BROW} strokeWidth="1.3" opacity="0.75" />
            <path d={EAR} strokeWidth="1.6" />
            <path d={JAW} strokeWidth="1.2" opacity="0.4" />
            <path d={MOUTH} strokeWidth="1.3" />
            <path d={NOSTRIL} strokeWidth="1.2" />
            <path d={RIBBON} strokeWidth="2" />
            <path d={WREATH} strokeWidth="1.8" />
          </g>
          <path d={LEAVES} fill={LEAF} stroke={DEEP} strokeWidth="1.1" strokeLinejoin="round" />
          <path d={HEAD} fill="none" stroke="#fff0b8" strokeWidth="1.1" opacity="0.6" transform="translate(-0.9 -0.9)" />
        </g>
      ) : (
        <g transform="translate(100 100)">
          <path d={STEMS} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d={BRANCH_LEAVES} fill={LEAF} stroke={DEEP} strokeWidth="1.1" strokeLinejoin="round" />
          <text y="21" textAnchor="middle" fontFamily={SERIF} fontWeight="800" fontSize="66" fill={INK}>1</text>
          <text y="19" x="-1.2" textAnchor="middle" fontFamily={SERIF} fontWeight="800" fontSize="66" fill="#fff0b8" opacity="0.45">1</text>
        </g>
      )}
      {/* a soft sheen across the metal */}
      <ellipse cx="74" cy="62" rx="46" ry="26" fill="#fff9df" opacity="0.28" transform="rotate(-28 74 62)" />
    </svg>
  );
}

/** The same picture, small (the key under the coin): the head, or the 1. */
export function MiniFace({ side }: { side: Side }) {
  const id = `cf-mini-${side}-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" className="cf-mini" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#fff4c8" />
          <stop offset="0.4" stopColor="#f0cd6a" />
          <stop offset="1" stopColor="#b9862a" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill="#9a6d1c" />
      <circle cx="50" cy="50" r="44" fill={`url(#${id})`} />
      {side === "heads" ? (
        <g transform="translate(51 50) scale(0.82)" fill={INK}>
          <path d={HEAD} />
          <path d={LEAVES} />
        </g>
      ) : (
        <text x="50" y="72" textAnchor="middle" fontFamily={SERIF} fontWeight="800" fontSize="62" fill={INK}>1</text>
      )}
    </svg>
  );
}
