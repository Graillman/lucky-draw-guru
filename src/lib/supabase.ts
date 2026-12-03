// Minimal client for the Supabase REST API (PostgREST).
//
// The site only ever reads a few rows, inserts a row and calls two SQL
// functions. @supabase/supabase-js (auth, realtime, storage, functions…) added
// about 50 KB of compressed JavaScript to every page, because the footer's
// feedback box imported it. These few calls do the same thing with fetch.
//
// Same rules as before: the anonymous key is public by design (row level
// security decides what it may do), and every call fails softly.

const URL_BASE = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const ANON_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

/** False when the build has no Supabase settings: callers then do nothing. */
export const supabaseEnabled = Boolean(URL_BASE && ANON_KEY);

type Query = Record<string, string | number | boolean>;

function endpoint(path: string, query?: Query): string {
  const url = new URL(`${URL_BASE!.replace(/\/+$/, '')}/rest/v1/${path}`);
  if (query) for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));
  return url.toString();
}

function headers(extra?: Record<string, string>): Record<string, string> {
  return { apikey: ANON_KEY!, Authorization: `Bearer ${ANON_KEY!}`, ...extra };
}

/** Rows of a table. `query` uses PostgREST syntax, e.g. { is_public: 'eq.true', order: 'spin_count.desc', limit: 30 }. */
export async function selectRows<T>(table: string, query: Query): Promise<T[]> {
  if (!supabaseEnabled) return [];
  try {
    const res = await fetch(endpoint(table, query), { headers: headers() });
    if (!res.ok) return [];
    return (await res.json()) as T[];
  } catch {
    return [];
  }
}

/** Exactly one row, or null (none, several, or an error), like supabase-js `.single()`. */
export async function selectOne<T>(table: string, query: Query): Promise<T | null> {
  if (!supabaseEnabled) return null;
  try {
    const res = await fetch(endpoint(table, query), {
      headers: headers({ Accept: 'application/vnd.pgrst.object+json' }),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Inserts one row. With `returning` (a column list) the inserted row comes back;
 * without it nothing is read back, which is what insert-only tables require
 * (their security rules allow no reads).
 */
export async function insertRow<T = unknown>(
  table: string,
  row: Record<string, unknown>,
  returning?: string,
): Promise<{ data: T | null; error: boolean }> {
  if (!supabaseEnabled) return { data: null, error: true };
  try {
    const res = await fetch(endpoint(table, returning ? { select: returning } : undefined), {
      method: 'POST',
      headers: headers({
        'Content-Type': 'application/json',
        Prefer: returning ? 'return=representation' : 'return=minimal',
        ...(returning ? { Accept: 'application/vnd.pgrst.object+json' } : {}),
      }),
      body: JSON.stringify(row),
    });
    if (!res.ok) return { data: null, error: true };
    return { data: returning ? ((await res.json()) as T) : null, error: false };
  } catch {
    return { data: null, error: true };
  }
}

/** Calls a SQL function exposed by PostgREST. Returns false on any failure. */
export async function rpc(fn: string, args: Record<string, unknown>, keepalive = false): Promise<boolean> {
  if (!supabaseEnabled) return false;
  try {
    const res = await fetch(endpoint(`rpc/${fn}`), {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(args),
      keepalive,
    });
    return res.ok;
  } catch {
    return false;
  }
}
