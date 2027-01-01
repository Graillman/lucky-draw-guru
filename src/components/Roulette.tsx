import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { hapticWin } from "@/lib/haptics";
import { DEFAULT_COLORS, hubCharsStyle, sliceColor } from "@/components/SpinningWheel";
import type { CardWheel } from "@/lib/shareCard";

// The roulette, for draws with several winners: one ivory ball per winner,
// thrown on the track; each ball drops into the pocket of a winner. The
// winners are drawn first (crypto.getRandomValues, weighted, without
// repeats); the physics only shows them. Same house style as the wheel:
// lacquered rim with brass studs, painted pockets with brass frets, a wooden
// cone, a brass turret, and the cream hub that launches it.
//
// Everything is worked out on a 520-unit board and drawn at the size shown.
// Before the first draw the board turns slowly
// by itself, with a CSS animation: nothing is redrawn while it idles.

interface Participant {
  pseudo: string;
  weight: number;
}

export interface RouletteProps {
  participants: Participant[];
  isSpinning: boolean;
  /** The winners in the order the balls were thrown, the first one's colour, and the pockets (the image card draws them as a wheel). */
  onComplete: (winners: string[], color?: string, stop?: CardWheel) => void;
  /** The hub launches the draw, as on the wheel. */
  onSpin?: () => void;
  mode: "simple" | "advanced";
  winnersCount: number;
  colors?: string[];
  /**
   * Each new value skips the throw under way: every ball drops into the
   * pocket it was thrown for (the winners were drawn when the throw began)
   * and onComplete is called at once, without the lap of honour.
   */
  skipToken?: number;
}

interface Pocket {
  pseudo: string;
  weight: number;
  color: string;
  start: number;
  end: number;
  mid: number;
}

/** The pockets as the image card's wheel: the first winner's under its pointer. */
function pocketsStop(ps: Pocket[], first: number): CardWheel {
  return { slices: ps.map((p) => ({ pseudo: p.pseudo, color: p.color, startAngle: p.start, endAngle: p.end })), index: first };
}

interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  target: number;
  landed: boolean;
  delay: number;
  phase: "waiting" | "active" | "settling";
  r: number;
  bounces: number;
}

interface Scene {
  pockets: Pocket[];
  rot: number;
  balls: Ball[];
  /** Pockets that won the last draw (outlined), or null. */
  winners: number[] | null;
  /** 0..1, the flash on the winning pockets. */
  glow: number;
}

// The board, in units.
const C = 260; // centre
const EDGE = 236; // outer edge of the rim
const RIM_IN = 219; // the rim starts here; the wooden track is inside
const TRACK = 215; // the wall the balls roll against
const POCKETS = 210; // outer edge of the pockets
const SLOT = 197; // where a ball rests in its pocket
const CONE = 155; // the pockets start here; the cone fills the middle
const LABEL_R = 171; // names, across each pocket
const TAU = Math.PI * 2;
const RIM = "#24212b";
const BRASS = "#e3bb5c";
const BRASS_DARK = "#8f6a1f";
const INK = "#1d1b22";
const CREAM = "#fffdf8";
const FONT = "'RWP Bitter', Georgia, 'Times New Roman', serif";

// Plural forms where a language has more than two (1, 2–4, 5+: Slavic languages).
const slavic = (one: string, few: string, many: string) => (n: number) => {
  const d = n % 10, h = n % 100;
  const w = d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
  return `${n} ${w}`;
};
const two = (one: string, other: string) => (n: number) => `${n} ${n === 1 ? one : other}`;

// Words of the board in every language of the site. `spin` is painted on the hub.
const WORDS: Record<string, { spin: string; aria: string; balls: (n: number) => string; board: string }> = {
  en: { spin: "SPIN", aria: "Spin the roulette", balls: two("ball", "balls"), board: "Roulette" },
  fr: { spin: "LANCER", aria: "Lancer la roulette", balls: two("boule", "boules"), board: "Roulette" },
  es: { spin: "GIRAR", aria: "Girar la ruleta", balls: two("bola", "bolas"), board: "Ruleta" },
  de: { spin: "DREHEN", aria: "Roulette drehen", balls: two("Kugel", "Kugeln"), board: "Roulette" },
  pt: { spin: "GIRAR", aria: "Girar a roleta", balls: two("bola", "bolas"), board: "Roleta" },
  it: { spin: "GIRA", aria: "Gira la roulette", balls: two("pallina", "palline"), board: "Roulette" },
  ja: { spin: "スタート", aria: "ボールを投げる", balls: (n) => `ボール${n}個`, board: "ルーレット" },
  ko: { spin: "돌리기", aria: "룰렛 돌리기", balls: (n) => `공 ${n}개`, board: "룰렛" },
  zh: { spin: "开始", aria: "转动轮盘", balls: (n) => `${n} 颗球`, board: "轮盘" },
  ru: { spin: "КРУТИТЬ", aria: "Запустить рулетку", balls: slavic("шарик", "шарика", "шариков"), board: "Рулетка" },
  uk: { spin: "КРУТИТИ", aria: "Запустити рулетку", balls: slavic("кулька", "кульки", "кульок"), board: "Рулетка" },
  pl: { spin: "ZAKRĘĆ", aria: "Zakręć ruletką", balls: (n) => `${n} ${n === 1 ? "kulka" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "kulki" : "kulek"}`, board: "Ruletka" },
  cs: { spin: "ROZTOČ", aria: "Roztočit ruletu", balls: (n) => `${n} ${n === 1 ? "kulička" : n >= 2 && n <= 4 ? "kuličky" : "kuliček"}`, board: "Ruleta" },
  tr: { spin: "ÇEVİR", aria: "Ruleti çevir", balls: (n) => `${n} top`, board: "Rulet" },
  nl: { spin: "DRAAI", aria: "Draai de roulette", balls: two("balletje", "balletjes"), board: "Roulette" },
  sv: { spin: "SNURRA", aria: "Snurra rouletten", balls: two("kula", "kulor"), board: "Roulette" },
  ro: { spin: "ÎNVÂRTE", aria: "Învârte ruleta", balls: (n) => `${n} ${n === 1 ? "bilă" : n === 0 || (n % 100 >= 1 && n % 100 <= 19) ? "bile" : "de bile"}`, board: "Ruletă" },
  id: { spin: "PUTAR", aria: "Putar rolet", balls: (n) => `${n} bola`, board: "Rolet" },
  vi: { spin: "QUAY", aria: "Quay roulette", balls: (n) => `${n} viên bi`, board: "Roulette" },
  th: { spin: "หมุน", aria: "หมุนรูเล็ต", balls: (n) => `${n} ลูก`, board: "รูเล็ต" },
  hi: { spin: "घुमाएँ", aria: "रूलेट घुमाएँ", balls: (n) => `${n} ${n === 1 ? "गेंद" : "गेंदें"}`, board: "रूलेट" },
  ar: { spin: "أدر", aria: "أدر الروليت", balls: (n) => (n === 1 ? "كرة واحدة" : n === 2 ? "كرتان" : n <= 10 ? `${n} كرات` : `${n} كرة`), board: "الروليت" },
};

function darkText(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const v = parseInt(m[1], 16);
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
  // cream lettering when it keeps a contrast of 3:1 or more, ink otherwise
  return 1.05 / (L + 0.05) < 3;
}

function reducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function slotPos(p: Pocket, rot: number): { x: number; y: number } {
  const a = p.mid + rot - Math.PI / 2;
  return { x: C + Math.cos(a) * SLOT, y: C + Math.sin(a) * SLOT };
}

/** Weighted draw without repeats; returns pocket indices in drawing order. */
function pickWinners(pockets: Pocket[], k: number): number[] {
  const out: number[] = [];
  const left = pockets.map((_, i) => i).filter((i) => pockets[i].weight > 0);
  while (out.length < k && left.length > 0) {
    const total = left.reduce((s, i) => s + pockets[i].weight, 0);
    if (total <= 0) break;
    const r = cryptoRandom() * total;
    let acc = 0;
    let pick = left.length - 1;
    for (let j = 0; j < left.length; j++) {
      acc += pockets[left[j]].weight;
      if (r < acc) {
        pick = j;
        break;
      }
    }
    out.push(left[pick]);
    left.splice(pick, 1);
  }
  return out;
}

/** The balls bounce off each other. */
function collide(balls: Ball[]): void {
  const live = balls.filter((b) => b.phase !== "waiting" && !b.landed);
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const b1 = live[i];
      const b2 = live[j];
      const dx = b2.x - b1.x;
      const dy = b2.y - b1.y;
      const dist = Math.hypot(dx, dy);
      const min = b1.r + b2.r;
      if (dist >= min || dist === 0) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const dvn = (b1.vx - b2.vx) * nx + (b1.vy - b2.vy) * ny;
      if (dvn > 0) {
        const impulse = (1.7 * dvn) / 2; // restitution 0.7, equal masses
        b1.vx -= impulse * nx;
        b1.vy -= impulse * ny;
        b2.vx += impulse * nx;
        b2.vy += impulse * ny;
      }
      const push = (min - dist) / 2;
      b1.x -= nx * push;
      b1.y -= ny * push;
      b2.x += nx * push;
      b2.y += ny * push;
    }
  }
}

/** Keeps a ball between the track wall and the cone. */
function constrain(b: Ball): void {
  const dx = b.x - C;
  const dy = b.y - C;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const nx = dx / dist;
  const ny = dy / dist;
  if (dist > TRACK - b.r) {
    b.x = C + nx * (TRACK - b.r);
    b.y = C + ny * (TRACK - b.r);
    const vn = b.vx * nx + b.vy * ny;
    if (vn > 0) {
      b.vx -= 1.5 * vn * nx;
      b.vy -= 1.5 * vn * ny;
      const vt = b.vx * -ny + b.vy * nx;
      b.vx -= 0.1 * vt * -ny;
      b.vy -= 0.1 * vt * nx;
    }
  }
  if (dist < CONE + b.r) {
    b.x = C + nx * (CONE + b.r);
    b.y = C + ny * (CONE + b.r);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= 1.5 * vn * nx;
      b.vy -= 1.5 * vn * ny;
    }
  }
}

// Names fitted to their pocket, measured once per list (and again once the
// lettering has loaded).
let labelCache = new WeakMap<Pocket[], { size: number; text: string[] }>();

function labelsFor(ctx: CanvasRenderingContext2D, pockets: Pocket[]): { size: number; text: string[] } {
  const hit = labelCache.get(pockets);
  if (hit) return hit;
  const n = pockets.length;
  const size = Math.max(7.5, Math.min(15, 220 / Math.max(1, n)));
  ctx.font = `700 ${size}px ${FONT}`;
  const text = pockets.map((p) => {
    const room = (p.end - p.start) * LABEL_R * 0.84;
    if (room < size * 1.4) return "";
    let s = p.pseudo.trim();
    if (ctx.measureText(s).width <= room) return s;
    while (s.length > 1 && ctx.measureText(s + "…").width > room) s = s.slice(0, -1);
    return s.length > 1 ? s.trimEnd() + "…" : "";
  });
  const out = { size, text };
  labelCache.set(pockets, out);
  return out;
}

function annulusWedge(ctx: CanvasRenderingContext2D, p: Pocket): void {
  ctx.beginPath();
  ctx.arc(C, C, POCKETS, p.start - Math.PI / 2, p.end - Math.PI / 2);
  ctx.arc(C, C, CONE, p.end - Math.PI / 2, p.start - Math.PI / 2, true);
  ctx.closePath();
}

function paint(canvas: HTMLCanvasElement, s: Scene): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const k = W / (2 * EDGE);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, W);
  ctx.setTransform(k, 0, 0, k, W / 2 - C * k, W / 2 - C * k);
  const { pockets } = s;
  const n = pockets.length;

  // The bowl: lacquered rim, a brass bead, brass studs.
  const lac = ctx.createLinearGradient(C - EDGE, C - EDGE, C + EDGE, C + EDGE);
  lac.addColorStop(0, "#3d3846");
  lac.addColorStop(0.5, RIM);
  lac.addColorStop(1, "#141218");
  ctx.beginPath();
  ctx.arc(C, C, EDGE, 0, TAU);
  ctx.fillStyle = lac;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(C, C, 225.5, 0, TAU);
  ctx.strokeStyle = "rgba(227,187,92,0.85)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    const x = C + Math.cos(a) * 230.5;
    const y = C + Math.sin(a) * 230.5;
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 0.7, y - 0.7, 0.9, 0, TAU);
    ctx.fillStyle = "rgba(255,248,222,0.9)";
    ctx.fill();
  }

  // The ball track: polished wood, a sheen along it.
  const tg = ctx.createRadialGradient(C, C, POCKETS, C, C, RIM_IN);
  tg.addColorStop(0, "#2a1a0f");
  tg.addColorStop(0.5, "#714c2d");
  tg.addColorStop(1, "#2c1b10");
  ctx.beginPath();
  ctx.arc(C, C, RIM_IN, 0, TAU);
  ctx.fillStyle = tg;
  ctx.fill();

  // The head turns: pockets, frets, cone, turret.
  ctx.save();
  ctx.translate(C, C);
  ctx.rotate(s.rot);
  ctx.translate(-C, -C);

  for (const p of pockets) {
    annulusWedge(ctx, p);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  // the pockets dip under the track
  const sh = ctx.createRadialGradient(C, C, POCKETS - 24, C, C, POCKETS);
  sh.addColorStop(0, "rgba(24,14,6,0)");
  sh.addColorStop(1, "rgba(24,14,6,0.34)");
  ctx.beginPath();
  ctx.arc(C, C, POCKETS, 0, TAU);
  ctx.arc(C, C, CONE, 0, TAU, true);
  ctx.fillStyle = sh;
  ctx.fill();

  // once the balls are in, the other pockets step back
  if (s.winners && n > s.winners.length) {
    const won = new Set(s.winners);
    ctx.fillStyle = "rgba(22,18,28,0.26)";
    pockets.forEach((p, i) => {
      if (won.has(i)) return;
      annulusWedge(ctx, p);
      ctx.fill();
    });
  }
  // the winning pockets light up
  if (s.winners && s.glow > 0) {
    ctx.fillStyle = `rgba(255,252,236,${s.glow.toFixed(3)})`;
    for (const i of s.winners) {
      const p = pockets[i];
      if (!p) continue;
      annulusWedge(ctx, p);
      ctx.fill();
    }
  }

  // cups where a ball rests
  const cupR = n > 60 ? 7 : 12;
  for (const p of pockets) {
    if (p.end - p.start < 0.035) continue;
    const a = p.mid - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(C + Math.cos(a) * SLOT, C + Math.sin(a) * SLOT, Math.min(cupR, (p.end - p.start) * SLOT * 0.36), 0, TAU);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fill();
  }

  // brass frets between the pockets
  if (n > 1) {
    ctx.beginPath();
    for (const p of pockets) {
      const a = p.start - Math.PI / 2;
      ctx.moveTo(C + Math.cos(a) * CONE, C + Math.sin(a) * CONE);
      ctx.lineTo(C + Math.cos(a) * POCKETS, C + Math.sin(a) * POCKETS);
    }
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = n > 80 ? 0.7 : n > 36 ? 1.3 : 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(C, C, POCKETS, 0, TAU);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();

  // names, across each pocket, while they stay readable (6 px or more on screen)
  const shown = (canvas.clientWidth || W) / (2 * EDGE);
  if (n <= 48 && labelsFor(ctx, pockets).size * shown >= 6) {
    const labels = labelsFor(ctx, pockets);
    ctx.font = `700 ${labels.size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    pockets.forEach((p, i) => {
      const text = labels.text[i];
      if (!text) return;
      const a = p.mid - Math.PI / 2;
      ctx.save();
      ctx.translate(C + Math.cos(a) * LABEL_R, C + Math.sin(a) * LABEL_R);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = darkText(p.color) ? INK : CREAM;
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    });
  }

  // the winners keep a brass outline once the balls have landed
  if (s.winners) {
    ctx.lineJoin = "round";
    for (const i of s.winners) {
      const p = pockets[i];
      if (!p) continue;
      annulusWedge(ctx, p);
      ctx.strokeStyle = BRASS_DARK;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.strokeStyle = "#f7dc8b";
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  // the cone: two-tone wood veneer, lit from the top left
  const veneer = 16;
  for (let i = 0; i < veneer; i++) {
    ctx.beginPath();
    ctx.moveTo(C, C);
    ctx.arc(C, C, CONE, (i / veneer) * TAU, ((i + 1) / veneer) * TAU);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#5a3720" : "#6f472a";
    ctx.fill();
  }
  const dome = ctx.createRadialGradient(C - 46, C - 54, 8, C, C, CONE);
  dome.addColorStop(0, "rgba(255,230,190,0.34)");
  dome.addColorStop(0.5, "rgba(255,230,190,0.04)");
  dome.addColorStop(1, "rgba(10,5,2,0.36)");
  ctx.beginPath();
  ctx.arc(C, C, CONE, 0, TAU);
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(C, C, 118, 0, TAU);
  ctx.strokeStyle = "rgba(227,187,92,0.55)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(C, C, CONE, 0, TAU);
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // the turret: four brass arms with knobs
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const x1 = C + Math.cos(a) * 34;
    const y1 = C + Math.sin(a) * 34;
    const x2 = C + Math.cos(a) * 66;
    const y2 = C + Math.sin(a) * 66;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,246,214,0.7)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    const kg = ctx.createRadialGradient(x2 - 2.5, y2 - 2.5, 0.5, x2, y2, 8);
    kg.addColorStop(0, "#fff3c4");
    kg.addColorStop(0.45, BRASS);
    kg.addColorStop(1, BRASS_DARK);
    ctx.beginPath();
    ctx.arc(x2, y2, 7.5, 0, TAU);
    ctx.fillStyle = kg;
    ctx.fill();
  }
  ctx.restore();

  // The balls: ivory, numbered in the order they were thrown.
  const balls = s.balls.filter((b) => b.phase !== "waiting");
  const numbered = s.balls.length <= 20;
  for (const b of balls) {
    ctx.beginPath();
    ctx.ellipse(b.x + 1.8, b.y + 2.8, b.r * 0.95, b.r * 0.6, 0, 0, TAU);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.fill();
    const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, 0, b.x, b.y, b.r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#f4ecd9");
    g.addColorStop(1, "#c5b796");
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    if (b.landed) {
      ctx.strokeStyle = BRASS_DARK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (numbered) {
      ctx.font = `800 ${Math.round(b.r * 1.08)}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = INK;
      ctx.fillText(String(b.id + 1), b.x, b.y + 0.6);
    }
  }
}

/** The angle of a CSS rotation, read from the computed transform. */
function cssAngle(el: Element): number {
  const tr = getComputedStyle(el).transform;
  const m = tr && tr !== "none" ? /matrix\(([^)]+)\)/.exec(tr) : null;
  if (!m) return 0;
  const [a, b] = m[1].split(",").map(parseFloat);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.atan2(b, a) : 0;
}

/** How long the balls run, by their number (milliseconds). */
export const rouletteMs = (balls: number) => 6000 + Math.min(balls * 25, 2500);

export function Roulette({ participants, isSpinning, onComplete, onSpin, mode, winnersCount, colors, skipToken }: RouletteProps) {
  const { t, language } = useLanguage();
  const words = WORDS[language] ?? WORDS.en;
  const palette = colors && colors.length > 0 ? colors : DEFAULT_COLORS;
  const paletteKey = palette.join(",");

  // The pockets follow the list's content, not the array: a parent that hands
  // over a new array with the same entries (a filtered list recomputed on each
  // render…) must not clear the balls and winners left on the board.
  const listKey = participants.map((p) => `${p.pseudo}\u0001${mode === "simple" ? 1 : p.weight}`).join("\u0002");
  const pockets = useMemo<Pocket[]>(() => {
    const w = (p: Participant) => (mode === "simple" ? 1 : Math.max(0, Number(p.weight) || 0));
    const total = participants.reduce((s, p) => s + w(p), 0) || 1;
    let a = 0;
    return participants.map((p, i) => {
      const weight = w(p);
      const span = (weight / total) * TAU;
      const pocket = { pseudo: p.pseudo, weight, color: sliceColor(palette, i, participants.length), start: a, end: a + span, mid: a + span / 2 };
      a += span;
      return pocket;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey, mode, paletteKey]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState(520);
  const scene = useRef<Scene>({ pockets, rot: 0, balls: [], winners: null, glow: 0 });
  const pocketsRef = useRef(pockets);
  pocketsRef.current = pockets;
  const winnersRef = useRef(winnersCount);
  winnersRef.current = winnersCount;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const running = useRef(false);
  // Skip asked during the throw under way (read by its frames).
  const skipRef = useRef(false);
  useEffect(() => {
    if (skipToken && running.current) skipRef.current = true;
  }, [skipToken]);
  const timers = useRef<number[]>([]);
  const [landed, setLanded] = useState(0);
  const [jolt, setJolt] = useState(false);
  const [idle, setIdle] = useState(true);

  const paintNow = () => {
    const c = canvasRef.current;
    if (c) paint(c, scene.current);
  };

  // The canvas is drawn at the size it is shown (at most 2 pixels per pixel).
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = (w: number) => {
      if (w > 60) setPx(Math.min(1800, Math.round((w * Math.min(2, window.devicePixelRatio || 1)) / 20) * 20));
    };
    measure(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((items) => measure(items[0]?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A new list clears the board.
  useEffect(() => {
    if (running.current) return;
    const s = scene.current;
    s.pockets = pockets;
    s.balls = [];
    s.winners = null;
    s.glow = 0;
    paintNow();
  }, [pockets]);

  // Redrawn after every render (new size, new language…) unless a draw is running.
  useEffect(() => {
    if (!running.current) paintNow();
  });

  // The names are measured again once the lettering has loaded.
  useEffect(() => {
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    if (!fonts?.load) return;
    let alive = true;
    fonts
      .load(`700 16px ${FONT}`)
      .then(() => {
        if (!alive) return;
        labelCache = new WeakMap();
        if (!running.current) paintNow();
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  // The draw.
  useEffect(() => {
    if (!isSpinning || running.current) return;
    const ps = pocketsRef.current;
    const k = Math.min(winnersRef.current, ps.filter((p) => p.weight > 0).length);
    if (k <= 0) {
      const id = window.setTimeout(() => onCompleteRef.current([]), 0);
      return () => window.clearTimeout(id);
    }
    running.current = true;
    skipRef.current = false;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    const s = scene.current;
    const canvas = canvasRef.current;
    // the idle turn becomes the starting angle, so nothing jumps
    if (canvas) {
      s.rot += cssAngle(canvas);
      canvas.classList.remove("is-idle");
    }
    setIdle(false);
    s.pockets = ps;
    s.balls = [];
    s.winners = null;
    s.glow = 0;
    paintNow();
    const winners = pickWinners(ps, k);
    const names = winners.map((i) => ps[i].pseudo);
    const ballR = k > 50 ? 6 : k > 20 ? 8 : 10;
    const stagger = Math.min(80, 1500 / k);
    s.balls = winners.map((target, i) => {
      const a0 = (i / k) * TAU + Math.random() * 0.3;
      const r0 = TRACK - ballR - 5;
      const speed = 8 + Math.random() * 4;
      return {
        id: i,
        x: C + Math.cos(a0) * r0,
        y: C + Math.sin(a0) * r0,
        vx: -Math.sin(a0) * speed,
        vy: Math.cos(a0) * speed,
        target,
        landed: false,
        delay: i * stagger,
        phase: "waiting" as const,
        r: ballR,
        bounces: 0,
      };
    });
    let vel = 0.08 + Math.random() * 0.03;
    const duration = rouletteMs(k);
    const LAP = 1800;
    const reduce = reducedMotion();
    const t0 = performance.now();
    let last = t0;
    let lap: { start: number; from: number } | null = null;
    let shown = -1;
    let finished = false;
    let raf = 0;
    setLanded(0);
    // Skip: every ball in its pocket now, the result handed over at once.
    const landNow = () => {
      for (const b of s.balls) {
        const slot = slotPos(ps[b.target], s.rot);
        b.x = slot.x;
        b.y = slot.y;
        b.vx = 0;
        b.vy = 0;
        b.landed = true;
        b.phase = "settling";
      }
      s.winners = winners;
      s.glow = 0;
      setLanded(k);
      hapticWin();
      paintNow();
      finished = true;
      running.current = false;
      skipRef.current = false;
      onCompleteRef.current(names, ps[winners[0]]?.color, pocketsStop(ps, winners[0]));
    };

    // Reduced motion: no throw and no lap of honour. The balls glide into
    // their pockets while the head turns half a turn, slowing down gently:
    // about 1.2 s in all.
    if (reduce) {
      const GLIDE = 1200;
      const rot0 = s.rot;
      const paths = s.balls.map((b) => {
        const a0 = Math.atan2(b.y - C, b.x - C);
        const slot = slotPos(ps[b.target], rot0);
        const way = Math.atan2(slot.y - C, slot.x - C) - a0;
        // the short way round to its pocket
        return { a0, r0: Math.hypot(b.x - C, b.y - C), da: ((((way + Math.PI) % TAU) + TAU) % TAU) - Math.PI };
      });
      const glide = (now: number) => {
        if (skipRef.current) { landNow(); return; }
        const t = Math.min((now - t0) / GLIDE, 1);
        const e = Math.sin((t * Math.PI) / 2);
        s.rot = rot0 + Math.PI * e;
        s.balls.forEach((b, i) => {
          const { a0, r0, da } = paths[i];
          // the pocket turns with the head: the ball follows it
          const a = a0 + (da + (s.rot - rot0)) * e;
          const r = r0 + (SLOT - r0) * e;
          b.phase = "active";
          b.x = C + Math.cos(a) * r;
          b.y = C + Math.sin(a) * r;
        });
        if (t < 1) {
          paintNow();
          raf = requestAnimationFrame(glide);
          return;
        }
        for (const b of s.balls) {
          const slot = slotPos(ps[b.target], s.rot);
          b.x = slot.x;
          b.y = slot.y;
          b.vx = 0;
          b.vy = 0;
          b.landed = true;
          b.phase = "settling";
        }
        s.winners = winners;
        s.glow = 0;
        setLanded(k);
        hapticWin();
        paintNow();
        finished = true;
        running.current = false;
        // The board stays still with the balls in their pockets: the result stays readable.
        onCompleteRef.current(names, ps[winners[0]]?.color, pocketsStop(ps, winners[0]));
      };
      raf = requestAnimationFrame(glide);
      return () => {
        cancelAnimationFrame(raf);
        if (!finished) {
          running.current = false;
          s.balls = [];
          s.winners = null;
          s.glow = 0;
          paintNow();
        }
      };
    }

    const frame = (now: number) => {
      if (skipRef.current) { landNow(); return; }
      const elapsed = now - t0;
      const dt = Math.min(Math.max(0, now - last) / 16.67, 2);
      last = now;
      if (!lap) {
        vel *= Math.pow(0.997, dt);
        s.rot += vel * dt;
        const progress = Math.min(elapsed / duration, 1);
        let count = 0;
        for (const b of s.balls) {
          const be = elapsed - b.delay;
          if (be < 0) {
            b.phase = "waiting";
            continue;
          }
          const slot = slotPos(ps[b.target], s.rot);
          if (b.landed) {
            b.x = slot.x;
            b.y = slot.y;
            count++;
            continue;
          }
          b.phase = "active";
          const bp = Math.min(be / (duration - b.delay), 1);
          const fr = Math.pow(0.985, dt);
          b.vx *= fr;
          b.vy *= fr;
          // pulled towards its pocket, harder and harder
          const g = 0.45 * bp * bp;
          const dx = slot.x - b.x;
          const dy = slot.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d > 0) {
            b.vx += (dx / d) * g * dt;
            b.vy += (dy / d) * g * dt;
          }
          // at first it runs round the track
          if (bp < 0.4) {
            const ox = b.x - C;
            const oy = b.y - C;
            const od = Math.hypot(ox, oy);
            if (od > 0) {
              const f = 0.3 * (1 - bp / 0.4);
              b.vx += (-oy / od) * f * dt;
              b.vy += (ox / od) * f * dt;
            }
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          constrain(b);
          const ds = Math.hypot(b.x - slot.x, b.y - slot.y);
          const sp = Math.hypot(b.vx, b.vy);
          const cup = b.r + 3;
          if (ds < cup && bp > 0.3) {
            b.phase = "settling";
            if (ds > cup * 0.5 && sp > 0.2) {
              b.bounces++;
              b.vx = b.vx * 0.5 + (slot.x - b.x) * 0.3;
              b.vy = b.vy * 0.5 + (slot.y - b.y) * 0.3;
            }
            if (b.bounces >= 5 || (sp < 0.3 && bp > 0.5)) {
              b.x = slot.x;
              b.y = slot.y;
              b.vx = 0;
              b.vy = 0;
              b.landed = true;
              count++;
            }
          }
        }
        collide(s.balls);
        if (count !== shown) {
          shown = count;
          setLanded(count);
        }
        if ((progress >= 1 && count >= k) || elapsed > duration + 2500) {
          for (const b of s.balls) {
            const slot = slotPos(ps[b.target], s.rot);
            b.x = slot.x;
            b.y = slot.y;
            b.vx = 0;
            b.vy = 0;
            b.landed = true;
            b.phase = "settling";
          }
          if (shown !== k) {
            shown = k;
            setLanded(k);
          }
          // all in: a lap of honour, the winning pockets flash
          lap = { start: now, from: s.rot };
          s.winners = winners;
          hapticWin();
          setJolt(true);
          timers.current.push(window.setTimeout(() => setJolt(false), 650));
        }
      } else {
        const lt = Math.min((now - lap.start) / LAP, 1);
        const ease = 1 - Math.pow(1 - lt, 3);
        s.rot = lap.from + (reduce ? 0 : TAU) * ease;
        for (const b of s.balls) {
          const slot = slotPos(ps[b.target], s.rot);
          b.x = slot.x;
          b.y = slot.y;
        }
        s.glow = reduce ? 0 : 0.6 * Math.max(0, Math.sin(lt * Math.PI * 4)) * (1 - lt * 0.5);
        if (lt >= 1) {
          s.glow = 0;
          paintNow();
          finished = true;
          running.current = false;
          // the board stays still: the balls show the result
          onCompleteRef.current(names, ps[winners[0]]?.color, pocketsStop(ps, winners[0]));
          return;
        }
      }
      paintNow();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      if (!finished) {
        // stopped half-way: an empty board rather than balls frozen mid-air
        running.current = false;
        s.balls = [];
        s.winners = null;
        s.glow = 0;
        paintNow();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpinning]);

  if (participants.length === 0) return null;

  const balls = Math.min(winnersCount, pockets.filter((p) => p.weight > 0).length);
  const launch = () => {
    if (!isSpinning && !running.current) onSpin?.();
  };

  return (
    <div className="wheel-root">
      <div ref={boxRef} className={`wheel-box is-fluid roulette-box${jolt ? " is-landed" : ""}${onSpin && !isSpinning ? " is-launchable" : ""}`}>
        <canvas
          ref={canvasRef}
          width={px}
          height={px}
          className={`roulette-canvas${idle && !isSpinning ? " is-idle" : ""}`}
          role="img"
          aria-label={`${words.board} · ${participants.length}`}
          onClick={launch}
        />
        {onSpin && (
          <button
            type="button"
            onClick={launch}
            disabled={isSpinning}
            className="btn-spin-center"
            aria-label={words.aria}
          >
            {isSpinning ? (
              <span className="spin-label roulette-tally" style={hubCharsStyle(`${landed}/${balls}`)}>
                {landed}/{balls}
              </span>
            ) : (
              <>
                <span className="spin-label" style={hubCharsStyle(words.spin)}>{words.spin}</span>
                <span className="spin-sub">{words.balls(balls)}</span>
              </>
            )}
          </button>
        )}
        <span className="sr-only" aria-live="polite">
          {isSpinning ? `${t.spinningText} ${landed}/${balls}` : ""}
        </span>
      </div>
    </div>
  );
}

export default Roulette;
