// Cloudflare Pages Function: realwheelpicker.com/v/<id>, the proof page of an
// official draw (src/pages/verification.astro; the draws are registered by
// src/components/ProDraw.astro).
//
// It serves that page unchanged, except for what link previews read: the
// language, the title (the draw's title, "verified" once its result is in),
// the description (the names drawn, the number of entrants) and the address.
// Discord, WhatsApp, iMessage, Slack, X… then show the result of the draw.
// The page's own script loads the record and checks it in the visitor's
// browser. These pages are never indexed (noindex), and the static page's
// canonical (/verification) is removed: a noindex page must not point
// search engines elsewhere.
//
// The record is read with the site's public key through get_draw_record
// (supabase/migrations/20261209120000_draw_records.sql), without the list.

const SUPABASE_URL = 'https://wptssejiimwdyuwftyvq.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndwdHNzZWppaW13ZHl1d2Z0eXZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTIwOTIsImV4cCI6MjA4OTE2ODA5Mn0.m8dH2EhPFd1g16zI5wT2vlJwYuIi65Jo08t6-CztZFM';

const ID_RE = /^[A-Za-z0-9]{10}$/;

const WORDS = {
  fr: {
    locale: 'fr_FR',
    draw: 'Tirage au sort',
    verified: 'Tirage vérifié',
    registered: 'Tirage enregistré',
    winner: 'Gagnant',
    winners: 'Gagnants',
    alternate: 'Suppléant',
    alternates: 'Suppléants',
    sep: ' : ',
    entries: (n) => `${n.toLocaleString('fr-FR')} participants, chances égales.`,
    pending: 'Résultat à venir : il s’affichera sur cette page après le tirage.',
    tail: 'Vérifiable sur Real Wheel Picker.',
    missing: 'Aucun tirage n’a ce code · Real Wheel Picker',
  },
  en: {
    locale: 'en_US',
    draw: 'Prize draw',
    verified: 'Verified draw',
    registered: 'Registered draw',
    winner: 'Winner',
    winners: 'Winners',
    alternate: 'Alternate',
    alternates: 'Alternates',
    sep: ': ',
    entries: (n) => `${n.toLocaleString('en-US')} entrants, equal chances.`,
    pending: 'Result to come: it will appear on this page after the draw.',
    tail: 'Verifiable on Real Wheel Picker.',
    missing: 'No draw has this code · Real Wheel Picker',
  },
};

/** The names, joined until about `max` characters, with "…" when some are left out. */
function namesLine(names, max) {
  let out = '';
  let i = 0;
  for (; i < names.length; i++) {
    const next = out ? `${out}, ${names[i]}` : names[i];
    if (next.length > max && out) break;
    out = next;
  }
  return i < names.length ? `${out}…` : out;
}

/** The record (without the list), 'missing', or null when the database does not answer. */
async function readRecord(id) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_draw_record`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_id: id, p_names: false }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const r = await res.json();
    if (r && r.found === false) return 'missing';
    return r && r.found === true && typeof r.id === 'string' ? r : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet({ request, env, params }) {
  const id = String(params.id || '');
  const rec = ID_RE.test(id) ? await readRecord(id) : 'missing';

  const asset = await env.ASSETS.fetch(new URL('/verification', request.url));
  const headers = new Headers(asset.headers);
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Cache-Control', 'no-cache');

  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const setContent = (value) => ({ element(el) { el.setAttribute('content', value); } });
  const base = new HTMLRewriter()
    .on('link[rel="canonical"]', { element(el) { el.remove(); } })
    .on('meta[property="og:url"]', setContent(url.toString()))
    .on('meta[name="robots"]', setContent('noindex, follow'));

  if (rec === 'missing') {
    // the page still opens (it says no draw has this code), with a 404
    return base.on('title', { element(el) { el.setInnerContent(WORDS.en.missing); } })
      .transform(new Response(asset.body, { status: 404, headers }));
  }
  if (!rec) {
    // the database did not answer: the page asks again by itself
    return base.transform(new Response(asset.body, { status: 200, headers }));
  }

  const lang = rec.lang === 'fr' ? 'fr' : 'en';
  const w = WORDS[lang];
  const own = typeof rec.title === 'string' && rec.title.trim() ? rec.title.trim() : w.draw;
  const done = typeof rec.revealed_at === 'string' && Array.isArray(rec.winners);
  const title = `${own} · ${done ? w.verified : w.registered}`;
  let description;
  if (done) {
    const n = Number(rec.winners_wanted) || 1;
    const won = rec.winners.slice(0, n).map(String);
    const alt = rec.winners.slice(n).map(String);
    description = `${won.length > 1 ? w.winners : w.winner}${w.sep}${namesLine(won, 110)}.`;
    if (alt.length) description += ` ${alt.length > 1 ? w.alternates : w.alternate}${w.sep}${namesLine(alt, 60)}.`;
    description += ` ${w.entries(Number(rec.entries) || 0)} ${w.tail}`;
  } else {
    description = `${w.pending} ${w.entries(Number(rec.entries) || 0)} ${w.tail}`;
  }

  return base
    .on('html', { element(el) { el.setAttribute('lang', lang); } })
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', setContent(description))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(description))
    .on('meta[property="og:locale"]', setContent(w.locale))
    .on('meta[property="og:image:alt"]', setContent(title))
    .on('meta[name="twitter:title"]', setContent(title))
    .on('meta[name="twitter:description"]', setContent(description))
    .on('meta[name="twitter:image:alt"]', setContent(title))
    .transform(new Response(asset.body, { status: 200, headers }));
}

// Some link-preview bots ask for the headers first.
export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
