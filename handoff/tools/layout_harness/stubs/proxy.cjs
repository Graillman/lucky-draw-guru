// Stand-in for UI packages that are not installed here (lucide-react,
// @radix-ui/*, class-variance-authority…): any name imported from them is a
// plain component. An icon is a 16 px circle; anything else renders its
// children in a <div>. Enough for layout work, not for behaviour.
const React = require("react");
const keep = (p) => {
  const out = {};
  for (const k of Object.keys(p)) {
    if (k === "className" || k === "style" || k === "id" || k === "role" || k === "children" || k === "hidden" || k === "title" || /^(aria-|data-)/.test(k) || (/^on[A-Z]/.test(k) && typeof p[k] === "function" && /^(onClick|onKeyDown|onFocus|onBlur)$/.test(k))) out[k] = p[k];
  }
  return out;
};
const cache = new Map();
const icon = (name) => (p) => React.createElement("svg", { viewBox: "0 0 24 24", width: 16, height: 16, fill: "none", stroke: "currentColor", strokeWidth: 2, className: p.className, "aria-hidden": true, "data-icon": name }, React.createElement("circle", { cx: 12, cy: 12, r: 8 }));
const box = (name) => React.forwardRef((p, ref) => {
  // closed parts of menus, dialogs, tooltips: not drawn
  if (/Content|Portal|Overlay|Viewport|Indicator|Arrow/.test(name)) return null;
  return React.createElement(/Trigger|Item|Close|Action|Cancel/.test(name) ? "button" : "div", { ...keep(p), ref, "data-stub": name });
});
const make = (kind) => new Proxy({}, {
  get(_, name) {
    if (name === "__esModule") return true;
    if (typeof name !== "string") return undefined;
    const key = kind + ":" + name;
    if (!cache.has(key)) cache.set(key, kind === "icons" ? icon(name) : box(name));
    return cache.get(key);
  },
});
module.exports = make;
module.exports.default = make;
