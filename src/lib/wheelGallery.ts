import { supabaseEnabled, selectRows, selectOne, insertRow, rpc } from './supabase';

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
    select: '*',
    is_public: 'eq.true',
    order: 'spin_count.desc',
    limit,
  });
}

export async function saveWheel(wheel: {
  title: string;
  items: string[];
  theme?: string;
  border_style?: string;
  author_name?: string;
}): Promise<string | null> {
  if (!supabaseEnabled) return null;
  const { data, error } = await insertRow<{ id: string }>('saved_wheels', { ...wheel, is_public: true }, 'id');
  if (error) { console.error('Could not publish the wheel'); return null; }
  return data?.id || null;
}

export async function getWheelById(id: string): Promise<SavedWheel | null> {
  if (!supabaseEnabled) return null;
  return selectOne<SavedWheel>('saved_wheels', { select: '*', id: `eq.${id}` });
}

export async function incrementWheelSpins(id: string): Promise<void> {
  if (!supabaseEnabled) return;
  await rpc('increment_wheel_spins', { wheel_id: id });
}
