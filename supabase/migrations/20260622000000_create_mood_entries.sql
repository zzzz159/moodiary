create table if not exists public.mood_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null check (mood in ('radiant', 'happy', 'calm', 'tired', 'sad')),
  note text not null default '' check (char_length(note) <= 360),
  tags text[] not null default '{}',
  energy smallint not null default 3 check (energy between 1 and 5),
  sleep smallint not null default 3 check (sleep between 1 and 5),
  weather text not null default '☀️ 晴朗',
  entry_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mood_entries enable row level security;

create policy "Users can read their own mood entries"
on public.mood_entries for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own mood entries"
on public.mood_entries for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own mood entries"
on public.mood_entries for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own mood entries"
on public.mood_entries for delete
to authenticated
using ((select auth.uid()) = user_id);

create index if not exists mood_entries_user_date_idx
on public.mood_entries (user_id, entry_date desc);

