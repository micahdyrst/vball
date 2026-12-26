-- Courtside accounts. Paste all of this into the Supabase SQL Editor and press Run, once.
-- Running it again is safe: it keeps your data and your coach code.
--
-- How the privacy works: every table lives in a private schema that the app cannot reach directly.
-- The app can only call the functions below, and each one checks who is signed in before it answers.
--   Coaches of a team can read and write everything for that team.
--   A player can read their own stats and the shared lineup, and write only their own to-do list and quiz results.

create schema if not exists courtside;
revoke all on schema courtside from public, anon, authenticated;

create table if not exists courtside.settings (id int primary key default 1 check (id = 1), coach_code text not null);
create table if not exists courtside.coaches  (user_id uuid primary key references auth.users on delete cascade);
create table if not exists courtside.teams    (id uuid primary key, name text not null, owner uuid references auth.users on delete set null,
  data jsonb not null, shared jsonb not null default '{}', rev bigint not null default 1, updated_at timestamptz not null default now());
create table if not exists courtside.members  (team_id uuid not null references courtside.teams on delete cascade, user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('coach','player')), player_key text, joined_at timestamptz not null default now(),
  primary key (team_id, user_id), unique (team_id, player_key), check ((role = 'player') = (player_key is not null)));
create table if not exists courtside.codes    (code text primary key, team_id uuid not null references courtside.teams on delete cascade, role text not null check (role in ('coach','player')),
  player_key text, expires_at timestamptz not null default now() + interval '30 days', unique (team_id, player_key));
create table if not exists courtside.stats    (team_id uuid not null references courtside.teams on delete cascade, player_key text not null, data jsonb not null, primary key (team_id, player_key));
create table if not exists courtside.learning (team_id uuid not null references courtside.teams on delete cascade, player_key text not null, data jsonb not null,
  updated_at timestamptz not null default now(), primary key (team_id, player_key));
create table if not exists courtside.tries    (user_id uuid not null, at timestamptz not null default now());

alter table courtside.settings enable row level security;
alter table courtside.coaches  enable row level security;
alter table courtside.teams    enable row level security;
alter table courtside.members  enable row level security;
alter table courtside.codes    enable row level security;
alter table courtside.stats    enable row level security;
alter table courtside.learning enable row level security;
alter table courtside.tries    enable row level security;

-- 8 characters from a 32-letter alphabet with no look-alikes, from the database's secure random source
create or replace function courtside.new_code() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(r.b, i) % 32, 1), '')
  from (select uuid_send(gen_random_uuid()) as b) r, unnest(array[0,1,2,3,4,5,10,11]) i $$;
insert into courtside.settings (coach_code) values (courtside.new_code()) on conflict do nothing;

create or replace function courtside.is_coach(t uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from courtside.members m where m.team_id = t and m.user_id = auth.uid() and m.role = 'coach') $$;

-- at most 10 code guesses an hour for each account
create or replace function courtside.may_try() returns boolean language plpgsql volatile set search_path = '' as $$
begin
  delete from courtside.tries where at < now() - interval '1 hour';
  if (select count(*) from courtside.tries where user_id = auth.uid()) >= 10 then return false; end if;
  insert into courtside.tries (user_id) values (auth.uid()); return true;
end $$;

-- who am I, and which teams am I on
create or replace function public.cs_me() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('coach', exists (select 1 from courtside.coaches where user_id = auth.uid()),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'role', m.role, 'player_key', m.player_key, 'rev', t.rev, 'owner', t.owner = auth.uid()) order by m.joined_at)
      from courtside.members m join courtside.teams t on t.id = m.team_id where m.user_id = auth.uid()), '[]')) $$;

-- one box for every code: a player's code, a coach invite, or the setup code that lets someone create teams
create or replace function public.cs_join(p_code text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare c courtside.codes; k text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if auth.uid() is null then return '{"error":"signin"}'; end if;
  if not courtside.may_try() then return '{"error":"wait"}'; end if;
  if exists (select 1 from courtside.settings where coach_code = k) then
    insert into courtside.coaches values (auth.uid()) on conflict do nothing; return '{"ok":true,"role":"coach"}';
  end if;
  select * into c from courtside.codes where code = k and expires_at > now() for update;
  if not found then return '{"error":"code"}'; end if;
  if exists (select 1 from courtside.members where team_id = c.team_id and user_id = auth.uid()) then return '{"error":"already"}'; end if;
  insert into courtside.members (team_id, user_id, role, player_key) values (c.team_id, auth.uid(), c.role, c.player_key);
  delete from courtside.codes where code = c.code;
  return jsonb_build_object('ok', true, 'role', c.role);
end $$;

-- coaches: save a whole team. base_rev stops two devices from silently overwriting each other
create or replace function public.cs_save_team(p_team uuid, p_name text, p_data jsonb, p_shared jsonb, p_stats jsonb, p_rev bigint) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare cur bigint;
begin
  if auth.uid() is null then return '{"error":"signin"}'; end if;
  if pg_column_size(p_data) + pg_column_size(p_stats) + pg_column_size(p_shared) > 20000000 then return '{"error":"size"}'; end if;
  select rev into cur from courtside.teams where id = p_team for update;
  if not found then
    if not exists (select 1 from courtside.coaches where user_id = auth.uid()) then return '{"error":"forbidden"}'; end if;
    if (select count(*) from courtside.teams where owner = auth.uid()) >= 20 then return '{"error":"limit"}'; end if;
    insert into courtside.teams (id, name, owner, data, shared) values (p_team, left(p_name, 80), auth.uid(), p_data, p_shared);
    insert into courtside.members (team_id, user_id, role) values (p_team, auth.uid(), 'coach'); cur := 1;
  else
    if not courtside.is_coach(p_team) then return '{"error":"forbidden"}'; end if;
    if p_rev is distinct from cur then return jsonb_build_object('error', 'conflict', 'rev', cur); end if;
    cur := cur + 1;
    update courtside.teams set name = left(p_name, 80), data = p_data, shared = p_shared, rev = cur, updated_at = now() where id = p_team;
  end if;
  delete from courtside.stats s where s.team_id = p_team and not (p_stats ? s.player_key);
  insert into courtside.stats (team_id, player_key, data) select p_team, key, value from jsonb_each(p_stats)
    on conflict (team_id, player_key) do update set data = excluded.data;
  return jsonb_build_object('ok', true, 'rev', cur);
end $$;

create or replace function public.cs_load_team(p_team uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not courtside.is_coach(p_team) then return '{"error":"forbidden"}'; end if;
  return (select jsonb_build_object('name', name, 'data', data, 'rev', rev) from courtside.teams where id = p_team);
end $$;

-- coaches: accounts, open codes and learning progress for a team
create or replace function public.cs_accounts(p_team uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not courtside.is_coach(p_team) then return '{"error":"forbidden"}'; end if;
  return jsonb_build_object(
    'owner', (select owner = auth.uid() from courtside.teams where id = p_team),
    'members', coalesce((select jsonb_agg(jsonb_build_object('id', m.user_id, 'role', m.role, 'player_key', m.player_key, 'email', u.email, 'me', m.user_id = auth.uid()))
       from courtside.members m join auth.users u on u.id = m.user_id where m.team_id = p_team), '[]'),
    'codes', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'role', role, 'player_key', player_key)) from courtside.codes where team_id = p_team and expires_at > now()), '[]'),
    'learning', coalesce((select jsonb_object_agg(player_key, data) from courtside.learning where team_id = p_team), '{}'));
end $$;

create or replace function public.cs_make_code(p_team uuid, p_role text, p_player text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare k text := courtside.new_code();
begin
  if not courtside.is_coach(p_team) then return '{"error":"forbidden"}'; end if;
  if p_role = 'player' then
    if not exists (select 1 from courtside.stats where team_id = p_team and player_key = p_player) then return '{"error":"player"}'; end if;
    if exists (select 1 from courtside.members where team_id = p_team and player_key = p_player) then return '{"error":"taken"}'; end if;
    delete from courtside.codes where team_id = p_team and player_key = p_player;
    insert into courtside.codes (code, team_id, role, player_key) values (k, p_team, 'player', p_player);
  elsif p_role = 'coach' then
    delete from courtside.codes where team_id = p_team and role = 'coach';
    insert into courtside.codes (code, team_id, role) values (k, p_team, 'coach');
  else return '{"error":"role"}'; end if;
  return jsonb_build_object('ok', true, 'code', k);
end $$;

-- coaches: take a player's or another coach's sign-in off the team. A player login that is used nowhere else is deleted,
-- so the same email can sign up again with a new code. Stats and learning stay with the roster spot.
create or replace function public.cs_remove_member(p_team uuid, p_user uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r text;
begin
  if not courtside.is_coach(p_team) then return '{"error":"forbidden"}'; end if;
  select role into r from courtside.members where team_id = p_team and user_id = p_user;
  if not found then return '{"error":"missing"}'; end if;
  if r = 'coach' and (p_user = auth.uid() or not exists (select 1 from courtside.teams where id = p_team and owner = auth.uid())) then return '{"error":"forbidden"}'; end if;
  delete from courtside.members where team_id = p_team and user_id = p_user;
  if r = 'player' and not exists (select 1 from courtside.members where user_id = p_user) and not exists (select 1 from courtside.coaches where user_id = p_user) then
    delete from auth.users where id = p_user;
  end if;
  return '{"ok":true}';
end $$;

create or replace function public.cs_delete_team(p_team uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from courtside.teams where id = p_team and owner = auth.uid()) then return '{"error":"forbidden"}'; end if;
  delete from courtside.teams where id = p_team; return '{"ok":true}';
end $$;

-- players: their own stats, their own learning, and the lineup the coach shares with the whole team
create or replace function public.cs_player_home() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m courtside.members;
begin
  select * into m from courtside.members where user_id = auth.uid() and role = 'player' order by joined_at desc limit 1;
  if not found then return '{"error":"forbidden"}'; end if;
  return jsonb_build_object('team', m.team_id, 'player_key', m.player_key,
    'name', (select name from courtside.teams where id = m.team_id), 'shared', (select shared from courtside.teams where id = m.team_id),
    'stats', (select data from courtside.stats where team_id = m.team_id and player_key = m.player_key),
    'learning', (select data from courtside.learning where team_id = m.team_id and player_key = m.player_key));
end $$;

create or replace function public.cs_save_learning(p_team uuid, p_data jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare k text;
begin
  select player_key into k from courtside.members where team_id = p_team and user_id = auth.uid() and role = 'player';
  if not found then return '{"error":"forbidden"}'; end if;
  if pg_column_size(p_data) > 300000 or jsonb_typeof(p_data) <> 'object' then return '{"error":"size"}'; end if;
  insert into courtside.learning (team_id, player_key, data) values (p_team, k, p_data)
    on conflict (team_id, player_key) do update set data = excluded.data, updated_at = now();
  return '{"ok":true}';
end $$;

-- anyone: delete my own account. Teams I own go with it, so the app asks first
create or replace function public.cs_delete_me() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then return '{"error":"signin"}'; end if;
  delete from courtside.teams where owner = auth.uid();
  delete from courtside.learning l using courtside.members m where m.user_id = auth.uid() and m.role = 'player' and l.team_id = m.team_id and l.player_key = m.player_key;
  delete from auth.users where id = auth.uid(); return '{"ok":true}';
end $$;

-- only signed-in people may call these, and nobody may call the private helpers
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, n.nspname as s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname = 'public' and p.proname like 'cs\_%') or n.nspname = 'courtside' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.s = 'public' then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop; end $$;

-- your coach setup code: keep it private. Coaches type it once to be allowed to create teams
select coach_code as "Your coach setup code" from courtside.settings;
