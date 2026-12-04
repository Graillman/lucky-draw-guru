import { useState, useEffect, useCallback, useRef, type SetStateAction } from "react";
import { ParticipantEntry } from "@/components/ParticipantInput";

/** The home's list. Every other tool keeps its own list under its own key
 *  (see `listKey`), so a class roster typed on one page never turns up as
 *  the numbers of the number picker or the accounts of a giveaway. */
const STORAGE_KEY = "realwheelpicker_participants_v3";

/** Key of the list saved by one tool page. */
export const listKey = (slug: string) => `${STORAGE_KEY}:${slug}`;

interface Options {
  /** True for a list that is only the page's example: it is not saved, so
   *  the page keeps showing its own up-to-date example next time. */
  isExample?: (list: ParticipantEntry[]) => boolean;
}

export const useLocalStorageParticipants = (storageKey: string = STORAGE_KEY, options: Options = {}) => {
  const [participants, setParticipants] = useState<ParticipantEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  // Read through a ref so a new function on each render does not re-save.
  const isExampleRef = useRef(options.isExample);
  isExampleRef.current = options.isExample;

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setParticipants(parsed);
        }
      }
    } catch (error) {
      console.error("Error loading participants from localStorage:", error);
    }
    setIsLoaded(true);
  }, [storageKey]);

  // Save to localStorage whenever participants change (after initial load)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const example = isExampleRef.current?.(participants) ?? false;
      if (participants.length > 0 && !example) {
        localStorage.setItem(storageKey, JSON.stringify(participants));
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch (error) {
      console.error("Error saving participants to localStorage:", error);
    }
  }, [participants, isLoaded, storageKey]);

  // Takes a list or, like React's own setter, a function of the current list.
  const updateParticipants = useCallback((next: SetStateAction<ParticipantEntry[]>) => {
    setParticipants(next);
  }, []);

  const clearParticipants = useCallback(() => {
    setParticipants([]);
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.error("Error clearing localStorage:", error);
    }
  }, [storageKey]);

  return {
    participants,
    setParticipants: updateParticipants,
    clearParticipants,
    isLoaded,
  };
};
