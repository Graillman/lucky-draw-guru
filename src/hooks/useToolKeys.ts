import { useEffect, useRef, type RefObject } from "react";

/**
 * Space and Enter run a tool (spin the wheel, flip the coin, spin the
 * bottle), the way the Pro draw does it (components/ProDraw.astro): only while
 * the visitor is on the tool. Everywhere else both keys keep their own job:
 * Space scrolls the page, Enter opens a question of the FAQ or follows a link.
 *
 * The shortcut acts when
 *  - the pointer is over the tool and no element of the page has the focus, or
 *  - the focus is on a part of the tool that does nothing with these keys;
 * never for a held key (`e.repeat`), a key pressed with a modifier, a key a
 * handler already took (`defaultPrevented`) or a key typed into a control
 * (summary, details, label, a, button, input, textarea, select,
 * [role=button], [tabindex], [contenteditable]…): the control keeps it.
 *
 * Focus: a tool disables its buttons while it runs, and the browser then
 * drops the focus of a disabled button to the page, so a keyboard user who
 * pressed "Spin" would be left nowhere. When that button is enabled again and
 * the focus is still nowhere, the focus goes back to it, and Space presses it
 * again, like any focused button.
 */

/** Elements that handle Space or Enter themselves. */
const CONTROLS = [
  "summary", "details", "label", "a", "button", "input", "textarea", "select", "option",
  "audio", "video", "iframe", "object", "embed",
  "[role=button]", "[role=link]", "[role=checkbox]", "[role=radio]", "[role=switch]", "[role=tab]",
  "[role=menuitem]", "[role=option]", "[role=slider]", "[role=spinbutton]", "[role=combobox]", "[role=textbox]",
  "[tabindex]", "[contenteditable]",
].join(", ");

/** True when no element has the focus (it is on the page itself). */
function onPage(el: Element | null): boolean {
  return !el || el === document.body || el === document.documentElement;
}

export interface ToolKeysOptions {
  /** Turns the shortcut off, e.g. while a panel of the tool needs the keys. Default true. */
  enabled?: boolean;
}

/**
 * Space or Enter calls `action` while the visitor is on the tool `rootRef`
 * (see above). Call it once per tool, with the element that holds the whole
 * tool (stage and panel).
 */
export function useToolKeys(
  rootRef: RefObject<HTMLElement | null>,
  action: () => void,
  { enabled = true }: ToolKeysOptions = {},
): void {
  const actionRef = useRef(action);
  actionRef.current = action;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  // The tool's button that lost the focus because it was disabled.
  const droppedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Spacebar" && e.key !== "Enter") return;
      if (!enabledRef.current || e.defaultPrevented || e.repeat || e.isComposing) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const root = rootRef.current;
      if (!root || !root.isConnected) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target && !onPage(target)) {
        // An element has the focus: the key is for it, unless it is an inert
        // part of the tool.
        if (!root.contains(target)) return;
        const control = target.closest(CONTROLS);
        if ((control && root.contains(control)) || (target as HTMLElement).isContentEditable) return;
      } else if (!root.matches(":hover")) {
        // Nothing has the focus: the key is for the page, unless the pointer is on the tool.
        return;
      }
      e.preventDefault();
      actionRef.current();
    };

    // A button of the tool disabled while focused (the browser blurs it, with
    // no element to go to): remember it. Any other move of the focus, or a
    // click outside the tool, forgets it.
    const onFocusOut = (e: FocusEvent) => {
      const root = rootRef.current;
      const el = e.target;
      if (!root || !(el instanceof HTMLElement) || e.relatedTarget || !root.contains(el)) return;
      if (el.matches(":disabled") && !el.matches("input, textarea, select")) droppedRef.current = el;
    };
    const onFocusIn = () => { droppedRef.current = null; };
    const onPointerDown = (e: Event) => {
      const root = rootRef.current;
      if (!root || !(e.target instanceof Node) || !root.contains(e.target)) droppedRef.current = null;
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [rootRef]);

  // After each render of the tool: the dropped button is enabled again and the
  // focus is still on the page, so it goes back to the button.
  useEffect(() => {
    const el = droppedRef.current;
    if (!el) return;
    if (!el.isConnected) { droppedRef.current = null; return; }
    if (el.matches(":disabled")) return;
    droppedRef.current = null;
    if (onPage(document.activeElement)) el.focus({ preventScroll: true });
  });
}
