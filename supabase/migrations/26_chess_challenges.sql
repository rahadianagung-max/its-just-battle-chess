-- ============================================================================
-- 26 · Tantangan antar pemain terdaftar
--
-- Pemain memilih lawan dari daftar akun, mengirim tantangan (berlaku 24 jam),
-- dan lawannya menerima atau menolak kapan pun ia membuka game. Room baru dibuat
-- saat tantangan diterima, lewat chess_create + chess_join yang sudah ada, jadi
-- aturan partai, jam, dan ELO tidak berubah.
--
-- Pemain dikenali lewat namanya (unik). Email, id, token, dan kode masuk tidak
-- pernah dikirim ke pemain lain. Hanya menambah: tidak mengubah fungsi lama.
-- ============================================================================
alter table public.chess_players add column if not exists seen_at timestamptz;   -- terakhir membuka game

create table if not exists public.chess_challenges (
  id          uuid primary key default gen_random_uuid(),
  from_id     uuid not null references public.chess_players(id) on delete cascade,
  to_id       uuid not null references public.chess_players(id) on delete cascade,
  base_sec    integer not null check (base_sec between 0 and 7200),
  inc_sec     integer not null check (inc_sec between 0 and 60),
  side        text not null check (side in ('w','b','r')),     -- warna penantang; r = acak
  status      text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  room        text,                                             -- kode room setelah diterima
  created_at  timestamptz not null default now(),
  answered_at timestamptz,
  check (from_id <> to_id)
);
create unique index if not exists chess_challenges_pair on public.chess_challenges(from_id, to_id) where status = 'pending';
create index if not exists chess_challenges_to   on public.chess_challenges(to_id, created_at desc);
create index if not exists chess_challenges_from on public.chess_challenges(from_id, created_at desc);
alter table public.chess_challenges enable row level security;
revoke all on public.chess_challenges from anon, authenticated;
comment on table public.chess_challenges is 'It''s Just Battle Chess: tantangan antar pemain. Tanpa policy baca; akses hanya lewat fungsi chess_*.';

-- ── Pembantu (tidak bisa dipanggil klien) ───────────────────────────────────
create or replace function public.chess_auth(p_player uuid) returns public.chess_players
language plpgsql stable security definer set search_path = public as $$
declare pl public.chess_players;
begin
  select * into pl from public.chess_players where token = p_player;
  if not found then raise exception 'Daftar atau masuk dulu untuk bermain online.'; end if;
  return pl;
end $$;

create or replace function public.chess_online(p_seen timestamptz) returns boolean
language sql stable set search_path = public as $$ select coalesce(p_seen > now() - interval '90 seconds', false) $$;

-- ── Kotak tantangan: masuk, keluar, dan partai yang sedang berjalan ─────────
-- Dipanggil berkala selama game terbuka, sekaligus menandai pemain sedang online.
create or replace function public.chess_inbox(p_player uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player);
begin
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
           where me.id in (c.from_id, c.to_id) and c.status = 'accepted' and r.status = 'playing' and me.id in (r.w_player, r.b_player)));
end $$;

-- Daftar pemain untuk ditantang: yang online dulu, lalu yang terakhir aktif.
create or replace function public.chess_find(p_player uuid, p_q text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); q text := lower(btrim(left(coalesce(p_q, ''), 20)));
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'elo', elo, 'w', wins, 'd', draws, 'l', losses, 'online', public.chess_online(seen_at)) order by n), '[]'::jsonb)
    from (select *, row_number() over (order by public.chess_online(seen_at) desc, seen_at desc nulls last, lower(name)) n
          from public.chess_players where id <> me.id and (q = '' or position(q in lower(name)) > 0)) x where n <= 50);
end $$;

create or replace function public.chess_challenge(p_player uuid, p_to text, p_base integer, p_inc integer, p_side text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); foe public.chess_players;
begin
  perform 1 from public.chess_players where id = me.id for update;   -- satu per satu per penantang, supaya batas di bawah tidak terlewati
  select * into foe from public.chess_players where lower(name) = lower(btrim(p_to));
  if not found then raise exception 'Pemain itu tidak ditemukan.'; end if;
  if foe.id = me.id then raise exception 'Kamu tidak bisa menantang diri sendiri.'; end if;
  if p_base is null or p_inc is null or p_base not between 0 and 7200 or p_inc not between 0 and 60 then raise exception 'Pengaturan partai tidak dikenal.'; end if;
  delete from public.chess_challenges where created_at < now() - interval '7 days';
  update public.chess_challenges set status = 'cancelled', answered_at = now() where from_id = me.id and status = 'pending' and created_at <= now() - interval '24 hours';
  if exists (select 1 from public.chess_challenges where from_id = me.id and to_id = foe.id and status = 'pending') then raise exception 'Tantanganmu ke pemain ini masih menunggu jawaban.'; end if;
  if exists (select 1 from public.chess_challenges where from_id = foe.id and to_id = me.id and status = 'pending' and created_at > now() - interval '24 hours') then raise exception 'Pemain ini sudah menantangmu lebih dulu. Kembali, lalu terima tantangannya.'; end if;
  if exists (select 1 from public.chess_challenges where from_id = me.id and to_id = foe.id and status = 'declined' and answered_at > now() - interval '10 minutes') then raise exception 'Pemain ini baru saja menolak. Coba lagi 10 menit lagi.'; end if;
  if (select count(*) from public.chess_challenges where from_id = me.id and status = 'pending') >= 5 then raise exception 'Kamu punya 5 tantangan yang belum dijawab. Batalkan salah satu dulu.'; end if;
  if (select count(*) from public.chess_challenges where from_id = me.id and created_at > now() - interval '1 hour') >= 20 then raise exception 'Terlalu banyak tantangan. Coba lagi satu jam lagi.'; end if;
  insert into public.chess_challenges(from_id, to_id, base_sec, inc_sec, side)
  values (me.id, foe.id, p_base, p_inc, case when p_side in ('w','b') then p_side else 'r' end);
  return public.chess_inbox(p_player);
end $$;

-- accept → keadaan room + token kursi; decline / cancel → kotak tantangan terbaru
create or replace function public.chess_answer(p_player uuid, p_id uuid, p_action text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me public.chess_players := public.chess_auth(p_player); c public.chess_challenges; foe public.chess_players; r jsonb; v jsonb;
begin
  select * into c from public.chess_challenges where id = p_id for update;
  if not found or me.id not in (c.from_id, c.to_id) or c.status <> 'pending' or c.created_at <= now() - interval '24 hours' then
    raise exception 'Tantangan ini sudah tidak berlaku.';
  end if;
  if p_action = 'cancel' and me.id = c.from_id then
    update public.chess_challenges set status = 'cancelled', answered_at = now() where id = c.id;
  elsif p_action = 'decline' and me.id = c.to_id then
    update public.chess_challenges set status = 'declined', answered_at = now() where id = c.id;
  elsif p_action = 'accept' and me.id = c.to_id then
    select * into foe from public.chess_players where id = c.from_id;
    r := public.chess_create(foe.name, c.base_sec, c.inc_sec, c.side, null, foe.token);
    v := public.chess_join(r->>'code', me.name, me.token);
    -- Penantang belum tentu ada di halaman: pakai kapan ia terakhir terlihat
    update public.chess_rooms set w_seen = case when w_player = foe.id then coalesce(foe.seen_at, c.created_at) else w_seen end,
      b_seen = case when b_player = foe.id then coalesce(foe.seen_at, c.created_at) else b_seen end where code = r->>'code';
    update public.chess_challenges set status = 'accepted', answered_at = now(), room = r->>'code' where id = c.id;
    return v;
  else raise exception 'Tantangan ini sudah tidak berlaku.';
  end if;
  return public.chess_inbox(p_player);
end $$;

revoke execute on function public.chess_auth(uuid) from public, anon, authenticated;
revoke execute on function public.chess_online(timestamptz) from public, anon, authenticated;
revoke execute on function public.chess_inbox(uuid) from public;
revoke execute on function public.chess_find(uuid, text) from public;
revoke execute on function public.chess_challenge(uuid, text, integer, integer, text) from public;
revoke execute on function public.chess_answer(uuid, uuid, text) from public;
grant execute on function public.chess_inbox(uuid) to anon, authenticated;
grant execute on function public.chess_find(uuid, text) to anon, authenticated;
grant execute on function public.chess_challenge(uuid, text, integer, integer, text) to anon, authenticated;
grant execute on function public.chess_answer(uuid, uuid, text) to anon, authenticated;
notify pgrst, 'reload schema';
