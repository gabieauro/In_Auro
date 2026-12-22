# Rodada 1 do time: diagnóstico antes de colocar no ar

Data: 22/12/2026. Ninguém mexeu no código, todos os agentes só analisaram. Nada foi testado com um Supabase real nem com a chave da Claude API. A exceção é o agente de banco de dados, que testou o schema num Postgres local.

**Como foi a rodada.** O arquiteto (03) planejou. A sessão principal rodou o build e o audit. Seis agentes trabalharam em paralelo: backend, banco, CSO, frontend, conformidade e CFO. O juiz (04) conferiu as entregas, o CTO juntou tudo e o RH (08) deu as notas.

## A) Bloqueia lançamento

**Correções no código**
1. **Cota no gerador.** Criar um limite diário por usuário e baixar `max_tokens` de 16000 para 4000–6000 (`src/app/api/gerar/route.js:18-21,50`). Hoje qualquer pessoa cria uma conta e pode gerar sem limite, por conta da In Auro.
2. **Atualizar o Next** (`package.json`). A versão instalada tem alertas de segurança críticos. O juiz propôs subir só para a 14.2.35, mas na correção o `npm audit` mostrou que ela ainda tem 3 alertas críticos. Por isso a correção foi para a 15.5.31, como o CSO tinha proposto.
3. **Política de privacidade, termos de uso e canal de contato** no rodapé (`src/app/page.js:142-145`). A LGPD exige.

**Configurações (feitas pela dona, sem código)**
4. Teto de gasto e alerta no Console da Anthropic.
5. SMTP próprio no Supabase. Sem isso, os e-mails de cadastro e de troca de senha deixam de chegar quando houver mais cadastros.
6. Plano da Vercel que permita uso comercial. O gratuito provavelmente não permite (não conferido).
7. Preencher `contactEmail` (`src/site.config.js:7`).

## B) Antes de clientes reais

- **Banco:**
  - Uma gestora consegue pôr um card no link de outra. O teste local reproduziu isso, mas exige saber um id interno. Correção: chave estrangeira composta.
  - O cliente consegue aprovar cards das colunas "Ideias" e "Publicado". Também reproduzido.
  - Definir uma rotina de backup.
  - Uma edição da gestora pode apagar a aprovação que o cliente acabou de fazer.
- **Segurança:**
  - O link público devolve todos os dados do cliente e nunca expira.
  - Faltam os cabeçalhos de segurança (`next.config.mjs`).
  - Migrar para o Next 15.
  - Atualizar o supabase-js.
- **Login e telas:**
  - "Esqueci a senha" deixa a pessoa entrar sem trocar a senha.
  - A tela pode ficar presa em "Carregando…".
  - A tela diz "salvo" mesmo quando o banco não gravou.
  - Mensagens de login aparecem em inglês.
  - Falta timeout e registro de erros no gerador.
- **Celular e acessibilidade:**
  - No celular, o link do cliente abre numa coluna vazia.
  - A janela do card não fecha com Esc e não recebe o foco.
  - Contraste do rosa e do cinza abaixo do mínimo.
  - Faltam imagem de compartilhamento, ícone, robots e sitemap.
  - A página de erro 404 está em inglês.
- **Conformidade:**
  - O gerador sugere "prova social e cases", o que é arriscado para advogados, psicólogos e médicos. Faltam regras por profissão.
  - Falta avisar que os dados vão para a Claude API e assinar o contrato de proteção de dados (DPA).
  - Na prospecção, falta oferecer "parar de receber mensagens" e definir um prazo para apagar os contatos.
- **Finanças:**
  - Cotas por plano. O plano Agência "ilimitado" dá prejuízo a partir de cerca de 15 clientes.
  - Supabase pago, porque o gratuito pausa depois de uns 7 dias sem uso.

## C) Depois
- Proteger o `/app` também no servidor.
- Aceitar só links `https` nos cards.
- Ajustes de desempenho do banco.
- Fontes com `next/font`.
- Alvos de toque maiores.
- Aviso na demo sobre os dados salvos no navegador.

## Ordem sugerida (um commit por pacote)
1. P1: Next 15.5.31 (feito).
2. P2: cota, `max_tokens`, timeout e registro de erros no gerador (feito).
3. P3: páginas legais (feito, em rascunho para o advogado revisar). Falta o e-mail de contato.
4. P4 a P9: o bloco B, em pacotes separados. O P8 é a migração para o Next 15, num commit sozinho e com teste completo.

Antes de cada deploy: `npm run build`, prévia de deploy na Vercel e o roteiro de teste manual do agente de backend.

## Decisões que só a dona pode tomar

| Decisão | Recomendação do CTO |
|---|---|
| Teto de gasto na Anthropic | US$ 50 por mês, com alerta em US$ 25 |
| Planos pagos | Vercel pago já. Supabase pago antes do primeiro cliente |
| Cotas e preços | Tirar o "ilimitado" do plano Agência, por exemplo 20 gerações por cliente por mês |
| Modelo mais barato no resumo | Sim. Manter o modelo maior só no roteiro |
| Advogado | Contratar um para a política, os termos e as regras por profissão |
| Domínio e e-mail | Comprar um domínio e usar um e-mail nele, que serve também para o SMTP |
| Next 15 agora? | Já feito: a 14.2.35 não resolvia os alertas críticos |

**Custo por geração (estimativa do CFO):** de US$ 0,05 a 0,09 numa geração típica, chegando a US$ 0,34 no pior caso.

## Notas do RH

| Agente | Utilidade | Correção | Eficiência | Clareza | Decisão |
|---|---|---|---|---|---|
| 07 banco | 5 | 5 | 4 | 5 | Manter |
| 04 juiz | 5 | 5 | 5 | 5 | Manter |
| 05 backend | 5 | 4 | 4 | 5 | Manter |
| cfo | 4 | 3 | 5 | 4 | Manter |
| 06 frontend | 4 | 4 | 3 | 5 | Reescrever (pequeno) |
| cso | 4 | 3 | 2 | 4 | Reescrever |
| cco-conformidade | 4 | 2 | 3 | 4 | Reescrever |
| 03 arquiteto | 3 | 3 | 3 | 4 | Reescrever |

Ninguém foi desligado. Os problemas da rodada foram temas repetidos entre agentes (5 duplicatas) e etiquetas "Bloqueia" exageradas.

Os ajustes propostos para os arquivos dos agentes:
- Uma definição comum de "Bloqueia lançamento".
- Escopo do CSO sem os temas do backend e do banco.
- Conformidade sem "Bloqueia" para norma que não foi conferida na fonte.
- O arquiteto passa a conferir sobreposição entre agentes.
- O frontend tira capturas só das telas que tiverem problema.

A rodada usou cerca de 820 mil tokens em 10 sessões de agente.
