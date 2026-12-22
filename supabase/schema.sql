-- Performance Social: esquema do banco (Supabase / Postgres)
-- Rode este arquivo inteiro em Supabase → SQL Editor → New query → Run.

-- Perfil da gestora -------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "gestora lê e edita o próprio perfil" on public.profiles;
create policy "gestora lê e edita o próprio perfil" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Cria o perfil automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Clientes ----------------------------------------------------------------
-- Cada cliente guarda Marco Zero, meses, posts e análises num único jsonb.
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  share_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_owner_idx on public.clients (owner_id);

alter table public.clients enable row level security;

drop policy if exists "gestora vê só os próprios clientes" on public.clients;
create policy "gestora vê só os próprios clientes" on public.clients
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists clients_touch on public.clients;
create trigger clients_touch before update on public.clients
  for each row execute function public.touch_updated_at();

-- Link público do relatório ------------------------------------------------
-- Quem tem o link vê só aquele cliente, em modo leitura, e só os campos do
-- relatório. Dados comerciais, demandas, histórico e produção ficam de fora.
create or replace function public.get_shared_report(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'client', jsonb_build_object(
      'id', c.id,
      'name', c.data -> 'name', 'niche', c.data -> 'niche', 'handle', c.data -> 'handle',
      'photo', c.data -> 'photo', 'tone', c.data -> 'tone',
      'marcoZero', c.data -> 'marcoZero', 'months', c.data -> 'months', 'posts', c.data -> 'posts'
    ),
    'gestora', coalesce(p.name, '')
  )
  from public.clients c
  left join public.profiles p on p.id = c.owner_id
  where length(p_token) >= 20 and c.share_token = p_token
  limit 1
$$;

revoke all on function public.get_shared_report(text) from public;
grant execute on function public.get_shared_report(text) to anon, authenticated;

-- ==========================================================================
-- In Auro: prospecção e quadro de aprovação de conteúdos
-- (pode rodar este arquivo inteiro de novo: tudo usa "if not exists"/"or replace")
-- ==========================================================================

-- Cada perfil prospectado ('prospect') e cada card do quadro ('card') é uma linha.
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('prospect', 'card')),
  client_id uuid references public.clients on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_owner_kind_idx on public.items (owner_id, kind);
create index if not exists items_client_idx on public.items (client_id);

alter table public.items enable row level security;

drop policy if exists "gestora vê só os próprios itens" on public.items;
create policy "gestora vê só os próprios itens" on public.items
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- O link do cliente (/r/<código>) também mostra os conteúdos para aprovar.
-- Ele só enxerga os cards daquele cliente, fora da coluna "Ideias".
create or replace function public.get_shared_cards(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(i.data || jsonb_build_object('id', i.id) order by i.data ->> 'date'), '[]'::jsonb)
  from public.items i
  join public.clients c on c.id = i.client_id
  where length(p_token) >= 20 and c.share_token = p_token
    and i.kind = 'card' and coalesce(i.data ->> 'col', '') <> 'ideias'
$$;

-- O cliente só pode aprovar, pedir ajuste ou comentar. Nada além disso é alterado.
create or replace function public.shared_card_action(p_token text, p_id uuid, p_action text, p_text text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_data jsonb;
  v_now bigint := (extract(epoch from now()) * 1000)::bigint;
  v_text text := left(coalesce(p_text, ''), 2000);
begin
  select i.data into v_data
  from public.items i join public.clients c on c.id = i.client_id
  where length(p_token) >= 20 and c.share_token = p_token and i.id = p_id and i.kind = 'card'
  for update of i;
  if v_data is null then return null; end if;

  if p_action = 'aprovar' then
    v_data := jsonb_set(v_data, '{col}', '"aprovado"');
    v_data := jsonb_set(v_data, '{history}', coalesce(v_data -> 'history', '[]') || jsonb_build_object('a', 'Aprovou', 'role', 'Cliente', 'at', v_now));
  elsif p_action = 'ajuste' and v_text <> '' then
    v_data := jsonb_set(v_data, '{col}', '"ajustes"');
    v_data := jsonb_set(v_data, '{comments}', coalesce(v_data -> 'comments', '[]') || jsonb_build_object('about', 'Pedido de ajuste', 'text', v_text, 'role', 'Cliente', 'at', v_now));
    v_data := jsonb_set(v_data, '{history}', coalesce(v_data -> 'history', '[]') || jsonb_build_object('a', 'Pediu ajuste', 'note', v_text, 'role', 'Cliente', 'at', v_now));
  elsif p_action = 'comentar' and v_text <> '' then
    v_data := jsonb_set(v_data, '{comments}', coalesce(v_data -> 'comments', '[]') || jsonb_build_object('about', 'Geral', 'text', v_text, 'role', 'Cliente', 'at', v_now));
    v_data := jsonb_set(v_data, '{history}', coalesce(v_data -> 'history', '[]') || jsonb_build_object('a', 'Comentou', 'note', left(v_text, 80), 'role', 'Cliente', 'at', v_now));
  else
    return null;
  end if;

  update public.items set data = v_data where id = p_id;
  return v_data || jsonb_build_object('id', p_id);
end $$;

revoke all on function public.get_shared_cards(text) from public;
revoke all on function public.shared_card_action(text, uuid, text, text) from public;
grant execute on function public.get_shared_cards(text) to anon, authenticated;
grant execute on function public.shared_card_action(text, uuid, text, text) to anon, authenticated;

-- Cota diária do gerador -------------------------------------------------
-- Cada geração usa a Claude API e custa dinheiro. A rota /api/gerar chama
-- use_generation antes de gerar; acima do limite do dia, o pedido é recusado.
-- Ninguém lê ou grava a tabela direto: só a função abaixo, sempre para o próprio usuário.
create table if not exists public.gen_usage (
  owner_id uuid not null references auth.users on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (owner_id, day)
);

alter table public.gen_usage enable row level security;

-- Conta uma geração para o usuário logado. Devolve quantas ainda restam hoje,
-- ou -1 se o limite já foi atingido (nesse caso não conta nada).
create or replace function public.use_generation(p_limit int)
returns int language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  n int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if coalesce(p_limit, 0) <= 0 then return -1; end if;
  insert into public.gen_usage as g (owner_id, day, count) values (uid, today, 1)
  on conflict (owner_id, day) do update set count = g.count + 1
    where g.count < p_limit
  returning g.count into n;
  if n is null then return -1; end if;
  return p_limit - n;
end $$;

revoke all on function public.use_generation(int) from public, anon;
grant execute on function public.use_generation(int) to authenticated;
