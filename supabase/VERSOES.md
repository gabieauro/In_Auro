# Versões do banco (Supabase)

O arquivo `schema.sql` tem sempre a versão **completa e atual** do banco. Ele pode ser
rodado de novo sem apagar dados: em Supabase → SQL Editor → New query, cole o arquivo
inteiro e clique em Run. Não é preciso apagar tabelas nem rodar as versões antigas.

Para saber qual versão está no seu Supabase:

```sql
select * from public.schema_version order by version;
```

(A tabela começou a existir na v7. Se ela não existir, o banco está numa versão anterior.)

A cada mudança no banco: suba o número abaixo, mude a linha `insert into public.schema_version`
no fim do `schema.sql` e rode os testes (`npm run test:db`, que também roda no GitHub).

| Versão | Nome | O que mudou | Commit |
|---|---|---|---|
| v1 | In Auro v1 – Base | Perfis, clientes e link do relatório. | 700ed1e |
| v2 | In Auro v2 – Kit separado | Abas de gestão no painel antigo. | cca1dec |
| v3 | In Auro v3 – Itens do In Auro | Tabela `items` para prospecção e cards de aprovação; link do cliente com cards. | 36955b8 |
| v4 | In Auro v4 – Cota do gerador | Tabela `gen_usage` e limite diário de gerações. | 72f47c7 |
| v5 | In Auro v5 – Kit no site | Kit da Gestora dentro dos dados do cliente; relatório do cliente sem dados comerciais. | 7915385 |
| v6 | In Auro v6 – Link do cliente seguro | Link vale 90 dias; cliente só aprova o que está esperando e não vê o histórico; card só no cliente da própria gestora. | 8096807 |
| v7 | In Auro v7 – Versão dos dados e planos | Coluna `rev` para juntar edições simultâneas sem perder a aprovação do cliente; planos Solo e Agência com limite de clientes e cota mensal do gerador; tabela `schema_version`. | 79d0d32 |
| v8 | In Auro v8 – Cotas do gerador | Cota mensal do gerador: Solo 45 e Agência 120 gerações (antes 60 e 200), para nenhum plano dar prejuízo com os preços de R$ 60 e R$ 150. | este |
