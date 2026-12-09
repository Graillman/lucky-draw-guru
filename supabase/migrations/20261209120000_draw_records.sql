-- Real Wheel Picker: public records of official draws (realwheelpicker.com/v/<id>).
--
-- The official draw (src/components/ProDraw.astro; protocol in
-- src/lib/wheel/fair.ts; client in src/lib/drawRecords.ts) registers each draw
-- here before its first spin and reveals it after its last one:
--
-- 1. register_draw, before the spin: the fingerprint (SHA-256) of the
--    organiser's secret seed, the list of names, the title, the organiser's
--    name, the numbers of winners and alternates, the language. The server
--    computes the list's fingerprint and its size itself, draws a random salt
--    and an id, and keeps its own time. The names are not stored, unless the
--    organiser chose to publish them.
-- 2. reveal_draw, once, after the spin: the seed, the list again and the names
--    drawn. The server checks that the seed has the registered fingerprint and
--    the list the registered fingerprint, recomputes every draw from seed +
--    salt + list (the formula of drawPicks in fair.ts) and keeps the result
--    only if it is the one claimed.
-- 3. get_draw_record: what the proof page shows, with the other draws
--    registered with the same list in the 24 hours before or after: a draw
--    redone until the "right" winner comes out shows up there.
--
-- Why the list is sent although it is not stored: at registration, so that
-- nobody can register draws under the fingerprint of someone else's list (it
-- is printed on the proof page) and make an honest organiser look like a
-- cheat; at the reveal, so that the server can recompute the winners.
--
-- Why the salt: the organiser's browser picks the seed, so on its own it could
-- try seeds until one favours a friend. The salt is drawn by the server after
-- the fingerprint is registered and enters every draw: no seed can be chosen
-- in advance, and the server, which never sees the seed before the reveal,
-- cannot steer the result either.
--
-- Same rules as 20261209100000_site_tables.sql: the public key has no access
-- to the table, only to the three functions at the end, which have fixed
-- limits and a flood guard.

create table public.draw_records (
  id text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  -- server time of the registration, before the first spin
  created_at timestamptz not null default now(),
  -- server time of the reveal, after the last spin
  revealed_at timestamptz,
  lang text check (lang is null or lang ~ '^[a-z]{2}$'),
  title text not null default '' check (char_length(title) <= 120),
  -- the organiser's name as they typed it (not checked by anyone)
  organizer text not null default '' check (char_length(organizer) <= 80),
  entries integer not null check (entries between 2 and 20000),
  winners_wanted smallint not null check (winners_wanted between 1 and 50),
  alternates_wanted smallint not null check (alternates_wanted between 0 and 20),
  list_hash text not null check (list_hash ~ '^[0-9a-f]{64}$'),
  commitment text not null unique check (commitment ~ '^[0-9a-f]{64}$'),
  salt text not null check (salt ~ '^[0-9a-f]{64}$'),
  -- the names, only when the organiser chose to publish them (personal data)
  list_public boolean not null default false,
  names text[],
  seed text check (seed is null or seed ~ '^[0-9a-f]{64}$'),
  -- names drawn (winners, then alternates) and their places in the list, from 0
  winners text[],
  positions integer[],
  check (entries > winners_wanted + alternates_wanted),
  check ((names is not null) = list_public),
  check (names is null or cardinality(names) = entries),
  check (
    (revealed_at is null and seed is null and winners is null and positions is null)
    or (revealed_at is not null and seed is not null
        and cardinality(winners) = winners_wanted + alternates_wanted
        and cardinality(positions) = winners_wanted + alternates_wanted)
  )
);

create index draw_records_list_idx on public.draw_records (list_hash, created_at);
create index draw_records_created_idx on public.draw_records (created_at desc);

alter table public.draw_records enable row level security;
revoke all on public.draw_records from anon, authenticated;

-- The fingerprint of a list, as fair.ts computes it: SHA-256 of the JSON array
-- of the names (JavaScript's JSON.stringify; with no control character in the
-- names, to_json writes each name exactly as it does). Null when the list
-- breaks the rules of a canonical list (canonicalNames in fair.ts): 2 to
-- 20,000 names of 1 to 200 characters, no control character, no space at
-- either end, Unicode NFC, at most 1,000,000 characters in all.
create function public.rwp_draw_list_hash(p_names text[])
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  n integer := coalesce(cardinality(p_names), 0);
  total bigint := 0;
  e text;
begin
  if n < 2 or n > 20000 or array_ndims(p_names) <> 1 then
    return null;
  end if;
  foreach e in array p_names loop
    if e is null
       or char_length(e) not between 1 and 200
       or e ~ E'[\x01-\x1f\x7f]'
       or e <> btrim(e)
       or not (e is nfc normalized) then
      return null;
    end if;
    total := total + char_length(e);
  end loop;
  if total > 1000000 then
    return null;
  end if;
  return encode(extensions.digest(convert_to(
    '[' || (select string_agg(to_json(u.x)::text, ',' order by u.i) from unnest(p_names) with ordinality as u(x, i)) || ']',
    'UTF8'), 'sha256'), 'hex');
end;
$$;

-- The places drawn (from 0, winners then alternates): the formula of drawPicks
-- in src/lib/wheel/fair.ts. Draw k: d = SHA-256(seed || salt || list fingerprint
-- || k), the three of 32 bytes and k one byte; u = the first 53 bits of d
-- divided by 2^53; the name drawn is number floor(u * names left) among the
-- names left. float8 is IEEE double precision, as in JavaScript, so u * names
-- left rounds the same way on both sides.
create function public.rwp_draw_positions(p_seed bytea, p_salt bytea, p_list_hash bytea, p_total integer, p_draws integer)
returns integer[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  drawn integer[] := '{}';
  taken integer[] := '{}';   -- the same places, in ascending order
  k integer;
  d bytea;
  m bigint;
  r integer;
  pos integer;
  t integer;
  left_count integer;
begin
  for k in 0 .. p_draws - 1 loop
    left_count := p_total - k;
    exit when left_count <= 0;
    d := extensions.digest(p_seed || p_salt || p_list_hash || set_byte('\x00'::bytea, 0, k), 'sha256');
    m := ((get_byte(d, 0)::bigint << 24) | (get_byte(d, 1)::bigint << 16) | (get_byte(d, 2)::bigint << 8) | get_byte(d, 3)::bigint) * 2097152
         + ((get_byte(d, 4) << 13) | (get_byte(d, 5) << 5) | (get_byte(d, 6) >> 3));
    r := least(left_count - 1, floor((m::float8 / 9007199254740992::float8) * left_count::float8)::integer);
    -- the r-th place (from 0) among those not drawn yet
    pos := r;
    foreach t in array taken loop
      exit when t > pos;
      pos := pos + 1;
    end loop;
    drawn := drawn || pos;
    taken := (select array_agg(x order by x) from unnest(taken || pos) as x);
  end loop;
  return drawn;
end;
$$;

-- What the proof page shows. Unknown id: {"found": false} (not null, so that
-- the page can tell "no such draw" from "server unreachable").
-- p_names = false leaves out a published list (link previews do not need it).
create function public.get_draw_record(p_id text, p_names boolean default true)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r public.draw_records;
  same jsonb;
begin
  if p_id is null or p_id !~ '^[A-Za-z0-9]{10}$' then
    return jsonb_build_object('found', false);
  end if;
  select * into r from public.draw_records where id = p_id;
  if r.id is null then
    return jsonb_build_object('found', false);
  end if;
  -- the draws registered with this same list from 24 hours before to 24 hours
  -- after this one (this one included): when, revealed or not, same title or not
  select jsonb_build_object(
           'count', count(*),
           'draws', coalesce(jsonb_agg(jsonb_build_object(
                      'at', o.created_at,
                      'revealed', o.revealed_at is not null,
                      'same_title', o.title = r.title,
                      'this', o.id = r.id) order by o.created_at) filter (where o.rn <= 50), '[]'::jsonb))
    into same
    from (select d.id, d.created_at, d.revealed_at, d.title, row_number() over (order by d.created_at) as rn
            from public.draw_records d
           where d.list_hash = r.list_hash
             and d.created_at between r.created_at - interval '24 hours' and r.created_at + interval '24 hours') as o;
  return jsonb_build_object(
    'found', true,
    'id', r.id,
    'created_at', r.created_at,
    'revealed_at', r.revealed_at,
    'lang', r.lang,
    'title', r.title,
    'organizer', r.organizer,
    'entries', r.entries,
    'winners_wanted', r.winners_wanted,
    'alternates_wanted', r.alternates_wanted,
    'list_hash', r.list_hash,
    'commitment', r.commitment,
    'salt', r.salt,
    'list_public', r.list_public,
    'names', case when r.list_public and coalesce(p_names, true) then to_jsonb(r.names) end,
    'seed', r.seed,
    'winners', to_jsonb(r.winners),
    'positions', to_jsonb(r.positions),
    'same_list', same,
    'now', now()
  );
end;
$$;

-- Before the first spin. Returns {id, created_at, salt, list_hash, entries}.
-- The same registration sent again within the hour (a retry after a lost
-- answer) returns the same record instead of failing.
create function public.register_draw(
  p_commitment text,
  p_names text[],
  p_title text default '',
  p_organizer text default '',
  p_winners integer default 1,
  p_alternates integer default 0,
  p_lang text default null,
  p_publish_list boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  lh text;
  n integer;
  new_id text;
  r public.draw_records;
begin
  if (select count(*) from public.draw_records where created_at > now() - interval '1 minute') >= 60
     or (select count(*) from public.draw_records where created_at > now() - interval '1 day') >= 5000 then
    raise exception 'Too many draws registered right now, try again later';
  end if;
  if p_commitment is null or p_commitment !~ '^[0-9a-f]{64}$' then
    raise exception 'Bad fingerprint';
  end if;
  lh := public.rwp_draw_list_hash(p_names);
  if lh is null then
    raise exception 'Bad list';
  end if;
  n := cardinality(p_names);
  if p_winners is null or p_winners not between 1 and 50
     or p_alternates is null or p_alternates not between 0 and 20
     or n <= p_winners + p_alternates then
    raise exception 'Bad numbers of winners';
  end if;
  select * into r from public.draw_records where commitment = p_commitment;
  if r.id is not null then
    if r.list_hash = lh and r.revealed_at is null and r.created_at > now() - interval '1 hour' then
      return jsonb_build_object('id', r.id, 'created_at', r.created_at, 'salt', r.salt, 'list_hash', r.list_hash, 'entries', r.entries);
    end if;
    raise exception 'This fingerprint is already registered';
  end if;
  loop
    select string_agg(substr(alphabet, 1 + get_byte(b.b, g.i) % length(alphabet), 1), '' order by g.i)
      into new_id
      from (select extensions.gen_random_bytes(10) as b) as b
     cross join generate_series(0, 9) as g(i);
    begin
      insert into public.draw_records (id, lang, title, organizer, entries, winners_wanted, alternates_wanted,
                                       list_hash, commitment, salt, list_public, names)
      values (
        new_id,
        case when p_lang ~ '^[a-z]{2}$' then p_lang end,
        left(btrim(coalesce(p_title, '')), 120),
        left(btrim(coalesce(p_organizer, '')), 80),
        n, p_winners, p_alternates, lh, p_commitment,
        encode(extensions.gen_random_bytes(32), 'hex'),
        coalesce(p_publish_list, false),
        case when coalesce(p_publish_list, false) then p_names end
      )
      returning * into r;
      return jsonb_build_object('id', r.id, 'created_at', r.created_at, 'salt', r.salt, 'list_hash', r.list_hash, 'entries', r.entries);
    exception when unique_violation then
      if exists (select 1 from public.draw_records where commitment = p_commitment) then
        raise exception 'This fingerprint is already registered';
      end if;
      -- this id is taken: draw another one
    end;
  end loop;
end;
$$;

-- After the last spin, once per record. Returns the record (as get_draw_record,
-- without a published list). The same reveal sent again (a retry after a lost
-- answer) returns the record instead of failing.
create function public.reveal_draw(p_id text, p_seed text, p_names text[], p_winners text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.draw_records;
  pos integer[];
  w text[];
begin
  if p_id is null or p_id !~ '^[A-Za-z0-9]{10}$' or p_seed is null or p_seed !~ '^[0-9a-f]{64}$' then
    raise exception 'Bad request';
  end if;
  select * into r from public.draw_records where id = p_id for update;
  if r.id is null then
    raise exception 'No such draw';
  end if;
  -- checked first: without the seed, nothing below runs
  if encode(extensions.digest(decode(p_seed, 'hex'), 'sha256'), 'hex') <> r.commitment then
    raise exception 'This seed does not have the registered fingerprint';
  end if;
  if r.revealed_at is not null then
    if r.seed = p_seed and r.winners = p_winners then
      return public.get_draw_record(p_id, false);
    end if;
    raise exception 'This draw is already revealed';
  end if;
  if cardinality(p_names) is distinct from r.entries
     or public.rwp_draw_list_hash(p_names) is distinct from r.list_hash then
    raise exception 'This is not the registered list';
  end if;
  pos := public.rwp_draw_positions(decode(p_seed, 'hex'), decode(r.salt, 'hex'), decode(r.list_hash, 'hex'),
                                   r.entries, r.winners_wanted + r.alternates_wanted);
  w := (select array_agg(p_names[u.x + 1] order by u.i) from unnest(pos) with ordinality as u(x, i));
  if p_winners is distinct from w then
    raise exception 'These are not the names this draw gives';
  end if;
  update public.draw_records
     set revealed_at = now(), seed = p_seed, winners = w, positions = pos
   where id = p_id;
  return public.get_draw_record(p_id, false);
end;
$$;

-- Who may call which function ------------------------------------------------

revoke all on function public.rwp_draw_list_hash(text[]) from public, anon, authenticated;
revoke all on function public.rwp_draw_positions(bytea, bytea, bytea, integer, integer) from public, anon, authenticated;
revoke all on function public.get_draw_record(text, boolean) from public, anon, authenticated;
revoke all on function public.register_draw(text, text[], text, text, integer, integer, text, boolean) from public, anon, authenticated;
revoke all on function public.reveal_draw(text, text, text[], text[]) from public, anon, authenticated;

grant execute on function public.get_draw_record(text, boolean) to anon, authenticated;
grant execute on function public.register_draw(text, text[], text, text, integer, integer, text, boolean) to anon, authenticated;
grant execute on function public.reveal_draw(text, text, text[], text[]) to anon, authenticated;
