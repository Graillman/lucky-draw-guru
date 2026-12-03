import { supabaseEnabled, selectOne, rpc } from './supabase';

// Spins are counted locally and sent in one call a few seconds later (or when
// the tab is hidden), never one request per spin.
let localBuffer = 0;
let flushTimeout: ReturnType<typeof setTimeout> | null = null;

export async function getSpinCount(): Promise<number> {
  if (!supabaseEnabled) return 0;
  const row = await selectOne<{ total_spins: number }>('spin_counter', { select: 'total_spins', id: 'eq.global' });
  return row?.total_spins ?? 0;
}

function flush(keepalive = false) {
  if (flushTimeout) { clearTimeout(flushTimeout); flushTimeout = null; }
  const amount = localBuffer;
  if (amount <= 0) return;
  localBuffer = 0;
  void rpc('increment_spins', { amount }, keepalive);
}

let listening = false;
export function recordSpin() {
  if (!supabaseEnabled) return;
  localBuffer++;
  if (!listening && typeof document !== 'undefined') {
    listening = true;
    // A visitor who spins and leaves within 5 s used to lose that spin.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush(true);
    });
  }
  if (!flushTimeout) flushTimeout = setTimeout(() => flush(), 5000);
}
