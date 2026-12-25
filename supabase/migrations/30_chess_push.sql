-- ============================================================================
-- 30 · Notifikasi HP (Web Push)
--
-- Kejadian → trigger → antrean chess_pushes → pg_net membangunkan Edge Function
-- chess-push (supabase/functions/chess-push) → layanan push browser → HP.
--
-- Yang dikabari hanya pemain yang sedang TIDAK melihat game: pesan yang ditujukan
-- ke pemain yang baru saja terlihat ditahan sebentar, lalu dibatalkan kalau ia
-- sempat membuka game sesudah kejadiannya.
--
-- Id antrean adalah tiket sekali pakai: Edge Function hanya bisa mengirim pesan
-- yang dibuat trigger di sini. Kunci pengirim (VAPID) dibuat Edge Function sendiri
-- dan tidak pernah keluar dari tabel tertutup chess_push_conf.
--
-- Kegagalan apa pun di sini tidak boleh menggagalkan langkah atau tantangan.
-- Tidak mengubah fungsi lama; hanya menambah.
-- ============================================================================
create extension if not exists pg_net with schema extensions;

create table if not exists public.chess_push_conf (
  one  boolean primary key default true check (one),
  url  text not null,
  anon text not null,   -- kunci anon publik (sama dengan di online.js), syarat memanggil Edge Function
  pub  text,            -- kunci VAPID: publik (dipakai browser saat mendaftar)
  priv jsonb            -- kunci VAPID: rahasia
);
insert into public.chess_push_conf(url, anon) values ('https://ftkbankqixnwssfrbqyc.supabase.co/functions/v1/chess-push',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0a2JhbmtxaXhud3NzZnJicXljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc3ODg0MDEsImV4cCI6MjEwMzM2NDQwMX0.RWVf6xehxQ9BPSK3ykDW8cikP9O5gvGRINwj9TAMaJQ')
on conflict (one) do nothing;

create table if not exists public.chess_push_subs (   -- satu baris per perangkat
  endpoint   text primary key,
  player     uuid not null references public.chess_players(id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  lang       text not null default 'id' check (lang in ('id','en')),
  updated_at timestamptz not null default now()
);
create index if not exists chess_push_subs_player on public.chess_push_subs(player);

create table if not exists public.chess_pushes (
  id         uuid primary key default gen_random_uuid(),
  player     uuid not null references public.chess_players(id) on delete cascade,
  key        text not null,             -- satu kejadian hanya dikabarkan sekali
  kind       text not null check (kind in ('hello','duel','start','turn','tour','ready')),
  data       jsonb not null,
  created_at timestamptz not null default now(),
  due        timestamptz not null,
  done_at    timestamptz,
  unique (player, key)
);
create index if not exists chess_pushes_at on public.chess_pushes(created_at);

alter table public.chess_push_conf enable row level security;
alter table public.chess_push_subs enable row level security;
alter table public.chess_pushes    enable row level security;
revoke all on public.chess_push_conf, public.chess_push_subs, public.chess_pushes from anon, authenticated;
comment on table public.chess_push_conf is 'It''s Just Battle Chess: kunci pengirim notifikasi. RAHASIA, jangan diberi policy baca.';

-- ── Antrean ─────────────────────────────────────────────────────────────────
-- p_seen = kapan pemain terakhir terlihat; p_gap = paling lama jarak antar tanda hadir selama game terbuka.
create or replace function public.chess_push_add(p_player uuid, p_key text, p_kind text, p_data jsonb, p_seen timestamptz, p_gap interval) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid; c public.chess_push_conf;
begin
  if p_player is null or not exists (select 1 from public.chess_push_subs where player = p_player) then return; end if;
  select * into c from public.chess_push_conf;
  if c.priv is null then return; end if;
  delete from public.chess_pushes where created_at < now() - interval '1 day';
  if (select count(*) from public.chess_pushes where player = p_player and created_at > now() - interval '1 hour') >= 60 then return; end if;
  insert into public.chess_pushes(player, key, kind, data, due) values (p_player, p_key, p_kind, p_data, greatest(now(), least(coalesce(p_seen, '-infinity'), now()) + p_gap))
    on conflict (player, key) do nothing returning id into v;
  if v is null then return; end if;
  perform net.http_post(url := c.url, body := jsonb_build_object('id', v), timeout_milliseconds := 5000,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || c.anon, 'apikey', c.anon));
exception when others then
  raise warning 'chess_push_add: %', sqlerrm;
end $$;

-- ── Kejadian ────────────────────────────────────────────────────────────────
create or replace function public.chess_push_duel() returns trigger
language plpgsql security definer set search_path = public as $$
declare a public.chess_players; b public.chess_players;
begin
  select * into a from public.chess_players where id = new.from_id;
  select * into b from public.chess_players where id = new.to_id;
  perform public.chess_push_add(b.id, 'duel:' || new.id, 'duel', jsonb_build_object('duel', new.id, 'foe', a.name, 'base', new.base_sec, 'inc', new.inc_sec), b.seen_at, interval '65 seconds');
  return null;
exception when others then raise warning 'chess_push_duel: %', sqlerrm; return null;
end $$;
drop trigger if exists chess_challenges_push on public.chess_challenges;
create trigger chess_challenges_push after insert on public.chess_challenges for each row when (new.status = 'pending') execute function public.chess_push_duel();

-- Lawan masuk ke room, tanding ulang diterima, atau tiba giliran melangkah
create or replace function public.chess_push_room() returns trigger
language plpgsql security definer set search_path = public as $$
declare seat text; k text := 'start'; n integer := cardinality(new.moves);
begin
  if old.status = 'waiting' then seat := case when old.w_token is null then 'b' else 'w' end;
  elsif old.status = 'ended' then seat := case old.rematch when 'w' then 'b' when 'b' then 'w' end;   -- pengajak; warnanya sudah ditukar
  elsif n > cardinality(old.moves) then k := 'turn'; seat := public.chess_turn(new);
  end if;
  if seat is null or new.w_player is not distinct from new.b_player then return null; end if;
  perform public.chess_push_add(case seat when 'w' then new.w_player else new.b_player end, k || ':' || new.code || ':' || new.game_no || ':' || n, k,
    jsonb_build_object('room', new.code, 'game', new.game_no, 'n', n, 'seat', seat, 'foe', case seat when 'w' then new.b_name else new.w_name end,
      'tour', (select t.code from public.chess_tour_games g join public.chess_tours t on t.id = g.tour where g.room = new.code limit 1)),
    case seat when 'w' then new.w_seen else new.b_seen end, interval '20 seconds');
  return null;
exception when others then raise warning 'chess_push_room: %', sqlerrm; return null;
end $$;
drop trigger if exists chess_rooms_push on public.chess_rooms;
create trigger chess_rooms_push after update of status, moves on public.chess_rooms
  for each row when (new.status = 'playing' and (old.status <> 'playing' or new.moves is distinct from old.moves)) execute function public.chess_push_room();

-- Babak baru. Liga membuat semua partainya sekaligus, jadi cukup satu kabar per pemain.
create or replace function public.chess_push_tour() returns trigger
language plpgsql security definer set search_path = public as $$
declare t public.chess_tours; p public.chess_players;
begin
  select * into t from public.chess_tours where id = new.tour;
  for p in select * from public.chess_players where id in (new.p1, new.p2) loop
    perform public.chess_push_add(p.id, 'tour:' || t.id || ':' || case t.kind when 'cup' then new.round else 0 end, 'tour',
      jsonb_build_object('game', new.id, 'tour', t.code, 'name', t.name, 'cup', t.kind = 'cup', 'round', new.round,
        'foe', (select name from public.chess_players where id = case p.id when new.p1 then new.p2 else new.p1 end)), p.seen_at, interval '65 seconds');
  end loop;
  return null;
exception when others then raise warning 'chess_push_tour: %', sqlerrm; return null;
end $$;
drop trigger if exists chess_tour_games_push on public.chess_tour_games;
create trigger chess_tour_games_push after insert on public.chess_tour_games for each row when (new.p1 is not null and new.p2 is not null) execute function public.chess_push_tour();

-- Lawan sudah menekan "Siap" dan sedang menunggu. Paling sering sekali per jam per partai.
create or replace function public.chess_push_ready() returns trigger
language plpgsql security definer set search_path = public as $$
declare g public.chess_tour_games; p public.chess_players; t public.chess_tours; me text;
begin
  select * into t from public.chess_tours where id = new.tour;
  select name into me from public.chess_players where id = new.player;
  for g in select * from public.chess_tour_games where tour = new.tour and not done and room is null and new.player in (p1, p2) loop
    select * into p from public.chess_players where id = case new.player when g.p1 then g.p2 else g.p1 end;
    if found then
      perform public.chess_push_add(p.id, 'ready:' || g.id || ':' || floor(extract(epoch from now()) / 3600), 'ready',
        jsonb_build_object('game', g.id, 'by', new.player, 'tour', t.code, 'name', t.name, 'foe', me), p.seen_at, interval '65 seconds');
    end if;
  end loop;
  return null;
exception when others then raise warning 'chess_push_ready: %', sqlerrm; return null;
end $$;
drop trigger if exists chess_tour_players_push on public.chess_tour_players;
create trigger chess_tour_players_push after update of ready_at on public.chess_tour_players
  for each row when (new.ready_at is not null and (old.ready_at is null or old.ready_at < new.ready_at - interval '12 seconds')) execute function public.chess_push_ready();

-- ── Dipanggil browser ───────────────────────────────────────────────────────
create or replace function public.chess_push_key() returns text
language sql stable security definer set search_path = public as $$ select pub from public.chess_push_conf $$;

-- Hanya layanan push resmi browser yang diterima, supaya server tidak bisa disuruh menghubungi alamat lain.
create or replace function public.chess_push_on(p_player uuid, p_endpoint text, p_p256dh text, p_auth text, p_lang text) returns void
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); fresh boolean;
begin
  if coalesce(p_endpoint, '') !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)+notify\.windows\.com)/[!-~]+$' or length(p_endpoint) > 1200
     or coalesce(p_p256dh, '') !~ '^B[A-Za-z0-9_-]{86}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{22}$' then
    raise exception 'Notifikasi belum didukung di browser ini.';
  end if;
  fresh := not exists (select 1 from public.chess_push_subs where endpoint = p_endpoint and player = me.id);
  insert into public.chess_push_subs(endpoint, player, p256dh, auth, lang) values (p_endpoint, me.id, p_p256dh, p_auth, case p_lang when 'en' then 'en' else 'id' end)
    on conflict (endpoint) do update set player = excluded.player, p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, updated_at = now();
  delete from public.chess_push_subs where endpoint in (select endpoint from public.chess_push_subs where player = me.id order by updated_at desc, endpoint offset 5);
  if fresh then perform public.chess_push_add(me.id, 'hello:' || md5(p_endpoint), 'hello', jsonb_build_object('only', p_endpoint), null, interval '0'); end if;
end $$;

create or replace function public.chess_push_off(p_endpoint text) returns void
language sql security definer set search_path = public as $$ delete from public.chess_push_subs where endpoint = p_endpoint $$;

-- Kursi sendiri di room yang sedang berjalan, supaya notifikasi bisa dibuka di perangkat mana pun yang masuk ke akun ini.
create or replace function public.chess_my_seat(p_player uuid, p_code text) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player);
begin
  return (select case me.id when w_player then w_token when b_player then b_token end from public.chess_rooms where code = upper(btrim(p_code)) and status <> 'waiting');
end $$;

-- ── Dipanggil Edge Function (service_role) ──────────────────────────────────
create or replace function public.chess_push_setup(p_pub text, p_priv jsonb) returns text
language plpgsql security definer set search_path = public as $$
begin
  update public.chess_push_conf set pub = p_pub, priv = p_priv where pub is null;
  return (select pub from public.chess_push_conf);
end $$;

-- null = tidak perlu dikirim; {wait} = belum waktunya; selain itu isi pesan, perangkat tujuan, dan kunci pengirim.
create or replace function public.chess_push_take(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare x public.chess_pushes; d jsonb; p public.chess_players; ok boolean;
begin
  select * into x from public.chess_pushes where id = p_id for update;
  if not found or x.done_at is not null then return null; end if;
  if x.due > now() then return jsonb_build_object('wait', ceil(extract(epoch from x.due - now()))); end if;
  update public.chess_pushes set done_at = now() where id = x.id;
  d := x.data;
  select * into p from public.chess_players where id = x.player;
  ok := case x.kind
    when 'hello' then true
    when 'duel' then coalesce(p.seen_at, '-infinity') <= x.created_at and exists (select 1 from public.chess_challenges where id = (d->>'duel')::uuid and status = 'pending')
    when 'tour' then coalesce(p.seen_at, '-infinity') <= x.created_at and exists (select 1 from public.chess_tour_games where id = (d->>'game')::uuid and not done and room is null)
    when 'ready' then coalesce(p.seen_at, '-infinity') <= x.created_at and exists (select 1 from public.chess_tour_games g join public.chess_tour_players y on y.tour = g.tour and y.player = (d->>'by')::uuid
      where g.id = (d->>'game')::uuid and not g.done and g.room is null and y.ready_at > now() - interval '30 seconds')
    else exists (select 1 from public.chess_rooms r where r.code = d->>'room' and r.status = 'playing' and r.game_no = (d->>'game')::integer and cardinality(r.moves) = (d->>'n')::integer
      and coalesce(case d->>'seat' when 'w' then r.w_seen else r.b_seen end, '-infinity') <= x.created_at)
    end;
  if not coalesce(ok, false) then return null; end if;
  return (select jsonb_build_object('kind', x.kind, 'data', d - 'only', 'pub', c.pub, 'priv', c.priv,
      'to', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'lang', s.lang)), '[]'::jsonb)
             from public.chess_push_subs s where s.player = x.player and (d->>'only' is null or s.endpoint = d->>'only')))
    from public.chess_push_conf c);
end $$;

create or replace function public.chess_push_gone(p_endpoints text[]) returns void
language sql security definer set search_path = public as $$ delete from public.chess_push_subs where endpoint = any(p_endpoints) $$;

revoke execute on function public.chess_push_add(uuid, text, text, jsonb, timestamptz, interval) from public, anon, authenticated;
revoke execute on function public.chess_push_duel()  from public, anon, authenticated;
revoke execute on function public.chess_push_room()  from public, anon, authenticated;
revoke execute on function public.chess_push_tour()  from public, anon, authenticated;
revoke execute on function public.chess_push_ready() from public, anon, authenticated;
revoke execute on function public.chess_push_setup(text, jsonb) from public, anon, authenticated;
revoke execute on function public.chess_push_take(uuid) from public, anon, authenticated;
revoke execute on function public.chess_push_gone(text[]) from public, anon, authenticated;
revoke execute on function public.chess_push_key() from public;
revoke execute on function public.chess_push_on(uuid, text, text, text, text) from public;
revoke execute on function public.chess_push_off(text) from public;
revoke execute on function public.chess_my_seat(uuid, text) from public;
grant execute on function public.chess_push_setup(text, jsonb) to service_role;
grant execute on function public.chess_push_take(uuid) to service_role;
grant execute on function public.chess_push_gone(text[]) to service_role;
grant execute on function public.chess_push_key() to anon, authenticated, service_role;
grant execute on function public.chess_push_on(uuid, text, text, text, text) to anon, authenticated;
grant execute on function public.chess_push_off(text) to anon, authenticated;
grant execute on function public.chess_my_seat(uuid, text) to anon, authenticated;
notify pgrst, 'reload schema';
