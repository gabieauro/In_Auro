# In Auro

Site da agência In Auro com o painel que junta as quatro ferramentas num lugar só:
**Prospecção** (análise de perfis), **Conteúdo** (gerador de roteiros), **Aprovação** (quadro e calendário com o cliente) e **Performance** (relatório mensal).

| Endereço | O que é |
| --- | --- |
| `/` | Site da agência |
| `/demo` | Demonstração sem login, com exemplos (dados ficam no navegador) |
| `/entrar` | Login, cadastro e recuperação de senha |
| `/app` | Performance: clientes, Marco Zero, meses, conteúdos, leads, dashboard |
| `/app/prospeccao` | Análise de perfis e mensagens de abordagem |
| `/app/aprovacao` | Quadro de aprovação (6 colunas) e calendário |
| `/app/conteudo` | Gerador de roteiros por funil, que cria cards no quadro |
| `/app/calendario` | Calendário Editorial com a produção de todos os clientes (Kit da Gestora) |
| `/r/<código>` | Link do cliente: aprovar conteúdos + relatório, sem login |

Na demonstração as mesmas telas existem em `/demo/...`. O gerador só funciona logado.

Na ficha de cada cliente há dois grupos de abas: **Gestão** (Dados e contrato, Produção, Demandas, Histórico), que só a gestora vê, e **Relatório** (Marco Zero, Acompanhamento Mensal, Conteúdos, Leads, Dashboard Executivo), que é o que o cliente vê. A aba Produção, o quadro de Aprovação e o Calendário mostram a mesma lista de conteúdos (os cards): o que muda num lugar aparece nos outros e no link do cliente. O prazo de aprovação é um só: 48 horas a partir do envio. Cada cliente e cada card guarda uma versão (coluna `rev`): se o cliente aprovar pelo link, ou outra aba gravar, enquanto você edita, o painel junta as duas versões em vez de apagar a outra. Conteúdos marcados como Publicado (Reels, Carrossel, Post ou Preguiçoso) entram sozinhos na aba Conteúdos do relatório. Contas antigas têm a Produção copiada para os cards na primeira vez que o painel abre.

Os 22 materiais do processo de atendimento (proposta, contrato, onboarding, briefing, relatório, fidelização, encerramento) estão na pasta [`kit/`](kit/README.md).

Feito com Next.js 15, Tailwind CSS e Supabase (login e banco de dados).

## Rodar no computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem o Supabase configurado, a landing e a `/demo` funcionam; o `/app` mostra um aviso pedindo a configuração.

## Colocar no ar (cerca de 15 minutos)

### 1. Banco de dados e login (Supabase, plano gratuito)

1. Crie uma conta em https://supabase.com e um projeto novo (região: São Paulo).
2. No projeto, abra **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
4. Em **Authentication → URL Configuration**, preencha **Site URL** com o endereço final do site (ex.: `https://performancesocial.com.br`) e adicione `https://SEU-DOMINIO/**` em **Redirect URLs**. Isso faz os links de confirmação de e-mail e de nova senha voltarem para o site.

### 2. Hospedagem (Vercel, plano gratuito)

1. Suba esta pasta para um repositório no GitHub.
2. Em https://vercel.com, clique em **Add New → Project** e importe o repositório.
   O nome do projeto (**Project Name**) só aceita letras minúsculas sem acento, números, `-`, `.` e `_`. Exemplo: `in-auro`.
3. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL do passo 1.3
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = chave anon do passo 1.3
   - `ANTHROPIC_API_KEY` = chave da API do Claude (https://platform.claude.com), usada só pelo gerador de roteiros. Sem ela o resto do site funciona normalmente.
   - A cota do gerador é por mês e depende do plano da conta (Solo 60, Agência 200). Os números ficam na função `plan_limits` do `supabase/schema.sql`.
4. Clique em **Deploy**. Para usar seu domínio, vá em **Settings → Domains**.

Para rodar localmente com o banco, copie `.env.example` para `.env.local` e preencha os mesmos valores.

## Antes de divulgar

- **Preços, WhatsApp e e-mail:** edite `src/site.config.js`. Os preços que estão lá são exemplos. O `contactEmail` é obrigatório: ele aparece no rodapé e é o canal de privacidade nas páginas legais.
- **Privacidade e termos:** as páginas `/privacidade` e `/termos` são um rascunho para lançar (`src/app/privacidade/page.js` e `src/app/termos/page.js`). Peça a um advogado para revisar, principalmente antes de atender clientes da saúde e do direito. Prazos citados lá (resposta em 15 dias, exclusão em 30 dias) são compromissos seus: ajuste se precisar.
- **Gasto com a IA:** defina um teto mensal de gasto e um alerta no Console da Claude (https://platform.claude.com). O gerador já tem cota mensal por conta, pelo plano.
- **E-mails de confirmação:** o Supabase gratuito envia poucos e-mails por hora. Para lançar, configure um SMTP próprio em **Authentication → Emails → SMTP Settings** (ex.: Resend, Brevo).
- **Cobrança:** o site ainda não cobra assinatura. Os botões dos planos levam ao cadastro. Para cobrar, o próximo passo é integrar Stripe, Mercado Pago, Asaas ou Hotmart e limitar o número de clientes por plano.

## Atualizando um projeto que já estava no ar

Se o Supabase já estava configurado antes das abas de Gestão, rode `supabase/schema.sql` de novo (SQL Editor → New query → Run). O arquivo pode ser executado mais de uma vez sem apagar nada. Isso atualiza a função do link público para que ela devolva **só** os dados do relatório, sem valores de contrato, demandas ou histórico.

## Como os dados são guardados

- Cada cliente é uma linha na tabela `clients`, com Marco Zero, meses, posts, análises e os dados de gestão (status, dados comerciais, produção, demandas e histórico) num campo `data` (JSON).
- Perfis da prospecção e cards do quadro ficam na tabela `items` (campo `kind`), com as mesmas regras de segurança. Se você já tinha rodado o `schema.sql` antes, rode de novo: ele só acrescenta o que falta.
- O limite do gerador fica na tabela `gen_usage` e na função `use_generation`. Se o `schema.sql` novo não foi rodado, o gerador responde "em manutenção" em vez de gerar sem limite.
- O link do cliente usa as funções `get_shared_cards` e `shared_card_action`: o cliente só vê os cards dele (fora de "Ideias"), sem o histórico interno da gestora. Ele só aprova ou pede ajuste no que está em "Para aprovação" e pode comentar nos demais.
- Um card só pode ser ligado a um cliente da mesma gestora (gatilho `items_client_owner`).
- Perfis do painel antigo de Análise de Perfis: copie o backup lá (“Copiar backup de todos”) e cole em Prospecção → Importar.
- Regras de segurança (RLS) garantem que cada gestora só lê e altera os próprios clientes.
- O link do relatório usa um código aleatório de 28 caracteres. A função `get_shared_report` devolve só aquele cliente, em leitura, e só os campos do relatório. O link vale 90 dias (coluna `share_expires_at`, contada pelo banco). "Gerar link novo" troca o código e conta mais 90 dias; desativar apaga o código. Em qualquer dos casos o link antigo para de funcionar.

## Estrutura

```
src/
  app/                 rotas (landing, entrar, app, demo, r)
  components/          painel, abas, cabeçalho, modal, prévia da landing
  lib/                 formatação, dados de exemplo, Supabase, armazenamento
  site.config.js       textos, preços e contato
supabase/schema.sql    tabelas, segurança e função do link público
```

## Time de agentes

O projeto tem 18 agentes do Claude Code em `.claude/agents/` (pesquisadores, juiz, seniores de backend, frontend e banco, RH e a diretoria: CEO, COO, CFO, CMO, CTO, CIO, CCO, CHRO, CSO e Compliance). Veja quem faz o quê em [`docs/agentes.md`](docs/agentes.md).

## Planos e cobrança

Cada conta começa no plano **Solo** (até 5 clientes e 45 gerações por mês). O plano **Agência** dá até 15 clientes e 120 gerações. Os limites são conferidos no banco, não só na tela.

Enquanto não há cobrança automática, a cobrança é manual (Pix ou boleto):

1. A gestora pede o plano em **Meu plano** no painel (o botão abre o WhatsApp da In Auro).
2. Depois do pagamento, no Supabase abra **Table Editor → profiles**, ache a conta pelo id (está em **Authentication → Users**) e mude `plan` para `agencia` e `plan_until` para a data em que o pagamento vence.
3. Passada a data de `plan_until`, a conta volta sozinha aos limites do Solo. Deixe `plan_until` vazio para não vencer.

Para mudar os números dos planos, edite a função `plan_limits` no `supabase/schema.sql` e os textos em `src/site.config.js`.

## Conferência automática e avisos

- **A cada push e pull request** o GitHub roda lint, os testes das regras (`npm test`), o build, o `npm audit` e os testes do banco (`npm run test:db`, num Postgres de teste). O resultado aparece como ✓ ou ✗ no commit (aba Actions).
- **Dependabot** abre pull requests semanais com atualizações das bibliotecas (as grandes ficam de fora, para revisão à parte).
- **Erros**: se uma tela quebrar, aparece uma página em português e o erro vai para os logs da Vercel (Logs → procure por `in-auro`). O código do link do cliente nunca vai para o log. Para receber aviso por e-mail, crie um alerta de log na Vercel com esse filtro.
- **Banco**: a lista de versões fica em `supabase/VERSOES.md`, e o Supabase registra a versão rodada na tabela `schema_version`.
