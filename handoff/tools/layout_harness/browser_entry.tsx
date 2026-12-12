// Browser side of the layout harness: wakes the islands the server rendered,
// the way Astro does (client:load at once, client:idle a little later;
// client:visible and server-only components stay as the HTML they are).
// ?static=1 leaves every island asleep except the page's tool and the top bar.
import { createElement } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { REG } from "./islands.gen";

const q = new URLSearchParams(location.search);
const w = window as any;
w.__hydrationErrors = [];
function wake(el: HTMLElement) {
  const mod = REG[el.dataset.island || ""];
  const comp = mod && mod[el.dataset.export || "default"];
  if (!comp) return;
  let props = {};
  try { props = JSON.parse(el.dataset.props || "{}"); } catch { /* not JSON */ }
  if (el.dataset.ssrFailed !== undefined || !el.firstChild) createRoot(el).render(createElement(comp, props));
  else hydrateRoot(el, createElement(comp, props), { onRecoverableError: (e: unknown) => w.__hydrationErrors.push(String(e).slice(0, 300)) });
}
const all = [...document.querySelectorAll<HTMLElement>("astro-island[data-island]")];
for (const el of all) if (el.dataset.client === "load") wake(el);
if (q.has("idle")) window.setTimeout(() => { for (const el of all) if (el.dataset.client === "idle") wake(el); }, 300);
w.__islandsAwake = true;
