-- ============================================================================
-- 29 · Peringkat total
--
-- chess_top menerima p_kind 'all': SEMUA pemain terdaftar, ELO total = 1200 +
-- seluruh naik-turun ELO online dan lawan AI. Yang belum pernah bertanding
-- tampil di bawah dengan rank null, supaya tidak mengungguli yang sudah main.
-- 'online' dan 'ai' tidak berubah: hanya yang sudah bertanding di mode itu.
-- Tetap tidak memuat email atau id.
-- ============================================================================
create or replace function public.chess_top(p_kind text, p_player uuid default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with x as (
    select name, token, created_at,
           case p_kind when 'ai' then ai_elo    when 'all' then elo + ai_elo - 1200  else elo    end e,
           case p_kind when 'ai' then ai_wins   when 'all' then wins + ai_wins       else wins   end w,
           case p_kind when 'ai' then ai_draws  when 'all' then draws + ai_draws     else draws  end d,
           case p_kind when 'ai' then ai_losses when 'all' then losses + ai_losses   else losses end l
    from public.chess_players),
  y as (select *, w + d + l > 0 as main from x),
  r as (select *, case when main then rank() over (order by main desc, e desc) end rk, row_number() over (order by main desc, e desc, w desc, created_at) n
        from y where main or p_kind = 'all')
  select jsonb_build_object('total', (select count(*) from r), 'rows', coalesce((select jsonb_agg(
      jsonb_build_object('rank', rk, 'name', name, 'elo', e, 'w', w, 'd', d, 'l', l, 'me', coalesce(token = p_player, false)) order by n)
    from r where n <= case p_kind when 'all' then 500 else 50 end or token = p_player), '[]'::jsonb))
$$;
revoke execute on function public.chess_top(text, uuid) from public;
grant execute on function public.chess_top(text, uuid) to anon, authenticated;
notify pgrst, 'reload schema';
