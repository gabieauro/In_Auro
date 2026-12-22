# Time de agentes da In Auro

Os agentes ficam em `.claude/agents/`. O Claude Code lê essa pasta sozinho: basta pedir pelo nome, por exemplo "peça ao **cso** uma revisão de segurança" ou "use o **01-pesquisador-github**".

Todos seguem as mesmas regras: escrevem em português simples, citam os arquivos, dizem o que conferiram e **não** fazem commit, deploy, instalação nem mudança no banco sozinhos. Eles propõem e a sessão principal (com a sua aprovação) executa.

## Time do projeto

| Agente | Papel | Pode editar código? |
|---|---|---|
| `01-pesquisador-github` | Busca no GitHub as melhores ferramentas para instalar | Não |
| `02-pesquisador-web` | Pesquisa fora do GitHub os melhores métodos de trabalho | Não |
| `03-arquiteto-de-agentes` | Planeja como os agentes trabalham juntos com eficiência | Não |
| `04-juiz` | Avalia se as entregas estão no caminho certo (aprova ou reprova) | Não |
| `05-senior-backend` | API, Supabase, Claude API, autenticação | Só se pedirem |
| `06-senior-frontend` | Telas, celular, acessibilidade, marca | Só se pedirem |
| `07-senior-banco-de-dados` | Tabelas, RLS, funções, índices, migrações | Só se pedirem |
| `08-rh-produtividade` | Dá nota às entregas e recomenda desligar quem não produz | Não |

## Diretoria

| Agente | Papel |
|---|---|
| `ceo` | Estratégia, metas e prioridades; decide quando os diretores discordam |
| `coo` | Processos do dia a dia da agência e do time |
| `cfo` | Custos (Vercel, Supabase, Claude API), preços dos planos, margem |
| `cmo` | Marca, site, textos de venda, aquisição de clientes |
| `cto` | Arquitetura e roadmap técnico; coordena os agentes 5, 6 e 7 |
| `cio` | Sistemas, contas, acessos e integrações |
| `cco-comunicacao` | Textos para clientes, tom de voz, comunicação de crise |
| `chro` | Estrutura do time de agentes: cria, ajusta e reorganiza agentes |
| `cso` | Segurança: links de cliente, RLS, chaves, dependências |
| `cco-conformidade` | LGPD, termos, regras de publicidade (OAB, CFM, CFP) |

## Como os papéis parecidos se dividem

- **Juiz × CEO**: o juiz confere se uma entrega está correta e comprovada; o CEO decide o rumo e a prioridade.
- **RH de produtividade × CHRO**: o agente 8 mede e recomenda desligar; o CHRO reescreve, junta ou "contrata" agentes.
- **CTO × seniores**: os seniores aprofundam cada área; o CTO junta tudo numa decisão.
- **CSO × CCO de conformidade**: o CSO cuida de falhas técnicas; o de conformidade cuida de leis e regras.

## Rodada sugerida

1. `03-arquiteto-de-agentes` monta o plano.
2. Em paralelo: `01`, `02`, `05`, `06`, `07` e os diretores necessários.
3. `04-juiz` avalia cada entrega.
4. `cto` e `ceo` consolidam as decisões.
5. `08-rh-produtividade` dá as notas; `chro` ajusta o time.

Cada agente é uma sessão separada e consome uso. Para tarefas pequenas, é mais rápido e barato pedir direto, sem agentes.
