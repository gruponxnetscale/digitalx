-- =====================================================================
-- Digital X - controle de acesso do gerador de artes
-- Rode UMA VEZ no Supabase: painel -> SQL Editor -> New query -> Run
-- =====================================================================

-- 1) Quem pode entrar
create table if not exists public.acessos (
  email       text primary key,
  admin       boolean not null default false,
  criado_em   timestamptz not null default now(),
  criado_por  text
);

alter table public.acessos enable row level security;

-- 2) Saber se quem esta logado e admin, sem a politica consultar a propria
--    tabela (isso causaria recursao). SECURITY DEFINER passa por cima da RLS.
create or replace function public.eh_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select a.admin from public.acessos a
      where lower(a.email) = lower(auth.jwt() ->> 'email')),
    false);
$$;

-- 3) Politicas: todo mundo logado le a lista; so admin mexe nela
drop policy if exists "logado le"      on public.acessos;
drop policy if exists "admin insere"   on public.acessos;
drop policy if exists "admin atualiza" on public.acessos;
drop policy if exists "admin apaga"    on public.acessos;

create policy "logado le"      on public.acessos for select to authenticated using (true);
create policy "admin insere"   on public.acessos for insert to authenticated with check (public.eh_admin());
create policy "admin atualiza" on public.acessos for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
create policy "admin apaga"    on public.acessos for delete to authenticated using (public.eh_admin());

-- 4) Trava o cadastro: so cria conta quem ja estiver na tabela acessos.
--    Sem isso, qualquer pessoa na internet criaria login no projeto.
create or replace function public.checa_acesso()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.acessos a where lower(a.email) = lower(new.email)
  ) then
    raise exception 'E-mail sem autorizacao de acesso';
  end if;
  return new;
end;
$$;

drop trigger if exists checa_acesso_trg on auth.users;
create trigger checa_acesso_trg
  before insert on auth.users
  for each row execute function public.checa_acesso();

-- 5) O PRIMEIRO ADMIN. Troque pelo seu e-mail antes de rodar.
insert into public.acessos (email, admin, criado_por)
values ('SEU-EMAIL@AQUI.COM', true, 'instalacao')
on conflict (email) do update set admin = true;

-- Depois disso: abra /app/, clique em "Primeiro acesso" e crie a senha
-- desse mesmo e-mail. Dentro do sistema, a aba Acessos libera os outros.
