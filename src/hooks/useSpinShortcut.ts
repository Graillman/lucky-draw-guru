import { useEffect, useRef } from "react";

/**
 * Ctrl+Enter (Cmd+Enter on a Mac) spins the wheel from anywhere on the page,
 * the list's text box included: type the names, then launch without reaching
 * for the mouse (Wheel of Names teaches the same keys). Space and Enter alone
 * keep their usual jobs (see useToolKeys for those, on the tool only).
 */
export function useSpinShortcut(action: () => void, enabled = true): void {
  const actionRef = useRef(action);
  actionRef.current = action;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat || e.defaultPrevented) return;
      if (!enabledRef.current) return;
      e.preventDefault();
      actionRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** The shortcut as the keyboard shows it: ⌘↵ on Apple devices, Ctrl+↵ elsewhere. */
export function spinShortcutLabel(): string {
  if (typeof navigator === "undefined") return "Ctrl+↵";
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || navigator.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘↵" : "Ctrl+↵";
}
