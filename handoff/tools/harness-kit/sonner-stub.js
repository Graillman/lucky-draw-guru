// Test stand-in for "sonner": records the toasts on window.__toasts.
const push = (kind) => (msg, opts) => { (window.__toasts ||= []).push({ kind, msg, ...(opts || {}) }); };
export const toast = Object.assign(push("info"), { success: push("success"), error: push("error"), info: push("info"), warning: push("warning") });
export const Toaster = () => null;
