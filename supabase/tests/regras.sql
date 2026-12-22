-- Testes das regras do banco. Qualquer falha para o script (ASSERT).
\set ON_ERROR_STOP 1
insert into auth.users(id, email) values
  ('11111111-1111-1111-1111-111111111111', 'a@teste'), ('99999999-9999-9999-9999-999999999999', 'b@teste');

create or replace function pg_temp.como(p uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', p::text, false), set_config('role', 'authenticated', false) $$;

-- Gestora A cria cliente, link e card
select pg_temp.como('11111111-1111-1111-1111-111111111111');
insert into public.clients(id, data) values ('22222222-2222-2222-2222-222222222222', '{"name":"C","commercial":{"value":2400}}');
update public.clients set share_token = 'tok_1234567890abcdefghijkl' where id = '22222222-2222-2222-2222-222222222222';
insert into public.items(id, kind, client_id, data) values
  ('33333333-3333-3333-3333-333333333333', 'card', '22222222-2222-2222-2222-222222222222', '{"title":"T","col":"aprovacao","history":[{"a":"Criou"}]}'),
  ('44444444-4444-4444-4444-444444444444', 'card', '22222222-2222-2222-2222-222222222222', '{"title":"P","col":"publicado","history":[]}'),
  ('55555555-5555-5555-5555-555555555555', 'card', '22222222-2222-2222-2222-222222222222', '{"title":"I","col":"ideias","history":[]}');
do $$ begin
  assert (select share_expires_at > now() + interval '89 days' from public.clients), 'link deve valer 90 dias';
  assert (select rev from public.items where id = '33333333-3333-3333-3333-333333333333') = 0, 'rev começa em 0';
end $$;

-- Gestora B não vê nem usa cliente de A
select pg_temp.como('99999999-9999-9999-9999-999999999999');
do $$ begin
  assert (select count(*) from public.clients) = 0, 'B não vê clientes de A';
  begin
    insert into public.items(kind, client_id, data) values ('card', '22222222-2222-2222-2222-222222222222', '{}');
    raise exception 'FALHOU: B não pode criar card no cliente de A' using errcode = 'XX000';
  exception when sqlstate 'XX000' then raise; when others then null; end;
end $$;

-- Cliente pelo link
reset role; set role anon;
do $$ declare r jsonb; begin
  assert jsonb_array_length(public.get_shared_cards('tok_1234567890abcdefghijkl')) = 2, 'cliente não vê ideias';
  assert not (public.get_shared_cards('tok_1234567890abcdefghijkl') -> 0 ? 'history'), 'cliente não vê histórico';
  assert not (public.get_shared_report('tok_1234567890abcdefghijkl') -> 'client' ? 'commercial'), 'cliente não vê dados comerciais';
  assert public.shared_card_action('tok_1234567890abcdefghijkl', '44444444-4444-4444-4444-444444444444', 'aprovar', '') is null, 'não aprova publicado';
  assert public.shared_card_action('tok_1234567890abcdefghijkl', '55555555-5555-5555-5555-555555555555', 'comentar', 'x') is null, 'não comenta ideia';
  r := public.shared_card_action('tok_1234567890abcdefghijkl', '33333333-3333-3333-3333-333333333333', 'aprovar', '');
  assert r ->> 'col' = 'aprovado', 'aprova o que está esperando';
end $$;
reset role;

-- Versão: a aprovação do cliente sobe o rev; gravar com a versão velha não grava
select pg_temp.como('11111111-1111-1111-1111-111111111111');
do $$ declare n int; begin
  assert (select rev from public.items where id = '33333333-3333-3333-3333-333333333333') = 1, 'aprovação do cliente sobe o rev';
  with u as (update public.items set data = data || '{"col":"aprovacao"}' where id = '33333333-3333-3333-3333-333333333333' and rev = 0 returning 1)
  select count(*) into n from u;
  assert n = 0, 'versão velha não grava';
  assert (select data ->> 'col' from public.items where id = '33333333-3333-3333-3333-333333333333') = 'aprovado', 'aprovação continua';
end $$;

-- Planos: gestora não muda o próprio plano; limite de clientes do Solo (5)
do $$ begin
  begin update public.profiles set plan = 'agencia'; raise exception 'FALHOU: gestora não muda o plano' using errcode = 'XX000';
  exception when sqlstate 'XX000' then raise; when insufficient_privilege then null; end;
  insert into public.clients(data) select '{}' from generate_series(1, 4);
  begin insert into public.clients(data) values ('{}'); raise exception 'FALHOU: Solo tem até 5 clientes' using errcode = 'XX000';
  exception when sqlstate 'XX000' then raise; when raise_exception then null; end;
  assert (public.my_plan() ->> 'max_clients')::int = 5, 'my_plan mostra o limite';
  assert (public.my_plan() ->> 'gen_month')::int = 45, 'Solo tem 45 gerações por mês';
end $$;

-- Link vencido para de funcionar
reset role;
update public.clients set share_expires_at = now() - interval '1 minute' where id = '22222222-2222-2222-2222-222222222222';
set role anon;
do $$ begin
  assert public.get_shared_report('tok_1234567890abcdefghijkl') is null, 'link vencido não abre';
end $$;
reset role;
select 'todos os testes do banco passaram' as resultado;
