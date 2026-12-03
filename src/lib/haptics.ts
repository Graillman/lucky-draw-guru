// Touch feedback for the wheel: a light tap each time a peg hits the flapper,
// and a short double tap when the wheel stops. Phones only.
//
// Android (Chrome, Samsung Internet, Firefox): the Vibration API.
// iPhone (iOS 18 and later): Safari has no Vibration API, but toggling an
// <input type="checkbox" switch> plays the system "selection" tap; clicking its
// label from code does the same. Where that does nothing (older iOS, the user
// turned System Haptics off), nothing happens.
//
// Nothing runs on a computer, and nothing runs when the visitor asked the
// system for reduced motion.

let lastTap = 0;
let iosLabel: HTMLLabelElement | null = null;

function allowed(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  if (!window.matchMedia("(pointer: coarse)").matches) return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function iosSwitch(): HTMLLabelElement {
  if (iosLabel && iosLabel.isConnected) return iosLabel;
  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.cssText =
    "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  label.appendChild(input);
  // The clicks stay here: a dialog listening for clicks elsewhere on the page
  // must not take them for the visitor's.
  label.addEventListener("click", (e) => e.stopPropagation());
  document.body.appendChild(label);
  iosLabel = label;
  return label;
}

function tap(pattern: number | number[]): void {
  if (canVibrate()) {
    navigator.vibrate(pattern);
    return;
  }
  if (!isIOS()) return;
  const label = iosSwitch();
  const taps = Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1;
  for (let i = 0; i < taps; i++) setTimeout(() => label.click(), i * 90);
}

/** A peg passed the flapper. At most one tap every 55 ms, so a fast wheel does not buzz. */
export function hapticTick(): void {
  const now = performance.now();
  if (now - lastTap < 55) return;
  lastTap = now;
  if (allowed()) tap(8);
}

/** The wheel stopped on a winner. */
export function hapticWin(): void {
  if (allowed()) tap([18, 60, 28]);
}
