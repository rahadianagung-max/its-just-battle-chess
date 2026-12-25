-- ============================================================================
-- 28 · Chat di room online
--
-- Hanya dua pemain terdaftar yang duduk di room itu yang bisa membaca dan
-- mengirim; penonton tidak. Kursi dibuktikan dengan token kursi, sama seperti
-- melangkah. Pesan ikut terhapus bersama room-nya (3 hari setelah tidak dipakai).
--
-- chess_view menambah satu angka, 'chat' = nomor pesan terakhir, supaya klien
-- tahu ada pesan baru tanpa polling tambahan. null = chat tidak tersedia.
-- ============================================================================
create table if not exists public.chess_chats (
  id         bigint generated always as identity primary key,
  room       text not null references public.chess_rooms(code) on delete cascade,
  player     uuid not null references public.chess_players(id) on delete cascade,
  key        uuid not null,             -- dari klien: kiriman ulang karena jaringan putus tidak jadi dobel
  body       text not null check (length(body) between 1 and 200),
  created_at timestamptz not null default clock_timestamp(),
  unique (room, player, key)
);
create index if not exists chess_chats_room on public.chess_chats(room, id);
create index if not exists chess_chats_player on public.chess_chats(player);
alter table public.chess_chats enable row level security;
revoke all on public.chess_chats from anon, authenticated;
comment on table public.chess_chats is 'It''s Just Battle Chess: chat room, hanya untuk dua pemainnya. Tanpa policy baca; akses hanya lewat fungsi chess_*.';

-- ── Pembantu (tidak bisa dipanggil klien) ───────────────────────────────────
-- Pemain di kursi ini, kalau chat tersedia: dua akun berbeda sudah duduk.
create or replace function public.chess_chatter(r public.chess_rooms, p_token uuid) returns uuid
language sql immutable set search_path = public as $$
  select case when r.w_player <> r.b_player then case public.chess_seat(r, p_token) when 'w' then r.w_player when 'b' then r.b_player end end
$$;

create or replace function public.chess_chat_list(p_room text, p_me uuid, p_after bigint) returns jsonb
language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'me', player = p_me, 'text', body, 'at', created_at) order by id), '[]'::jsonb)
  from public.chess_chats where room = p_room and id > coalesce(p_after, 0)
$$;

-- ── Fungsi publik ───────────────────────────────────────────────────────────
create or replace function public.chess_chat(p_code text, p_token uuid, p_after bigint default 0) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r public.chess_rooms; me uuid;
begin
  select * into r from public.chess_rooms where code = upper(btrim(p_code));
  if not found then raise exception 'Room tidak ditemukan. Cek lagi kodenya.'; end if;
  me := public.chess_chatter(r, p_token);
  if me is null then raise exception 'Chat hanya untuk dua pemain yang sedang bertanding.'; end if;
  return public.chess_chat_list(r.code, me, p_after);
end $$;

-- Kirim pesan; mengembalikan semua pesan sesudah p_after, termasuk yang baru ini.
create or replace function public.chess_say(p_code text, p_token uuid, p_key uuid, p_text text, p_after bigint default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.chess_rooms; me uuid;
  -- buang karakter kendali dan pembalik arah tulisan, rapatkan spasi
  v text := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', 'g'), '[[:cntrl:][:space:]]+', ' ', 'g')), 200));
begin
  select * into r from public.chess_rooms where code = upper(btrim(p_code)) for update;   -- satu per satu, supaya batas kecepatan tidak bisa diakali
  if not found then raise exception 'Room tidak ditemukan. Cek lagi kodenya.'; end if;
  me := public.chess_chatter(r, p_token);
  if me is null then raise exception 'Chat hanya untuk dua pemain yang sedang bertanding.'; end if;
  if v = '' or p_key is null then raise exception 'Tulis pesan dulu.'; end if;
  if not exists (select 1 from public.chess_chats where room = r.code and player = me and key = p_key) then
    if (select count(*) from public.chess_chats where room = r.code and player = me and created_at > clock_timestamp() - interval '10 seconds') >= 6 then
      raise exception 'Pelan-pelan, tunggu beberapa detik sebelum mengirim lagi.'; end if;
    insert into public.chess_chats(room, player, key, body) values (r.code, me, p_key, v);
    -- simpan 300 pesan terakhir saja
    delete from public.chess_chats where room = r.code and id <= (select id from public.chess_chats where room = r.code order by id desc offset 300 limit 1);
  end if;
  return public.chess_chat_list(r.code, me, p_after);
end $$;

-- ── chess_view (dari migration 24) + 'chat' ─────────────────────────────────
create or replace function public.chess_view(r public.chess_rooms, p_token uuid) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'code', r.code, 'status', r.status, 'game', r.game_no, 'you', public.chess_seat(r, p_token),
    'w', r.w_name, 'b', r.b_name, 'base', r.base_sec, 'inc', r.inc_sec,
    'w_ms', case when public.chess_turn(r) = 'w' then greatest(0, public.chess_left(r)) else r.w_ms end,
    'b_ms', case when public.chess_turn(r) = 'b' then greatest(0, public.chess_left(r)) else r.b_ms end,
    'moves', to_jsonb(r.moves), 'result', r.result, 'reason', r.reason,
    'w_elo', (select elo from public.chess_players where id = r.w_player), 'b_elo', (select elo from public.chess_players where id = r.b_player),
    'rated', coalesce(r.w_player <> r.b_player, false), 'rating', r.rating,
    'draw_offer', r.draw_offer, 'rematch', r.rematch,
    'w_away', extract(epoch from now() - r.w_seen)::integer,
    'b_away', extract(epoch from now() - r.b_seen)::integer,
    'chat', case when public.chess_chatter(r, p_token) is not null then (select coalesce(max(id), 0) from public.chess_chats where room = r.code) end)
$$;

revoke execute on function public.chess_chatter(public.chess_rooms, uuid) from public, anon, authenticated;
revoke execute on function public.chess_chat_list(text, uuid, bigint) from public, anon, authenticated;
revoke execute on function public.chess_chat(text, uuid, bigint) from public;
revoke execute on function public.chess_say(text, uuid, uuid, text, bigint) from public;
grant execute on function public.chess_chat(text, uuid, bigint) to anon, authenticated;
grant execute on function public.chess_say(text, uuid, uuid, text, bigint) to anon, authenticated;
notify pgrst, 'reload schema';
