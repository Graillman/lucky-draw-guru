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

export type Side = "heads" | "tails";

// The profile, facing left, drawn around (0, 0) in the coin's 200-unit box.
const HEAD = "M 27 50 C 23 42, 22 34, 24 26 C 34 18, 40 2, 38 -14 C 36 -34, 22 -46, 2 -46 C -12 -46, -22 -40, -26 -32 C -29 -26, -30 -18, -32 -12 C -32 -10, -31 -8, -31 -6 C -33 -1, -37 4, -40 8 C -40 10, -37 11, -34 11 C -34 12, -34 13, -35 14.5 C -35 16, -33 17, -32 17.5 C -33 18.5, -34 19.5, -33 21 C -32 22.5, -30 23, -30 24.5 C -30 27, -31 30, -27 32.5 C -22 35, -15 34, -12 34 C -13 39, -14 44, -17 50 C -4 53, 14 53, 27 50 Z";
const HAIR = "M -26 -31 C -20 -24, -10 -22, -2 -18 C 4 -15, 6 -10, 6 -4 C 12 -4, 18 0, 20 8 C 22 14, 22 20, 24 26 C 34 18, 40 2, 38 -14 C 36 -34, 22 -46, 2 -46 C -12 -46, -22 -40, -26 -31 Z";
const STRANDS = "M -16 -25 C -6 -27, 6 -24, 15 -15 M -6 -19 C 4 -19, 14 -13, 21 -3 M 8 -9 C 16 -6, 23 2, 26 13 M 14 4 C 20 8, 24 15, 25 22";
const EYE = "M -28.5 -5.5 C -26.5 -8, -22.5 -8.2, -20.5 -6.2 M -27.5 -5 C -25.5 -3.6, -22.8 -3.8, -21 -5.6";
const BROW = "M -30.5 -11.5 C -27 -14, -22 -14.2, -18.5 -12";
const EAR = "M 7 -6 C 13 -9, 17 -2, 15 5 C 14 9, 10 11, 8 9 M 10 -2 C 13 -1, 13 4, 11 5";
const JAW = "M 8 12 C 4 22, -4 30, -14 33";
const MOUTH = "M -32 17.5 L -29 17.6";
const NOSTRIL = "M -36 9.5 C -34.5 8, -33 8.5, -33 10";
const RIBBON = "M 35 -15 C 40 -9, 43 -1, 41 7 M 35 -15 C 33 -7, 35 3, 31 11";
const WREATH = "M -26.0 -29.0 C -14.0 -50.0, 24.0 -47.0, 35.0 -15.0";
const LEAVES = "M -24.4 -31.4 C -21.1 -28.3, -22.4 -23.8, -25.2 -21.9 C -27.7 -24.2, -28.3 -28.9, -24.4 -31.4 Z M -24.4 -31.4 C -25.7 -27.0, -30.3 -26.1, -33.2 -27.8 C -32.3 -31.1, -28.4 -33.7, -24.4 -31.4 Z M -18.1 -37.4 C -16.0 -33.4, -18.8 -29.6, -22.1 -28.8 C -23.7 -31.8, -22.6 -36.3, -18.1 -37.4 Z M -18.1 -37.4 C -20.8 -33.7, -25.4 -34.4, -27.6 -37.0 C -25.7 -39.8, -21.1 -40.9, -18.1 -37.4 Z M -10.2 -41.1 C -9.4 -36.6, -13.2 -33.8, -16.6 -34.1 C -17.2 -37.5, -14.8 -41.4, -10.2 -41.1 Z M -10.2 -41.1 C -13.9 -38.4, -18.1 -40.5, -19.4 -43.6 C -16.6 -45.7, -12.0 -45.3, -10.2 -41.1 Z M -1.3 -42.4 C -1.8 -37.8, -6.1 -36.2, -9.3 -37.4 C -9.0 -40.8, -5.6 -43.9, -1.3 -42.4 Z M -1.3 -42.4 C -5.6 -40.8, -9.0 -43.9, -9.4 -47.3 C -6.2 -48.5, -1.8 -46.9, -1.3 -42.4 Z M 8.1 -41.2 C 6.4 -36.9, 1.7 -36.5, -1.1 -38.5 C 0.2 -41.6, 4.3 -43.8, 8.1 -41.2 Z M 8.1 -41.2 C 3.5 -40.8, 1.0 -44.7, 1.5 -48.1 C 4.9 -48.4, 8.7 -45.7, 8.1 -41.2 Z M 17.1 -37.4 C 14.3 -33.8, 9.8 -34.5, 7.6 -37.2 C 9.6 -39.9, 14.2 -41.0, 17.1 -37.4 Z M 17.1 -37.4 C 12.6 -38.2, 11.2 -42.7, 12.6 -45.8 C 15.9 -45.2, 18.9 -41.7, 17.1 -37.4 Z M 25.2 -31.1 C 21.6 -28.3, 17.4 -30.3, 16.0 -33.4 C 18.7 -35.5, 23.4 -35.3, 25.2 -31.1 Z M 25.2 -31.1 C 21.1 -33.1, 21.0 -37.7, 23.1 -40.4 C 26.2 -38.9, 28.1 -34.7, 25.2 -31.1 Z M 31.9 -22.1 C 27.6 -20.4, 24.1 -23.5, 23.6 -26.8 C 26.8 -28.2, 31.2 -26.7, 31.9 -22.1 Z M 31.9 -22.1 C 28.4 -25.2, 29.5 -29.7, 32.3 -31.6 C 34.9 -29.4, 35.6 -24.8, 31.9 -22.1 Z";
// The value side's two branches.
const STEMS = "M -14.0 40.0 C -36.0 30.0, -46.0 6.0, -40.0 -24.0 M 14.0 40.0 C 36.0 30.0, 46.0 6.0, 40.0 -24.0";
const BRANCH_LEAVES = "M -21.4 35.8 C -24.1 39.3, -28.4 38.4, -30.4 35.7 C -28.4 33.1, -24.1 32.3, -21.4 35.8 Z M -21.4 35.8 C -25.6 34.5, -26.3 30.2, -24.6 27.4 C -21.4 28.3, -19.1 32.0, -21.4 35.8 Z M -29.6 28.5 C -33.1 31.2, -37.0 29.3, -38.3 26.2 C -35.7 24.2, -31.3 24.4, -29.6 28.5 Z M -29.6 28.5 C -33.4 26.2, -33.0 21.8, -30.6 19.5 C -27.8 21.2, -26.4 25.4, -29.6 28.5 Z M -35.7 19.4 C -39.8 21.1, -43.2 18.3, -43.6 15.1 C -40.7 13.7, -36.4 15.0, -35.7 19.4 Z M -35.7 19.4 C -38.9 16.2, -37.5 12.1, -34.6 10.4 C -32.2 12.7, -31.9 17.1, -35.7 19.4 Z M -39.8 8.6 C -44.1 9.5, -46.8 6.0, -46.5 2.7 C -43.3 2.0, -39.5 4.2, -39.8 8.6 Z M -39.8 8.6 C -42.1 4.9, -39.9 1.1, -36.7 0.1 C -34.9 2.9, -35.6 7.3, -39.8 8.6 Z M -41.6 -3.5 C -46.0 -3.6, -48.0 -7.5, -47.1 -10.7 C -43.8 -10.7, -40.5 -7.8, -41.6 -3.5 Z M -41.6 -3.5 C -43.2 -7.7, -40.2 -10.9, -36.9 -11.2 C -35.7 -8.2, -37.2 -4.0, -41.6 -3.5 Z M -41.1 -16.9 C -45.5 -17.7, -46.7 -21.9, -45.3 -24.9 C -42.1 -24.4, -39.3 -20.9, -41.1 -16.9 Z M -41.1 -16.9 C -42.0 -21.3, -38.5 -23.9, -35.2 -23.7 C -34.5 -20.5, -36.7 -16.6, -41.1 -16.9 Z M -40.0 -24.0 C -42.7 -27.0, -41.1 -30.6, -38.4 -31.8 C -36.4 -29.6, -36.4 -25.7, -40.0 -24.0 Z M 21.4 35.8 C 19.1 32.0, 21.4 28.3, 24.6 27.4 C 26.3 30.2, 25.6 34.5, 21.4 35.8 Z M 21.4 35.8 C 24.1 32.3, 28.4 33.1, 30.4 35.7 C 28.4 38.4, 24.1 39.3, 21.4 35.8 Z M 29.6 28.5 C 26.4 25.4, 27.8 21.2, 30.6 19.5 C 33.0 21.8, 33.4 26.2, 29.6 28.5 Z M 29.6 28.5 C 31.3 24.4, 35.7 24.2, 38.3 26.2 C 37.0 29.3, 33.1 31.2, 29.6 28.5 Z M 35.7 19.4 C 31.9 17.1, 32.2 12.7, 34.6 10.4 C 37.5 12.1, 38.9 16.2, 35.7 19.4 Z M 35.7 19.4 C 36.4 15.0, 40.7 13.7, 43.6 15.1 C 43.2 18.3, 39.8 21.1, 35.7 19.4 Z M 39.8 8.6 C 35.6 7.3, 34.9 2.9, 36.7 0.1 C 39.9 1.1, 42.1 4.9, 39.8 8.6 Z M 39.8 8.6 C 39.5 4.2, 43.3 2.0, 46.5 2.7 C 46.8 6.0, 44.1 9.5, 39.8 8.6 Z M 41.6 -3.5 C 37.2 -4.0, 35.7 -8.2, 36.9 -11.2 C 40.2 -10.9, 43.2 -7.7, 41.6 -3.5 Z M 41.6 -3.5 C 40.5 -7.8, 43.8 -10.7, 47.1 -10.7 C 48.0 -7.5, 46.0 -3.6, 41.6 -3.5 Z M 41.1 -16.9 C 36.7 -16.6, 34.5 -20.5, 35.2 -23.7 C 38.5 -23.9, 42.0 -21.3, 41.1 -16.9 Z M 41.1 -16.9 C 39.3 -20.9, 42.1 -24.4, 45.3 -24.9 C 46.7 -21.9, 45.5 -17.7, 41.1 -16.9 Z M 40.0 -24.0 C 36.4 -25.7, 36.4 -29.6, 38.4 -31.8 C 41.1 -30.6, 42.7 -27.0, 40.0 -24.0 Z";

const INK = "#8a5f16";
const DEEP = "#7a5513";
const LEAF = "#dcaa45";
const SERIF = "'RWP Bitter', Georgia, serif";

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
