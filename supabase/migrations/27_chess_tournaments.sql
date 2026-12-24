-- ============================================================================
-- 27 · Turnamen antar pemain terdaftar
--
-- Dua format: 'cup' (sistem gugur, 4–16 pemain) dan 'league' (semua bertemu
-- semua, 4–8 pemain). Room dibuat lewat chess_create + chess_join yang sudah
-- ada, jadi aturan partai, jam, dan ELO tidak berubah.
--
-- Partai baru dimulai kalau kedua pemain menekan "Siap" dan sama-sama membuka
-- halaman turnamen, supaya tidak ada jam yang berjalan tanpa pemainnya.
-- Bagan maju sendiri lewat chess_tour_tick, dipanggil dari chess_tour dan
-- chess_inbox. Tidak butuh cron.
--
-- Urutan kunci: turnamen → room → partai turnamen. Trigger di chess_rooms hanya
-- mencatat hasil ke partai turnamen dan tidak pernah mengunci turnamennya.
-- ============================================================================
create table if not exists public.chess_tours (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,
  name       text not null,
  host       uuid references public.chess_players(id) on delete set null,
  kind       text not null check (kind in ('cup','league')),
  base_sec   integer not null check (base_sec between 60 and 7200),   -- wajib pakai jam, supaya babak pasti selesai
  inc_sec    integer not null check (inc_sec between 0 and 60),
  limit_sec  integer not null check (limit_sec in (900, 86400, 259200)), -- batas mulai tiap babak
  status     text not null default 'open' check (status in ('open','playing','done','cancelled')),
  round      integer not null default 0,
  winner     uuid references public.chess_players(id) on delete set null,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at   timestamptz
);
create index if not exists chess_tours_status on public.chess_tours(status, created_at desc);

create table if not exists public.chess_tour_players (
  tour      uuid not null references public.chess_tours(id) on delete cascade,
  player    uuid not null references public.chess_players(id) on delete cascade,
  seed      integer,                -- unggulan menurut ELO saat dimulai
  ready_at  timestamptz,            -- terakhir terlihat menunggu lawan
  joined_at timestamptz not null default clock_timestamp(),
  primary key (tour, player)
);
create index if not exists chess_tour_players_p on public.chess_tour_players(player);

create table if not exists public.chess_tour_games (
  id       uuid primary key default gen_random_uuid(),
  tour     uuid not null references public.chess_tours(id) on delete cascade,
  round    integer not null,
  slot     integer not null,
  p1       uuid references public.chess_players(id) on delete set null,
  p2       uuid references public.chess_players(id) on delete set null,
  flip     boolean not null default false,  -- true = p1 memegang Hitam
  ok1      boolean not null default false,  -- p1 pernah siap di babak ini
  ok2      boolean not null default false,
  due      timestamptz not null,            -- batas mulai
  room     text,
  replay   integer not null default 0,      -- 1 = main ulang setelah seri
  res      text check (res in ('w','b','draw')),
  win      smallint check (win in (0,1,2)), -- 0 seri; null saat selesai = tidak ada yang menang
  how      text check (how in ('play','black','bye','absent','seed','late','none')),
  done     boolean not null default false,
  unique (tour, round, slot)
);
create index if not exists chess_tour_games_room on public.chess_tour_games(room) where room is not null;

alter table public.chess_tours        enable row level security;
alter table public.chess_tour_players enable row level security;
alter table public.chess_tour_games   enable row level security;
revoke all on public.chess_tours, public.chess_tour_players, public.chess_tour_games from anon, authenticated;
comment on table public.chess_tours is 'It''s Just Battle Chess: turnamen. Tanpa policy baca; akses hanya lewat fungsi chess_*.';

-- ── Hasil partai masuk ke bagan ─────────────────────────────────────────────
create or replace function public.chess_tour_result() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.chess_tour_games set res = new.result where room = new.code and res is null and not done;
  return null;
end $$;
drop trigger if exists chess_rooms_tour on public.chess_rooms;
create trigger chess_rooms_tour after update on public.chess_rooms
  for each row when (new.status = 'ended' and old.status is distinct from 'ended') execute function public.chess_tour_result();

-- ── Klasemen ────────────────────────────────────────────────────────────────
-- Poin sama: lebih banyak menang, lalu mutu lawan yang dikalahkan (Sonneborn–Berger), lalu unggulan.
create or replace function public.chess_tour_table(p_tour uuid)
returns table (player uuid, seed integer, pts numeric, w bigint, d bigint, l bigint, n bigint)
language sql stable set search_path = public as $$
  with g as (
    select x.p1 p, x.p2 o, case x.win when 1 then 1 when 0 then 0.5 else 0 end s from public.chess_tour_games x where x.tour = p_tour and x.done
    union all
    select x.p2, x.p1, case x.win when 2 then 1 when 0 then 0.5 else 0 end from public.chess_tour_games x where x.tour = p_tour and x.done),
  s as (select t.player, t.seed, coalesce(sum(g.s), 0) pts, count(*) filter (where g.s = 1) w, count(*) filter (where g.s = 0.5) d, count(*) filter (where g.s = 0) l
        from public.chess_tour_players t left join g on g.p = t.player where t.tour = p_tour group by t.player, t.seed)
  select s.player, s.seed, s.pts, s.w, s.d, s.l,
         row_number() over (order by s.pts desc, s.w desc, (select coalesce(sum(g.s * o.pts), 0) from g join s o on o.player = g.o where g.p = s.player) desc, s.seed)
  from s
$$;

-- ── Penggerak bagan (pemanggil sudah mengunci turnamennya) ──────────────────
create or replace function public.chess_tour_tick(p_tour uuid) returns void
language plpgsql security definer set search_path = public as $$
declare t public.chess_tours; r public.chess_rooms; g public.chess_tour_games; v_win smallint; v_how text; v_who uuid; s1 integer; s2 integer;
begin
  select * into t from public.chess_tours where id = p_tour;
  if t.status is distinct from 'playing' then return; end if;

  -- Partai yang ditinggal: jam habis, atau langkah pertama tidak datang dalam 3 menit. Satu per panggilan.
  select x.* into r from public.chess_rooms x join public.chess_tour_games y on y.room = x.code
    where y.tour = t.id and not y.done and y.res is null and x.status = 'playing'
      and case when cardinality(x.moves) < 2 then x.turn_at < now() - interval '3 minutes' else public.chess_left(x) <= 0 end
    limit 1 for update of x skip locked;
  if found then
    update public.chess_rooms set status = 'ended', reason = 'timeout', draw_offer = null, updated_at = now(),
      result = case public.chess_turn(r) when 'w' then 'b' else 'w' end,
      w_ms = case public.chess_turn(r) when 'w' then 0 else w_ms end, b_ms = case public.chess_turn(r) when 'b' then 0 else b_ms end
      where code = r.code;
  end if;
  -- Room yang sudah terhapus: partainya dibuka lagi
  update public.chess_tour_games y set room = null where y.tour = t.id and not y.done and y.res is null and y.room is not null
    and not exists (select 1 from public.chess_rooms x where x.code = y.room);

  for g in select * from public.chess_tour_games where tour = t.id and not done order by round, slot loop
    v_win := null;
    if g.p1 is null or g.p2 is null then
      v_win := case when g.p1 is not null then 1 when g.p2 is not null then 2 end; v_how := 'bye';
    elsif g.res is not null then
      v_how := 'play';
      if g.res <> 'draw' then v_win := case when (g.res = 'w') <> g.flip then 1 else 2 end;
      elsif t.kind = 'league' then v_win := 0;
      elsif g.replay = 0 then   -- sistem gugur, seri pertama: main ulang dengan warna ditukar
        update public.chess_tour_games set replay = 1, flip = not flip, room = null, res = null, ok1 = false, ok2 = false,
          due = now() + make_interval(secs => t.limit_sec) where id = g.id;
        continue;
      else v_win := case when g.flip then 1 else 2 end; v_how := 'black';   -- seri lagi: Hitam lolos
      end if;
    elsif g.room is null and g.due < now() then
      if g.ok1 <> g.ok2 then v_win := case when g.ok1 then 1 else 2 end; v_how := 'absent';
      elsif not g.ok1 then v_how := 'none';
      elsif t.kind = 'league' then v_win := 0; v_how := 'late';
      else
        select seed into s1 from public.chess_tour_players where tour = t.id and player = g.p1;
        select seed into s2 from public.chess_tour_players where tour = t.id and player = g.p2;
        v_win := case when s1 < s2 then 1 else 2 end; v_how := 'seed';
      end if;
    else continue;
    end if;
    update public.chess_tour_games set done = true, win = v_win, how = v_how where id = g.id;
  end loop;

  if exists (select 1 from public.chess_tour_games where tour = t.id and not done) then return; end if;
  if t.kind = 'cup' and (select count(*) from public.chess_tour_games where tour = t.id and round = t.round) > 1 then
    insert into public.chess_tour_games(tour, round, slot, p1, p2, flip, due)
      select t.id, t.round + 1, x.slot / 2,
        (array_agg(case x.win when 1 then x.p1 when 2 then x.p2 end) filter (where x.slot % 2 = 0))[1],
        (array_agg(case x.win when 1 then x.p1 when 2 then x.p2 end) filter (where x.slot % 2 = 1))[1],
        random() < 0.5, now() + make_interval(secs => t.limit_sec)
      from public.chess_tour_games x where x.tour = t.id and x.round = t.round group by x.slot / 2;
    update public.chess_tours set round = t.round + 1 where id = t.id;
    return;
  end if;
  if t.kind = 'cup' then
    select case win when 1 then p1 when 2 then p2 end into v_who from public.chess_tour_games where tour = t.id and round = t.round;
  else
    select player into v_who from public.chess_tour_table(t.id) where n = 1 and pts > 0;
  end if;
  update public.chess_tours set status = 'done', winner = v_who, ended_at = now() where id = t.id;
end $$;

-- ── Bentuk publik: hanya nama, ELO, dan hasil ───────────────────────────────
create or replace function public.chess_tour_view(p_tour uuid, p_me uuid) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('code', t.code, 'name', t.name, 'kind', t.kind, 'base', t.base_sec, 'inc', t.inc_sec, 'limit', t.limit_sec,
    'status', t.status, 'round', t.round, 'max', case t.kind when 'cup' then 16 else 8 end,
    'host', (select name from public.chess_players where id = t.host), 'hosting', coalesce(t.host = p_me, false),
    'joined', exists (select 1 from public.chess_tour_players where tour = t.id and player = p_me),
    'winner', (select name from public.chess_players where id = t.winner),
    'players', (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'elo', p.elo, 'online', public.chess_online(p.seen_at), 'me', p.id = p_me) order by x.seed, x.joined_at), '[]'::jsonb)
                from public.chess_tour_players x join public.chess_players p on p.id = x.player where x.tour = t.id),
    'games', (select coalesce(jsonb_agg(jsonb_build_object('r', g.round, 's', g.slot, 'a', a.name, 'b', b.name, 'win', g.win, 'how', g.how, 'done', g.done,
                'live', g.room is not null and not g.done, 'replay', g.replay, 'me', coalesce(p_me in (g.p1, g.p2), false)) order by g.round, g.slot), '[]'::jsonb)
              from public.chess_tour_games g left join public.chess_players a on a.id = g.p1 left join public.chess_players b on b.id = g.p2 where g.tour = t.id),
    'table', case when t.kind = 'league' and t.status in ('playing','done') then
      (select jsonb_agg(jsonb_build_object('name', p.name, 'pts', x.pts, 'w', x.w, 'd', x.d, 'l', x.l, 'me', p.id = p_me) order by x.n) from public.chess_tour_table(t.id) x join public.chess_players p on p.id = x.player) end,
    -- Lawan yang masih harus dihadapi
    'todo', (select coalesce(jsonb_agg(jsonb_build_object('foe', p.name, 'online', public.chess_online(p.seen_at), 'ready', coalesce(x.ready_at > now() - interval '12 seconds', false),
                'replay', g.replay, 'side', case when (g.p1 = p_me) <> g.flip then 'w' else 'b' end, 'left', greatest(0, extract(epoch from g.due - now()))::integer) order by g.round, g.slot), '[]'::jsonb)
             from public.chess_tour_games g join public.chess_tour_players x on x.tour = g.tour and x.player = case when g.p1 = p_me then g.p2 else g.p1 end
             join public.chess_players p on p.id = x.player where g.tour = t.id and not g.done and g.room is null and p_me in (g.p1, g.p2)),
    -- Kursi sendiri di partai yang sedang berjalan
    'go', (select jsonb_build_object('code', r.code, 'foe', case when r.w_player = p_me then r.b_name else r.w_name end, 'token', case when r.w_player = p_me then r.w_token else r.b_token end)
           from public.chess_tour_games g join public.chess_rooms r on r.code = g.room
           where g.tour = t.id and not g.done and g.res is null and r.status = 'playing' and p_me in (r.w_player, r.b_player) limit 1))
  from public.chess_tours t where t.id = p_tour
$$;

-- Kabar untuk kotak masuk: partai yang menunggu dimainkan, dan turnamen yang baru selesai
create or replace function public.chess_tour_news(p_me uuid) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'todo', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id::text || g.replay, 'code', t.code, 'name', t.name, 'kind', t.kind, 'foe', p.name,
               'live', g.room is not null, 'ready', coalesce(x.ready_at > now() - interval '12 seconds', false)) order by g.due, g.round, g.slot), '[]'::jsonb)
             from public.chess_tour_games g join public.chess_tours t on t.id = g.tour and t.status = 'playing'
             join public.chess_tour_players x on x.tour = g.tour and x.player = case when g.p1 = p_me then g.p2 else g.p1 end
             join public.chess_players p on p.id = x.player where not g.done and g.res is null and p_me in (g.p1, g.p2)),
    'done', (select coalesce(jsonb_agg(jsonb_build_object('code', t.code, 'name', t.name, 'winner', p.name, 'me', coalesce(t.winner = p_me, false)) order by t.ended_at desc), '[]'::jsonb)
             from public.chess_tour_players x join public.chess_tours t on t.id = x.tour left join public.chess_players p on p.id = t.winner
             where x.player = p_me and t.status = 'done' and t.ended_at > now() - interval '24 hours'))
$$;

-- ── Fungsi publik ───────────────────────────────────────────────────────────
-- Daftar turnamen: g = mine | open | done
create or replace function public.chess_tours(p_player uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('g', x.g, 'code', x.code, 'name', x.name, 'kind', x.kind, 'base', x.base_sec, 'inc', x.inc_sec, 'status', x.status,
      'n', (select count(*) from public.chess_tour_players y where y.tour = x.id), 'max', case x.kind when 'cup' then 16 else 8 end,
      'host', (select name from public.chess_players where id = x.host), 'winner', (select name from public.chess_players where id = x.winner),
      'todo', exists (select 1 from public.chess_tour_games z where z.tour = x.id and x.status = 'playing' and not z.done and me.id in (z.p1, z.p2))) order by x.n), '[]'::jsonb)
    from (select v.*, row_number() over (partition by v.g order by (v.status = 'playing') desc, coalesce(v.ended_at, v.created_at) desc) n from (
      select t.*, case when (t.host = me.id or exists (select 1 from public.chess_tour_players y where y.tour = t.id and y.player = me.id)) and (t.status <> 'done' or t.ended_at > now() - interval '7 days') then 'mine'
                       when t.status = 'open' then 'open' when t.status = 'done' then 'done' end g
      from public.chess_tours t where t.status <> 'cancelled' and not (t.status = 'open' and t.created_at < now() - interval '14 days')) v where v.g is not null) x
    where x.n <= case x.g when 'done' then 10 else 30 end);
end $$;

create or replace function public.chess_tour_new(p_player uuid, p_name text, p_kind text, p_base integer, p_inc integer, p_limit integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); v_code text; v_id uuid;
  nm text := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')), 30));
begin
  perform 1 from public.chess_players where id = me.id for update;   -- satu per satu per pembuat
  if length(nm) < 3 then raise exception 'Nama turnamen minimal 3 huruf.'; end if;
  if p_kind is null or p_kind not in ('cup','league') or p_base is null or p_base not between 60 and 7200 or p_inc is null or p_inc not between 0 and 60
     or p_limit is null or p_limit not in (900, 86400, 259200) then raise exception 'Pengaturan partai tidak dikenal.'; end if;
  update public.chess_tours set status = 'cancelled', ended_at = now() where status = 'open' and created_at < now() - interval '14 days';
  delete from public.chess_tours where status = 'cancelled' and ended_at < now() - interval '1 day';
  if (select count(*) from public.chess_tours where host = me.id and status in ('open','playing')) >= 3 then
    raise exception 'Kamu punya 3 turnamen yang belum selesai. Selesaikan atau batalkan salah satu dulu.'; end if;
  if (select count(*) from public.chess_tours where host = me.id and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Terlalu banyak turnamen. Coba lagi satu jam lagi.'; end if;
  loop
    v_code := left(public.chess_code(), 6);
    exit when not exists (select 1 from public.chess_tours where code = v_code);
  end loop;
  insert into public.chess_tours(code, name, host, kind, base_sec, inc_sec, limit_sec) values (v_code, nm, me.id, p_kind, p_base, p_inc, p_limit) returning id into v_id;
  insert into public.chess_tour_players(tour, player) values (v_id, me.id);
  return public.chess_tour_view(v_id, me.id);
end $$;

-- Buka turnamen. p_ready = sedang menunggu lawan; kalau lawannya juga siap, partainya langsung dibuat.
create or replace function public.chess_tour(p_player uuid, p_code text, p_ready boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); t public.chess_tours; g public.chess_tour_games; w public.chess_players; b public.chess_players; r jsonb;
begin
  select * into t from public.chess_tours where code = upper(btrim(p_code)) for update;
  if not found then raise exception 'Turnamen tidak ditemukan. Cek lagi tautannya.'; end if;
  perform public.chess_tour_tick(t.id);
  if not coalesce(p_ready, false) then
    update public.chess_tour_players set ready_at = null where tour = t.id and player = me.id and ready_at is not null;
  elsif exists (select 1 from public.chess_tours where id = t.id and status = 'playing') then
    update public.chess_tour_players set ready_at = now() where tour = t.id and player = me.id;
    update public.chess_tour_games set ok1 = ok1 or p1 = me.id, ok2 = ok2 or p2 = me.id where tour = t.id and not done and room is null and me.id in (p1, p2);
    select x.* into g from public.chess_tour_games x
      join public.chess_tour_players y on y.tour = x.tour and y.player = case when x.p1 = me.id then x.p2 else x.p1 end and y.ready_at > now() - interval '12 seconds'
      where x.tour = t.id and not x.done and x.room is null and me.id in (x.p1, x.p2)
        and not exists (select 1 from public.chess_tour_games z where z.tour = t.id and not z.done and z.room is not null and (z.p1 in (x.p1, x.p2) or z.p2 in (x.p1, x.p2)))
      order by x.round, x.slot limit 1;
    if found then
      select * into w from public.chess_players where id = case when g.flip then g.p2 else g.p1 end;
      select * into b from public.chess_players where id = case when g.flip then g.p1 else g.p2 end;
      r := public.chess_create(w.name, t.base_sec, t.inc_sec, 'w', null, w.token);
      perform public.chess_join(r->>'code', b.name, b.token);
      update public.chess_tour_games set room = r->>'code', ok1 = true, ok2 = true where id = g.id;
      update public.chess_tour_players set ready_at = null where tour = t.id and player in (g.p1, g.p2);
    end if;
  end if;
  return public.chess_tour_view(t.id, me.id);
end $$;

create or replace function public.chess_tour_act(p_player uuid, p_code text, p_action text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); t public.chess_tours; n integer; m integer; ids uuid[]; o integer[] := array[1]; i integer; j integer; k integer;
begin
  select * into t from public.chess_tours where code = upper(btrim(p_code)) for update;
  if not found then raise exception 'Turnamen tidak ditemukan. Cek lagi tautannya.'; end if;
  if t.status <> 'open' then raise exception 'Pendaftaran turnamen ini sudah ditutup.'; end if;
  if p_action in ('start','cancel') and t.host is distinct from me.id then raise exception 'Hanya pembuat turnamen yang bisa melakukannya.'; end if;
  select count(*) into n from public.chess_tour_players where tour = t.id;

  if p_action = 'join' then
    if n >= (case t.kind when 'cup' then 16 else 8 end) and not exists (select 1 from public.chess_tour_players where tour = t.id and player = me.id) then raise exception 'Turnamen ini sudah penuh.'; end if;
    insert into public.chess_tour_players(tour, player) values (t.id, me.id) on conflict do nothing;
  elsif p_action = 'leave' then
    delete from public.chess_tour_players where tour = t.id and player = me.id;
  elsif p_action = 'cancel' then
    update public.chess_tours set status = 'cancelled', ended_at = now() where id = t.id;
  elsif p_action = 'start' then
    if n < 4 then raise exception 'Butuh minimal 4 pemain untuk memulai turnamen.'; end if;
    update public.chess_tour_players x set seed = y.n from (select z.player, row_number() over (order by p.elo desc, z.joined_at) n
      from public.chess_tour_players z join public.chess_players p on p.id = z.player where z.tour = t.id) y where x.tour = t.id and x.player = y.player;
    select array_agg(player order by seed) into ids from public.chess_tour_players where tour = t.id;
    if t.kind = 'cup' then
      -- Bagan unggulan: 1 bertemu yang terbawah, dan 1 & 2 baru bisa bertemu di final. Kursi kosong = lolos otomatis.
      while cardinality(o) < n loop
        select array_agg(v order by q, z) into o from (select q, 0 z, x v from unnest(o) with ordinality a(x, q) union all select q, 1, 2 * cardinality(o) + 1 - x from unnest(o) with ordinality a(x, q)) s;
      end loop;
      insert into public.chess_tour_games(tour, round, slot, p1, p2, flip, due)
        select t.id, 1, q, ids[o[2 * q + 1]], ids[o[2 * q + 2]], random() < 0.5, now() + make_interval(secs => t.limit_sec) from generate_series(0, cardinality(o) / 2 - 1) q;
    else
      -- Metode lingkaran: tiap putaran semua pemain bertemu lawan yang berbeda. Jumlah ganjil = satu pemain libur.
      m := n + n % 2;
      for i in 0..m - 2 loop
        for j in 0..m / 2 - 1 loop
          k := case when j = 0 then m else (i + j) % (m - 1) + 1 end;   -- m = kursi tetap
          insert into public.chess_tour_games(tour, round, slot, p1, p2, flip, due)
            select t.id, i + 1, j, ids[k], ids[(i - j + m - 1) % (m - 1) + 1], case when j = 0 then i % 2 = 1 else j % 2 = 1 end, now() + make_interval(secs => t.limit_sec * (m - 1))
            where k <= n and (i - j + m - 1) % (m - 1) + 1 <= n;
        end loop;
      end loop;
    end if;
    update public.chess_tours set status = 'playing', round = 1, started_at = now() where id = t.id;
    perform public.chess_tour_tick(t.id);   -- langsung loloskan yang mendapat kursi kosong
  end if;
  return public.chess_tour_view(t.id, me.id);
end $$;

-- ── Kotak masuk (dari migration 26) kini juga membawa kabar turnamen ────────
create or replace function public.chess_inbox(p_player uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); t uuid;
begin
  -- Turnamen maju walau tidak ada yang membuka halamannya. Yang sedang dikunci pemain lain dilewati.
  for t in select x.id from public.chess_tours x where x.status = 'playing' and exists (select 1 from public.chess_tour_players y where y.tour = x.id and y.player = me.id) for update skip locked loop
    perform public.chess_tour_tick(t);
  end loop;
  update public.chess_players set seen_at = now() where id = me.id and (seen_at is null or seen_at < now() - interval '30 seconds');
  return jsonb_build_object(
    'in', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', p.name, 'elo', p.elo, 'online', public.chess_online(p.seen_at),
              'base', c.base_sec, 'inc', c.inc_sec, 'side', case c.side when 'w' then 'b' when 'b' then 'w' else 'r' end) order by c.created_at desc), '[]'::jsonb)
           from public.chess_challenges c join public.chess_players p on p.id = c.from_id
           where c.to_id = me.id and c.status = 'pending' and c.created_at > now() - interval '24 hours'),
    'out', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', p.name, 'elo', p.elo, 'online', public.chess_online(p.seen_at),
              'base', c.base_sec, 'inc', c.inc_sec, 'side', c.side, 'status', c.status) order by c.created_at desc), '[]'::jsonb)
           from public.chess_challenges c join public.chess_players p on p.id = c.to_id
           where c.from_id = me.id and ((c.status = 'pending' and c.created_at > now() - interval '24 hours')
             or (c.status = 'declined' and c.answered_at > now() - interval '24 hours'))),
    -- Kursi sendiri ikut dikirim supaya partai bisa dilanjutkan dari perangkat lain yang masuk ke akun ini.
    'play', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', p.name, 'elo', p.elo, 'online', public.chess_online(p.seen_at),
              'base', r.base_sec, 'inc', r.inc_sec, 'mine', c.from_id = me.id, 'code', r.code,
              'side', case when r.w_player = me.id then 'w' else 'b' end, 'token', case when r.w_player = me.id then r.w_token else r.b_token end) order by r.updated_at desc), '[]'::jsonb)
           from public.chess_challenges c join public.chess_rooms r on r.code = c.room
           join public.chess_players p on p.id = case when c.from_id = me.id then c.to_id else c.from_id end
           where me.id in (c.from_id, c.to_id) and c.status = 'accepted' and r.status = 'playing' and me.id in (r.w_player, r.b_player)),
    'tour', public.chess_tour_news(me.id));
end $$;

revoke execute on function public.chess_tour_result() from public, anon, authenticated;
revoke execute on function public.chess_tour_table(uuid) from public, anon, authenticated;
revoke execute on function public.chess_tour_tick(uuid) from public, anon, authenticated;
revoke execute on function public.chess_tour_view(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.chess_tour_news(uuid) from public, anon, authenticated;
revoke execute on function public.chess_tours(uuid) from public;
revoke execute on function public.chess_tour_new(uuid, text, text, integer, integer, integer) from public;
revoke execute on function public.chess_tour(uuid, text, boolean) from public;
revoke execute on function public.chess_tour_act(uuid, text, text) from public;
grant execute on function public.chess_tours(uuid) to anon, authenticated;
grant execute on function public.chess_tour_new(uuid, text, text, integer, integer, integer) to anon, authenticated;
grant execute on function public.chess_tour(uuid, text, boolean) to anon, authenticated;
grant execute on function public.chess_tour_act(uuid, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
