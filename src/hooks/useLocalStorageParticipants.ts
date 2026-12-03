import { useState, useEffect, useCallback, type SetStateAction } from "react";
import { ParticipantEntry } from "@/components/ParticipantInput";

const STORAGE_KEY = "realwheelpicker_participants_v3";

export const useLocalStorageParticipants = () => {
  const [participants, setParticipants] = useState<ParticipantEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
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
  }, []);

  // Save to localStorage whenever participants change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      try {
        if (participants.length > 0) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch (error) {
        console.error("Error saving participants to localStorage:", error);
      }
    }
  }, [participants, isLoaded]);

  // Takes a list or, like React's own setter, a function of the current list.
  const updateParticipants = useCallback((next: SetStateAction<ParticipantEntry[]>) => {
    setParticipants(next);
  }, []);

  const clearParticipants = useCallback(() => {
    setParticipants([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Error clearing localStorage:", error);
    }
  }, []);

  return {
    participants,
    setParticipants: updateParticipants,
    clearParticipants,
    isLoaded,
  };
};
