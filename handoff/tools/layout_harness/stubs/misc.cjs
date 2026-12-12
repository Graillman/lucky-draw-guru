// clsx, tailwind-merge, class-variance-authority, sonner
const flat = (a) => a.flat(Infinity).filter(Boolean).map((x) => (typeof x === "object" ? Object.keys(x).filter((k) => x[k]).join(" ") : String(x))).join(" ");
const clsx = (...a) => flat(a);
const twMerge = (...a) => flat(a);
const cva = (base, cfg) => (props) => {
  const v = (cfg && cfg.variants) || {}, d = (cfg && cfg.defaultVariants) || {};
  const picked = Object.keys(v).map((k) => v[k][(props && props[k]) ?? d[k]]);
  return flat([base, picked, props && props.className, props && props.class]);
};
const push = (kind) => (msg, opts) => { if (typeof window !== "undefined") (window.__toasts ||= []).push({ kind, msg, ...(opts || {}) }); };
const toast = Object.assign(push("info"), { success: push("success"), error: push("error"), info: push("info"), warning: push("warning"), dismiss() {} });
module.exports = { __esModule: true, default: clsx, clsx, twMerge, cva, cx: clsx, toast, Toaster: () => null };
