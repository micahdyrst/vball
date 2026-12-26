-- Courtside reminders. Optional. Run accounts/setup.sql first, then follow accounts/REMINDERS.md.
-- Running it again is safe.
--
-- Players choose their own time and turn reminders on themselves. A reminder goes out only on days their workout isn't done.
-- The message is the same for everyone and has no name, stats or other details in it.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists courtside.push_setup (id int primary key default 1 check (id = 1), url text not null, secret text not null, site text not null);
create table if not exists courtside.push (endpoint text primary key check (length(endpoint) < 1000), user_id uuid not null references auth.users on delete cascade,
  p256dh text not null, auth text not null, hour int not null check (hour between 6 and 21), tz text not null, last_sent date, seen_at timestamptz not null default now());
alter table courtside.push_setup enable row level security;
alter table courtside.push       enable row level security;

-- players: turn reminders on, or change the time. Only addresses that belong to the browser makers' push services are accepted
create or replace function public.cs_push_save(p_endpoint text, p_p256dh text, p_auth text, p_hour int, p_tz text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from courtside.members where user_id = auth.uid() and role = 'player') then return '{"error":"forbidden"}'; end if;
  if p_endpoint is null or length(p_endpoint) >= 1000 or p_endpoint !~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/[^\s]+$'
    or coalesce(p_p256dh, '') !~ '^[A-Za-z0-9_-]{80,100}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{16,40}$' or p_hour is null or p_hour not between 6 and 21
    or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then return '{"error":"input"}'; end if;
  if (select count(*) from courtside.push where user_id = auth.uid() and endpoint <> p_endpoint) >= 5 then
    delete from courtside.push where endpoint = (select endpoint from courtside.push where user_id = auth.uid() order by seen_at limit 1); end if;
  insert into courtside.push as p (endpoint, user_id, p256dh, auth, hour, tz) values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_hour, p_tz)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, hour = excluded.hour, tz = excluded.tz, seen_at = now(),
      last_sent = case when p.user_id = excluded.user_id then p.last_sent end;
  return '{"ok":true}';
end $$;

create or replace function public.cs_push_off(p_endpoint text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from courtside.push where endpoint = p_endpoint and user_id = auth.uid(); return '{"ok":true}';
end $$;

-- who is due right now: it's their hour, nothing sent today, still on a team, the coach has the workout on, and it isn't done or skipped
create or replace function courtside.push_due(p_now timestamptz default now()) returns table (endpoint text, p256dh text, auth text) language plpgsql volatile set search_path = '' as $$
begin
  delete from courtside.push x where x.seen_at < p_now - interval '60 days';
  return query update courtside.push x set last_sent = (p_now at time zone x.tz)::date
    where x.hour = extract(hour from p_now at time zone x.tz) and x.last_sent is distinct from (p_now at time zone x.tz)::date
      and exists (select 1 from courtside.members m
        left join courtside.stats s on s.team_id = m.team_id and s.player_key = m.player_key
        left join courtside.learning l on l.team_id = m.team_id and l.player_key = m.player_key
        where m.user_id = x.user_id and m.role = 'player' and coalesce(s.data->>'wk', 'true') <> 'false'
          and not coalesce((l.data->'todo'->to_char(p_now at time zone x.tz, 'YYYY-MM-DD')->'done') ?| array['workout','wkskip'], false))
    returning x.endpoint, x.p256dh, x.auth;
end $$;

create or replace function courtside.push_send() returns void language plpgsql volatile set search_path = '' as $$
declare c courtside.push_setup; d jsonb;
begin
  select * into c from courtside.push_setup; if not found then return; end if;
  select jsonb_agg(jsonb_build_object('e', q.endpoint, 'k', q.p256dh, 'a', q.auth)) into d from courtside.push_due() q;
  if d is not null then
    perform net.http_post(url := c.url, headers := jsonb_build_object('Content-Type', 'application/json', 'x-courtside', c.secret), body := jsonb_build_object('to', d, 'site', c.site), timeout_milliseconds := 20000);
  end if;
end $$;

-- run once from the snippet that accounts/make-keys.html gives you
create or replace function courtside.push_start(p_url text, p_secret text, p_site text) returns text language plpgsql volatile set search_path = '' as $$
begin
  insert into courtside.push_setup (url, secret, site) values (p_url, p_secret, p_site) on conflict (id) do update set url = excluded.url, secret = excluded.secret, site = excluded.site;
  perform cron.schedule('courtside-reminders', '1 * * * *', 'select courtside.push_send()');
  return 'Reminders are on';
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, n.nspname as s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname = 'public' and p.proname like 'cs\_push%') or n.nspname = 'courtside' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.s = 'public' then execute format('grant execute on function %s to authenticated', f.sig); end if;
  end loop; end $$;
