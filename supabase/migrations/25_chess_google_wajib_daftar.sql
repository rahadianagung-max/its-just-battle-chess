-- ============================================================================
-- 25 · It's Just Battle Chess — wajib daftar + masuk dengan Google
--
-- Butuh 24_chess_players_leaderboard.sql. Tidak menyentuh tabel Trekkr; hanya
-- membaca email terverifikasi milik pengguna yang sedang masuk dari auth.users.
--
-- Room online kini hanya bisa dibuat dan dimasuki pemain terdaftar.
-- ============================================================================

alter table public.chess_players
  add column if not exists user_id uuid unique references auth.users(id) on delete set null;   -- terisi kalau masuk lewat Google

create or replace function public.chess_me(p_player uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', p.name, 'email', p.email, 'code', p.code, 'google', p.user_id is not null,
    'elo', p.elo, 'wins', p.wins, 'draws', p.draws, 'losses', p.losses,
    'ai_elo', p.ai_elo, 'ai_wins', p.ai_wins, 'ai_draws', p.ai_draws, 'ai_losses', p.ai_losses)
  from public.chess_players p where p.token = p_player
$$;

-- Kode masuk acak, 8 huruf/angka. Byte 6 dan 8 uuid v4 tidak sepenuhnya acak, jadi dilewati.
create or replace function public.chess_code() returns text
language sql volatile set search_path = public as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(r.b, i) % 32 + 1, 1), '')
  from (select uuid_send(gen_random_uuid()) b) r, unnest(array[0,1,2,3,4,5,9,10]) i
$$;

-- Satu pintu untuk membuat pemain baru, dipakai pendaftaran email maupun Google.
create or replace function public.chess_new_player(p_name text, p_email text, p_user uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  nm text := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')), 20)); tok uuid;
begin
  if length(nm) < 2 then raise exception 'Nama minimal 2 huruf.'; end if;
  if (select count(*) from public.chess_players where created_at > now() - interval '10 minutes') >= 200 then
    raise exception 'Pendaftaran sedang ramai. Coba lagi beberapa menit lagi.';
  end if;
  if exists (select 1 from public.chess_players where email = p_email) then raise exception 'Email ini sudah terdaftar. Masuk dengan Google, atau pilih Masuk dan pakai kode masukmu.'; end if;
  if exists (select 1 from public.chess_players where lower(name) = lower(nm)) then raise exception 'Nama itu sudah dipakai. Coba nama lain.'; end if;
  insert into public.chess_players(name, email, code, user_id) values (nm, p_email, public.chess_code(), p_user) returning token into tok;
  return tok;
exception when unique_violation then raise exception 'Nama atau email itu baru saja terdaftar. Coba lagi.';
end $$;

create or replace function public.chess_register(p_name text, p_email text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text := lower(btrim(coalesce(p_email, ''))); tok uuid;
begin
  if em !~ '^[^\s@<>]+@[^\s@<>]+\.[^\s@<>.]{2,}$' or length(em) > 254 then raise exception 'Alamat email belum benar. Cek lagi.'; end if;
  tok := public.chess_new_player(p_name, em, null);
  return public.chess_me(tok) || jsonb_build_object('token', tok);
end $$;

-- Dipanggil dengan sesi Google. Tanpa p_name: masuk, atau {"new": saran nama} kalau belum punya akun.
create or replace function public.chess_google(p_name text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); em text; meta jsonb; tok uuid;
begin
  select lower(email), raw_user_meta_data into em, meta from auth.users where id = uid and email_confirmed_at is not null;
  if coalesce(em, '') = '' then raise exception 'Akun Google ini tidak bisa dipakai. Coba akun lain.'; end if;
  select token into tok from public.chess_players where user_id = uid;
  if not found then
    -- Email yang sama pernah didaftarkan tanpa verifikasi: pemilik email yang sah mengambil alih.
    -- Token dan kode lama diganti, jadi orang lain yang sempat memakai email ini ikut keluar.
    update public.chess_players set user_id = uid, token = gen_random_uuid(), code = public.chess_code()
      where email = em and user_id is null returning token into tok;
  end if;
  if tok is null and p_name is null then
    return jsonb_build_object('new', left(split_part(btrim(coalesce(meta->>'full_name', meta->>'name', '')), ' ', 1), 20));
  end if;
  if tok is null then tok := public.chess_new_player(p_name, em, uid); end if;
  return public.chess_me(tok) || jsonb_build_object('token', tok);
end $$;

-- ── Room: pemain wajib terdaftar ────────────────────────────────────────────
-- Isi sama dengan migration 24, kecuali akun yang tidak dikenal kini ditolak.
create or replace function public.chess_create(p_name text, p_base integer, p_inc integer, p_side text, p_invited text default null, p_player uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  r public.chess_rooms; tok uuid := gen_random_uuid(); side text; c text; rnd bytea; pl public.chess_players;
begin
  select * into pl from public.chess_players where token = p_player;
  if not found then raise exception 'Daftar atau masuk dulu untuk bermain online.'; end if;
  delete from public.chess_rooms where updated_at < now() - interval '3 days';
  -- Rem darurat terhadap banjir room; jauh di atas pemakaian wajar
  if (select count(*) from public.chess_rooms where created_at > now() - interval '10 minutes') >= 300 then
    raise exception 'Server sedang ramai. Coba lagi beberapa menit lagi.';
  end if;
  side := case when p_side in ('w','b') then p_side when random() < 0.5 then 'w' else 'b' end;
  loop
    rnd := uuid_send(gen_random_uuid());
    select string_agg(substr(abc, get_byte(rnd, i) % 32 + 1, 1), '') into c from generate_series(0, 5) i;
    exit when not exists (select 1 from public.chess_rooms where code = c);
  end loop;
  insert into public.chess_rooms(code, w_token, b_token, w_name, b_name, base_sec, inc_sec, w_ms, b_ms, w_seen, b_seen, invited_id, w_player, b_player)
  values (c, case when side = 'w' then tok end, case when side = 'b' then tok end,
          case when side = 'w' then public.chess_name(pl.name) end, case when side = 'b' then public.chess_name(pl.name) end,
          p_base, p_inc, p_base * 1000, p_base * 1000,
          case when side = 'w' then now() end, case when side = 'b' then now() end,
          nullif(left(upper(btrim(p_invited)), 16), ''),
          case when side = 'w' then pl.id end, case when side = 'b' then pl.id end)
  returning * into r;
  return public.chess_view(r, tok) || jsonb_build_object('token', tok);
end $$;

create or replace function public.chess_join(p_code text, p_name text, p_player uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.chess_rooms; tok uuid := gen_random_uuid(); pl public.chess_players;
begin
  select * into pl from public.chess_players where token = p_player;
  if not found then raise exception 'Daftar atau masuk dulu untuk bermain online.'; end if;
  select * into r from public.chess_rooms where code = upper(btrim(p_code)) for update;
  if not found then raise exception 'Room tidak ditemukan. Cek lagi kodenya.'; end if;
  if r.status <> 'waiting' then raise exception 'Room ini sudah penuh.'; end if;
  if r.w_token is null then
    update public.chess_rooms set w_token = tok, w_player = pl.id, w_name = public.chess_name(pl.name), w_seen = now(), status = 'playing', turn_at = now(), updated_at = now() where code = r.code returning * into r;
  else
    update public.chess_rooms set b_token = tok, b_player = pl.id, b_name = public.chess_name(pl.name), b_seen = now(), status = 'playing', turn_at = now(), updated_at = now() where code = r.code returning * into r;
  end if;
  return public.chess_view(r, tok) || jsonb_build_object('token', tok);
end $$;

revoke execute on function public.chess_code() from public, anon, authenticated;
revoke execute on function public.chess_new_player(text, text, uuid) from public, anon, authenticated;
revoke execute on function public.chess_google(text) from public, anon;
grant execute on function public.chess_google(text) to authenticated;
notify pgrst, 'reload schema';
