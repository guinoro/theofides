-- Conta opcional do Theofides. Já aplicado no projeto "theofides" (São Paulo) em 30/12/2026.
-- Cada pessoa tem uma linha e só enxerga a própria (RLS).
create table public.contas (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  rev integer not null default 1 check (rev > 0),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000),
  consent_version text not null check (length(consent_version) <= 20),
  consent_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.contas enable row level security;
revoke all on public.contas from anon, authenticated;
grant select on public.contas to authenticated;
grant insert (data, consent_version) on public.contas to authenticated;
grant update (rev, data) on public.contas to authenticated;
create policy "ver a propria" on public.contas for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar a propria" on public.contas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "mudar a propria" on public.contas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.contas_data() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger contas_data before update on public.contas for each row execute function public.contas_data();

-- Apaga a conta de quem chamou. A linha em contas some junto (on delete cascade).
create function public.apagar_conta() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.apagar_conta() from public, anon;
grant execute on function public.apagar_conta() to authenticated;
revoke all on function public.contas_data() from public, anon, authenticated;
