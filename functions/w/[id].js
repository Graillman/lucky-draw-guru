// Cloudflare Pages Function: realwheelpicker.com/w/<id>, the short link made
// by the Share window (src/components/share/ShareDialog.tsx).
//
// It serves the page the wheel was shared from, unchanged, except for the
// lines link previews read: title, description and address. Discord, WhatsApp,
// iMessage, Slack, X… then show the wheel's title and its first entries
// instead of the site's generic text. The wheel itself is loaded by the page
// (src/lib/shareLinks.ts). These pages are never indexed (noindex).
//
// The wheel is read with the site's public key through get_shared_wheel
// (supabase/migrations/20261209100000_site_tables.sql), with p_count = false:
// a preview is not an open.

const SUPABASE_URL = 'https://wptssejiimwdyuwftyvq.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndwdHNzZWppaW13ZHl1d2Z0eXZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTIwOTIsImV4cCI6MjA4OTE2ODA5Mn0.m8dH2EhPFd1g16zI5wT2vlJwYuIi65Jo08t6-CztZFM';

// Home page of each language (src/i18n/langs.ts); the others are /<code>.
const HOMES = { en: '/', fr: '/tirage-au-sort', es: '/sorteo-online', pt: '/sorteio-online', de: '/zufallsgenerator', it: '/sorteggio-online' };
const LANGS = ['en', 'fr', 'es', 'pt', 'de', 'it', 'ja', 'ko', 'zh', 'ru', 'pl', 'tr', 'nl', 'id', 'vi', 'ar', 'th', 'hi', 'uk', 'sv', 'cs', 'ro'];

// What the preview says: "<Wheel>: A, B, C…" when the wheel has no title, then
// "<n entries>: A, B, C, D… <spin it>".
const WORDS = {
  en: { wheel: 'Wheel', sep: ': ', n: (n) => `${n} entries`, cta: 'Spin it free on Real Wheel Picker.' },
  fr: { wheel: 'Roue', sep: ' : ', n: (n) => `${n} entrées`, cta: 'Faites-la tourner gratuitement sur Real Wheel Picker.' },
  es: { wheel: 'Rueda', sep: ': ', n: (n) => `${n} opciones`, cta: 'Gírala gratis en Real Wheel Picker.' },
  pt: { wheel: 'Roleta', sep: ': ', n: (n) => `${n} opções`, cta: 'Gire de graça no Real Wheel Picker.' },
  de: { wheel: 'Rad', sep: ': ', n: (n) => `${n} Einträge`, cta: 'Kostenlos drehen auf Real Wheel Picker.' },
  it: { wheel: 'Ruota', sep: ': ', n: (n) => `${n} voci`, cta: 'Falla girare gratis su Real Wheel Picker.' },
  ja: { wheel: 'ルーレット', sep: '：', n: (n) => `${n}項目`, cta: 'Real Wheel Picker で無料で回せます。' },
  ko: { wheel: '돌림판', sep: ': ', n: (n) => `항목 ${n}개`, cta: 'Real Wheel Picker에서 무료로 돌려 보세요.' },
  zh: { wheel: '转盘', sep: '：', n: (n) => `${n} 个选项`, cta: '在 Real Wheel Picker 免费转动。' },
  ru: { wheel: 'Колесо', sep: ': ', n: (n) => `Вариантов: ${n}`, cta: 'Крутите бесплатно на Real Wheel Picker.' },
  uk: { wheel: 'Колесо', sep: ': ', n: (n) => `Варіантів: ${n}`, cta: 'Крутіть безкоштовно на Real Wheel Picker.' },
  pl: { wheel: 'Koło', sep: ': ', n: (n) => `Pozycje: ${n}`, cta: 'Zakręć za darmo na Real Wheel Picker.' },
  tr: { wheel: 'Çark', sep: ': ', n: (n) => `${n} seçenek`, cta: "Real Wheel Picker'da ücretsiz çevir." },
  nl: { wheel: 'Rad', sep: ': ', n: (n) => `${n} items`, cta: 'Gratis draaien op Real Wheel Picker.' },
  id: { wheel: 'Roda', sep: ': ', n: (n) => `${n} pilihan`, cta: 'Putar gratis di Real Wheel Picker.' },
  vi: { wheel: 'Vòng quay', sep: ': ', n: (n) => `${n} mục`, cta: 'Quay miễn phí trên Real Wheel Picker.' },
  ar: { wheel: 'العجلة', sep: ': ', n: (n) => `عدد الخيارات ${n}`, cta: 'أدرها مجانًا على Real Wheel Picker.' },
  th: { wheel: 'วงล้อ', sep: ': ', n: (n) => `${n} รายการ`, cta: 'หมุนฟรีที่ Real Wheel Picker' },
  hi: { wheel: 'चक्र', sep: ': ', n: (n) => `${n} विकल्प`, cta: 'Real Wheel Picker पर मुफ़्त घुमाएँ।' },
  sv: { wheel: 'Hjul', sep: ': ', n: (n) => `${n} alternativ`, cta: 'Snurra gratis på Real Wheel Picker.' },
  cs: { wheel: 'Kolo', sep: ': ', n: (n) => `Položky: ${n}`, cta: 'Roztočte ho zdarma na Real Wheel Picker.' },
  ro: { wheel: 'Roată', sep: ': ', n: (n) => `${n} opțiuni`, cta: 'Învârte-o gratuit pe Real Wheel Picker.' },
};

const STOPS = { ja: '。', zh: '。', th: '', hi: '।' };

const ID_RE = /^[A-Za-z0-9]{10}$/;
// A page of the site the wheel may come from (never another /w/ page).
const PAGE_RE = /^\/(?!w\/)[a-z0-9-]{1,80}$/;

const homeOf = (lang) => HOMES[lang] || `/${lang}`;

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

async function readWheel(id) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_shared_wheel`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_id: id, p_count: false }),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const w = await res.json();
    return w && Array.isArray(w.entries) ? w : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function page(env, request, path) {
  const res = await env.ASSETS.fetch(new URL(path, request.url));
  return res.ok ? res : null;
}

export async function onRequestGet({ request, env, params }) {
  const id = String(params.id || '');
  const wheel = ID_RE.test(id) ? await readWheel(id) : null;
  const lang = wheel && LANGS.includes(wheel.lang) ? wheel.lang : 'en';
  const from = wheel && wheel.settings && typeof wheel.settings.p === 'string' && PAGE_RE.test(wheel.settings.p) ? wheel.settings.p : null;

  const asset =
    (from && (await page(env, request, from))) ||
    (await page(env, request, homeOf(lang))) ||
    (await env.ASSETS.fetch(new URL('/', request.url)));

  const headers = new Headers(asset.headers);
  headers.set('X-Robots-Tag', 'noindex');
  headers.set('Cache-Control', 'no-cache');

  if (!wheel) {
    // Not found: the page still opens (it says the link opens nothing), with a 404.
    return new Response(asset.body, { status: 404, headers });
  }

  const w = WORDS[lang] || WORDS.en;
  const names = wheel.entries.map((e) => (e && typeof e.n === 'string' ? e.n : '')).filter(Boolean);
  const own = typeof wheel.title === 'string' ? wheel.title.trim() : '';
  const title = own || `${w.wheel}${w.sep}${namesLine(names, 60)}`;
  const line = namesLine(names, 150);
  // The sentence ends before the call to spin (not after "…", nor in Thai, which has no full stop).
  const stop = line.endsWith('…') ? '' : STOPS[lang] ?? '.';
  const description = `${w.n(names.length)}${w.sep}${line}${stop} ${w.cta}`;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';

  const setContent = (value) => ({ element(el) { el.setAttribute('content', value); } });
  const rewritten = new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"]', setContent(description))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(description))
    .on('meta[name="twitter:title"]', setContent(title))
    .on('meta[name="twitter:description"]', setContent(description))
    .on('meta[property="og:url"]', setContent(url.toString()))
    .on('meta[name="robots"]', setContent('noindex, follow'))
    .transform(new Response(asset.body, { status: 200, headers }));
  return rewritten;
}

// Some link-preview bots ask for the headers first.
export async function onRequestHead(context) {
  const res = await onRequestGet(context);
  return new Response(null, { status: res.status, headers: res.headers });
}
