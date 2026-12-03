import { useState, useEffect } from 'react';
import { getSpinCount, recordSpin } from '@/lib/spinCounter';

// `withCount`: read the site-wide total once on mount (pages that display it).
// It used to be read again every 30 s on every page with a wheel, the home
// page included, which never displays it.
export const useSpinCounter = ({ withCount = false }: { withCount?: boolean } = {}) => {
  const [globalCount, setGlobalCount] = useState<number>(0);
  const [yearlyStart, setYearlyStart] = useState<number>(0);
  const [localSpins, setLocalSpins] = useState(0);

  const initYearlyTracking = (count: number) => {
    try {
      const currentYear = new Date().getFullYear();
      const storedYear = parseInt(localStorage.getItem('spinYear') || '0');
      const storedStart = parseInt(localStorage.getItem('spinYearStart') || String(count));
      if (storedYear !== currentYear) {
        localStorage.setItem('spinYear', String(currentYear));
        localStorage.setItem('spinYearStart', String(count));
        setYearlyStart(count);
      } else {
        setYearlyStart(storedStart);
      }
    } catch {
      setYearlyStart(0);
    }
  };

  useEffect(() => {
    if (!withCount) return;
    let alive = true;
    getSpinCount().then(c => {
      if (!alive) return;
      setGlobalCount(c);
      initYearlyTracking(c);
    });
    return () => { alive = false; };
  }, [withCount]);

  const increment = (): number => {
    recordSpin();
    const next = localSpins + 1;
    setLocalSpins(next);
    return next;
  };

  const getCount = () => localSpins;

  // Spins since Jan 1 of current year
  const yearlyCount = Math.max(0, globalCount - yearlyStart + localSpins);

  return { getCount, increment, globalCount, yearlyCount };
};
