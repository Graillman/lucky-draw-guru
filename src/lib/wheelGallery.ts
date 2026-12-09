import { supabaseEnabled, selectRows, selectOne, rpc, rpcJson } from './supabase';

// The public gallery. A wheel sent from the site waits until it is approved
// (status 'pending' → 'approved' in the dashboard): only approved wheels can
// be read, so nothing anyone types shows up on the site unchecked.

export interface SavedWheel {
  id: string;
  title: string;
  items: string[];
  theme: string;
  border_style: string;
  author_name: string;
  spin_count: number;
  created_at: string;
}

export async function getPublicWheels(limit = 30): Promise<SavedWheel[]> {
  if (!supabaseEnabled) return [];
  return selectRows<SavedWheel>('saved_wheels', {
    select: 'id,title,items,theme,border_style,author_name,spin_count,created_at',
    status: 'eq.approved',
    order: 'spin_count.desc,created_at.desc',
    limit,
  });
}

/** Sends a wheel to the gallery; it is shown once approved. Returns its id, or null. */
export async function saveWheel(wheel: {
  title: string;
  items: string[];
  theme?: string;
  border_style?: string;
  lang?: string;
}): Promise<string | null> {
  if (!supabaseEnabled) return null;
  const items = wheel.items.map((s) => s.trim().slice(0, 100)).filter(Boolean).slice(0, 200);
  if (items.length < 2) return null;
  const id = await rpcJson<string>('publish_wheel', {
    p_title: (wheel.title.trim() || 'Wheel').slice(0, 80),
    p_items: items,
    p_theme: wheel.theme ?? 'default',
    p_border_style: wheel.border_style ?? 'classic',
    p_lang: wheel.lang ?? null,
  });
  return typeof id === 'string' ? id : null;
}

export async function getWheelById(id: string): Promise<SavedWheel | null> {
  if (!supabaseEnabled || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  return selectOne<SavedWheel>('saved_wheels', {
    select: 'id,title,items,theme,border_style,author_name,spin_count,created_at',
    id: `eq.${id}`,
  });
}

export async function incrementWheelSpins(id: string): Promise<void> {
  if (!supabaseEnabled) return;
  await rpc('increment_wheel_spins', { wheel_id: id });
}
