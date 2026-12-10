// Minimal client for the Supabase REST API (PostgREST).
//
// The site only ever reads a few rows, inserts a row and calls two SQL
// functions. @supabase/supabase-js (auth, realtime, storage, functions…) added
// about 50 KB of compressed JavaScript to every page, because the footer's
// feedback box imported it. These few calls do the same thing with fetch.
//
// Same rules as before: the anonymous key is public by design (row level
// security and the SQL functions decide what it may do: see
// supabase/migrations/20261209100000_site_tables.sql), and every call fails softly.
//
// The site's own project ("Realwheelpicker"), written here rather than read
// from the build's settings: Cloudflare's production builds had none, so the
// gallery, the comments and the counter were off, and previews pointed at
// another project. This is the public key; it is meant to be in the page.
const URL_BASE: string | undefined = 'https://wptssejiimwdyuwftyvq.supabase.co';
const ANON_KEY: string | undefined =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndwdHNzZWppaW13ZHl1d2Z0eXZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTIwOTIsImV4cCI6MjA4OTE2ODA5Mn0.m8dH2EhPFd1g16zI5wT2vlJwYuIi65Jo08t6-CztZFM';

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

/** Calls a SQL function and returns what it returns (null on any failure). */
export async function rpcJson<T>(fn: string, args: Record<string, unknown>): Promise<T | null> {
  if (!supabaseEnabled) return null;
  try {
    const res = await fetch(endpoint(`rpc/${fn}`), {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(args),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
