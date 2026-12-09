-- Real Wheel Picker: the site's own tables, in the Supabase project
-- "Realwheelpicker" (wptssejiimwdyuwftyvq), used by nothing else. The site's
-- public key (role anon) can only do what the policies and the SECURITY
-- DEFINER functions below allow: every write has fixed limits and a flood
-- guard, and nothing readable with the key is a list of what people typed,
-- except the gallery wheels Noé approved and a shared wheel whose exact id is
-- known (the link someone chose to share).
--
-- Supabase grants every new table in "public" to anon and authenticated by
-- default: each table below starts by revoking that, then grants only what
-- its policies need.

-- A list of texts, each between 1 and max_len characters (used by checks).
create function public.rwp_texts_ok(items text[], max_len integer)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(char_length(e) between 1 and max_len), false) from unnest(items) as e
$$;

-- 1. The spin counter shown on the site ---------------------------------------

create table public.spin_counter (
  id text primary key default 'global',
  total_spins bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.spin_counter enable row level security;
revoke all on public.spin_counter from anon, authenticated;
grant select on public.spin_counter to anon, authenticated;

create policy "Anyone can read the counter"
  on public.spin_counter for select to anon, authenticated
  using (true);

-- Spins are sent in batches (at most 100 per call).
create function public.increment_spins(amount integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.spin_counter
     set total_spins = total_spins + greatest(1, least(coalesce(amount, 1), 100)),
         updated_at = now()
   where id = 'global';
end;
$$;

-- 2. The gallery ----------------------------------------------------------------
-- Wheels people offer to show to everyone. A wheel sent from the site waits
-- (status 'pending') until Noé approves it in the dashboard (Table editor >
-- saved_wheels > status 'approved'); only approved wheels can be read.

create table public.saved_wheels (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  items text[] not null check (array_length(items, 1) between 2 and 200 and public.rwp_texts_ok(items, 100)),
  theme text not null default 'default' check (char_length(theme) <= 40),
  border_style text not null default 'classic' check (char_length(border_style) <= 40),
  author_name text not null default 'Anonymous' check (char_length(author_name) <= 40),
  lang text check (lang is null or char_length(lang) <= 8),
  spin_count integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now()
);

create index saved_wheels_gallery_idx on public.saved_wheels (status, spin_count desc);
create index saved_wheels_created_idx on public.saved_wheels (created_at desc);

alter table public.saved_wheels enable row level security;
revoke all on public.saved_wheels from anon, authenticated;
grant select on public.saved_wheels to anon, authenticated;

create policy "Anyone can read approved wheels"
  on public.saved_wheels for select to anon, authenticated
  using (status = 'approved');

-- Sending a wheel to the gallery: no direct insert, so the limits and the
-- flood guard cannot be skipped. Returns the new wheel's id.
create function public.publish_wheel(
  p_title text,
  p_items text[],
  p_theme text default 'default',
  p_border_style text default 'classic',
  p_lang text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if (select count(*) from public.saved_wheels where created_at > now() - interval '1 minute') >= 10
     or (select count(*) from public.saved_wheels where created_at > now() - interval '1 day') >= 300 then
    raise exception 'Too many wheels sent right now, try again later';
  end if;
  insert into public.saved_wheels (title, items, theme, border_style, lang)
  values (
    left(btrim(coalesce(p_title, '')), 80),
    p_items,
    coalesce(left(p_theme, 40), 'default'),
    coalesce(left(p_border_style, 40), 'classic'),
    left(p_lang, 8)
  )
  returning id into new_id;
  return new_id;
end;
$$;

create function public.increment_wheel_spins(wheel_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.saved_wheels
     set spin_count = spin_count + 1
   where id = wheel_id and status = 'approved';
end;
$$;

-- 3. Shared links (/w/<id>) -------------------------------------------------------
-- A copy of a wheel that anyone with the link can open. Never listed and not
-- readable as a table (no policy at all): only get_shared_wheel with the exact
-- id, 10 random characters (about 58 bits), opens one.
-- entries: [{"n": "Alice"}, {"n": "Bob", "w": 2}] (n = text, w = weight).
-- settings: a small object (page the wheel was shared from, colours, spin time…).

create table public.shared_wheels (
  id text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  title text not null default '' check (char_length(title) <= 120),
  entries jsonb not null check (jsonb_typeof(entries) = 'array' and jsonb_array_length(entries) between 1 and 1000),
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object' and pg_column_size(settings) <= 4000),
  lang text check (lang is null or char_length(lang) <= 8),
  views integer not null default 0,
  created_at timestamptz not null default now(),
  last_opened_at timestamptz
);

create index shared_wheels_created_idx on public.shared_wheels (created_at desc);

alter table public.shared_wheels enable row level security;
revoke all on public.shared_wheels from anon, authenticated;

create function public.create_shared_wheel(
  p_title text,
  p_entries jsonb,
  p_settings jsonb default '{}'::jsonb,
  p_lang text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  new_id text;
  e jsonb;
  total integer := 0;
begin
  if (select count(*) from public.shared_wheels where created_at > now() - interval '1 minute') >= 120
     or (select count(*) from public.shared_wheels where created_at > now() - interval '1 day') >= 20000 then
    raise exception 'Too many links right now, try again later';
  end if;
  if p_entries is null or jsonb_typeof(p_entries) <> 'array'
     or jsonb_array_length(p_entries) not between 1 and 1000 then
    raise exception 'Bad entries';
  end if;
  for e in select value from jsonb_array_elements(p_entries) loop
    if jsonb_typeof(e) <> 'object'
       or jsonb_typeof(e -> 'n') is distinct from 'string'
       or char_length(e ->> 'n') not between 1 and 200
       or (e ? 'w' and (jsonb_typeof(e -> 'w') <> 'number'
                        or (e ->> 'w')::numeric <= 0
                        or (e ->> 'w')::numeric > 1000000))
       or exists (select 1 from jsonb_object_keys(e) as k where k not in ('n', 'w')) then
      raise exception 'Bad entry';
    end if;
    total := total + char_length(e ->> 'n');
  end loop;
  if total > 50000 then
    raise exception 'Entries too long';
  end if;
  if p_settings is null or jsonb_typeof(p_settings) <> 'object' or pg_column_size(p_settings) > 4000 then
    raise exception 'Bad settings';
  end if;
  loop
    select string_agg(substr(alphabet, 1 + get_byte(r.b, g.i) % length(alphabet), 1), '' order by g.i)
      into new_id
      from (select extensions.gen_random_bytes(10) as b) as r
     cross join generate_series(0, 9) as g(i);
    begin
      insert into public.shared_wheels (id, title, entries, settings, lang)
      values (new_id, left(btrim(coalesce(p_title, '')), 120), p_entries, p_settings, left(p_lang, 8));
      return new_id;
    exception when unique_violation then
      -- this id is taken: draw another one
    end;
  end loop;
end;
$$;

-- Opens one shared wheel. p_count = false for link previews (Discord, WhatsApp…),
-- which should not count as opens.
create function public.get_shared_wheel(p_id text, p_count boolean default true)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.shared_wheels;
begin
  if p_id is null or p_id !~ '^[A-Za-z0-9]{10}$' then
    return null;
  end if;
  if p_count then
    update public.shared_wheels
       set views = views + 1, last_opened_at = now()
     where id = p_id
    returning * into r;
  else
    select * into r from public.shared_wheels where id = p_id;
  end if;
  if r.id is null then
    return null;
  end if;
  return jsonb_build_object(
    'id', r.id, 'title', r.title, 'entries', r.entries,
    'settings', r.settings, 'lang', r.lang, 'created_at', r.created_at
  );
end;
$$;

-- 4. Comments from the footer form ------------------------------------------------
-- Insert-only for the public; nothing readable with the key.

create table public.wheel_feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) between 3 and 2000),
  name text check (name is null or char_length(name) <= 60),
  rating smallint check (rating is null or rating between 1 and 5),
  can_publish boolean not null default false,
  page text check (page is null or char_length(page) <= 200),
  lang text check (lang is null or char_length(lang) <= 8),
  status text not null default 'new' check (status in ('new', 'read', 'published', 'hidden'))
);

create index wheel_feedback_created_at_idx on public.wheel_feedback (created_at desc);

alter table public.wheel_feedback enable row level security;
revoke all on public.wheel_feedback from anon, authenticated;
grant insert on public.wheel_feedback to anon, authenticated;

create policy "Anyone can send a comment"
  on public.wheel_feedback for insert to anon, authenticated
  with check (status = 'new');

-- At most 20 messages a minute and 500 a day, whoever sends them.
create function public.wheel_feedback_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.wheel_feedback where created_at > now() - interval '1 minute') >= 20
     or (select count(*) from public.wheel_feedback where created_at > now() - interval '1 day') >= 500 then
    raise exception 'Too many messages right now, try again later';
  end if;
  return new;
end;
$$;

create trigger wheel_feedback_guard
  before insert on public.wheel_feedback
  for each row execute function public.wheel_feedback_guard();

-- 5. Who may call which function ----------------------------------------------------

revoke all on function public.increment_spins(integer) from public, anon, authenticated;
revoke all on function public.publish_wheel(text, text[], text, text, text) from public, anon, authenticated;
revoke all on function public.increment_wheel_spins(uuid) from public, anon, authenticated;
revoke all on function public.create_shared_wheel(text, jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.get_shared_wheel(text, boolean) from public, anon, authenticated;
revoke all on function public.wheel_feedback_guard() from public, anon, authenticated;

grant execute on function public.increment_spins(integer) to anon, authenticated;
grant execute on function public.publish_wheel(text, text[], text, text, text) to anon, authenticated;
grant execute on function public.increment_wheel_spins(uuid) to anon, authenticated;
grant execute on function public.create_shared_wheel(text, jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.get_shared_wheel(text, boolean) to anon, authenticated;

-- 6. Starting data ------------------------------------------------------------------

insert into public.spin_counter (id, total_spins) values ('global', 0);

-- The site's own example wheels, shown in the gallery from the start (their
-- spin counts start at zero: only real spins are counted).
insert into public.saved_wheels (title, items, theme, border_style, author_name, status) values
  ('Animals of the World', array['Lion','Elephant','Dolphin','Eagle','Panda','Wolf','Tiger','Penguin','Koala','Fox'], 'forest', 'classic', 'RealWheelPicker', 'approved'),
  ('Travel Destinations', array['Tokyo','Paris','New York','Bali','Barcelona','Iceland','Rome','Thailand','Peru','Greece'], 'ocean', 'classic', 'RealWheelPicker', 'approved'),
  ('What to Eat', array['Pizza','Sushi','Tacos','Pasta','Burgers','Curry','Ramen','Salad','BBQ','Poke Bowl'], 'sunset', 'classic', 'RealWheelPicker', 'approved'),
  ('Movie Night', array['Action','Comedy','Horror','Sci-Fi','Romance','Thriller','Documentary','Animation','Drama','Mystery'], 'mono', 'classic', 'RealWheelPicker', 'approved'),
  ('Icebreaker Questions', array['Hidden talent?','Best vacation?','First job?','Unpopular opinion?','Childhood dream?','Fun fact?','Go-to karaoke song?','Dream dinner guest?'], 'pastel', 'classic', 'RealWheelPicker', 'approved'),
  ('Date Night Ideas', array['Cook together','Restaurant','Movie night','Stargazing','DIY spa','Bowling','Art class','Road trip','Board games','Picnic'], 'galaxy', 'classic', 'RealWheelPicker', 'approved'),
  ('Random Country', array['Japan','Brazil','France','Australia','Egypt','Canada','Mexico','India','Italy','Norway'], 'ocean', 'classic', 'RealWheelPicker', 'approved');
