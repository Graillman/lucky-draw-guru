import { useEffect, useRef } from "react";
import type { ParticipantEntry } from "@/components/ParticipantInput";

/** Event sent by the header's "Import CSV/TXT" with the parsed list. */
export const IMPORT_EVENT = "rwp:importParticipants";
/** Event and flag that tell the header a list tool is on the page, so it
 *  offers Import only where an import can land. */
export const LIST_TOOL_EVENT = "rwp:listTool";

export function hasListTool(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.listTool === "1";
}

/**
 * Lets the header's Import fill this tool's list. Call it once per tool
 * island; `onImport` receives the entries read from the file.
 */
export function useHeaderImport(onImport: (list: ParticipantEntry[]) => void): void {
  const cb = useRef(onImport);
  cb.current = onImport;

  useEffect(() => {
    const handle = (e: Event) => {
      const list = (e as CustomEvent<ParticipantEntry[]>).detail;
      if (Array.isArray(list) && list.length > 0) cb.current(list);
    };
    window.addEventListener(IMPORT_EVENT, handle);
    document.documentElement.dataset.listTool = "1";
    window.dispatchEvent(new CustomEvent(LIST_TOOL_EVENT, { detail: true }));
    return () => {
      window.removeEventListener(IMPORT_EVENT, handle);
    };
  }, []);
}
