-- Visitor comments sent from the footer form on realwheelpicker.com.
-- The public (anon) key can only INSERT. Nothing is readable with it.
-- Run once in Supabase > SQL Editor (project "Graillman's Project", the one that holds spin_counter).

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

comment on table public.wheel_feedback is 'Visitor comments from the footer form on realwheelpicker.com. Insert-only for the public; not readable with the anon key.';

create index wheel_feedback_created_at_idx on public.wheel_feedback (created_at desc);

alter table public.wheel_feedback enable row level security;

revoke all on public.wheel_feedback from anon, authenticated;
grant insert on public.wheel_feedback to anon, authenticated;

create policy "Anyone can send a comment"
  on public.wheel_feedback
  for insert
  to anon, authenticated
  with check (status = 'new');

-- Flood guard: at most 20 messages a minute and 500 a day, whoever sends them.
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

revoke all on function public.wheel_feedback_guard() from public, anon, authenticated;

create trigger wheel_feedback_guard
  before insert on public.wheel_feedback
  for each row execute function public.wheel_feedback_guard();
