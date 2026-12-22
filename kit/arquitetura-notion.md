# Arquitetura do Workspace no Notion

> Este é o "esqueleto" que faz os 22 materiais funcionarem como **um processo**, e não como arquivos soltos.
> Monte nesta ordem: primeiro as bases, depois as relações, depois as visualizações, por último os modelos de página.

## Visão geral

Um único workspace chamado **Central da Gestora**, com 7 bases de dados conectadas:

```
                         ┌────────────────────┐
                         │   CLIENTES (base)  │  ← materiais 1, 2, 3, 4, 5, 7
                         └─────────┬──────────┘
        ┌──────────────┬───────────┼────────────┬──────────────┬──────────────┐
        ▼              ▼           ▼            ▼              ▼              ▼
   CONTEÚDOS       DEMANDAS    HISTÓRICO    REUNIÕES       RELATÓRIOS      ACESSOS
  (10, 11, 12)       (13)         (6)         (14)          (15, 19)         (5)
```

Toda base tem uma relação com **Clientes**. Por isso, ao abrir a ficha de um cliente, a gestora vê tudo dele em um só lugar: conteúdos, demandas, conversas, reuniões, relatórios e acessos.

**Páginas fixas (fora das bases):**
- 🏠 Início (Mapa do Processo + atalhos)
- 🚀 Central de Onboarding (material 8)
- 💬 Biblioteca de Mensagens (material 20)
- 🤝 Checklist de Fidelização (material 21, também como modelo na ficha)
- 🏁 Encerramento de Contrato (material 22, também como modelo na ficha)

---

## Base 1 — CLIENTES

Cobre: **1. Organização e Cadastro**, **2. Painel Geral**, **3. Ficha Individual**, **4. Dados Comerciais**, **7. Status de Cada Cliente**.

### Propriedades

| Propriedade | Tipo | Opções / observação |
|---|---|---|
| Empresa | Título | Nome fantasia |
| Logo | Arquivos | Para aparecer no cartão da galeria |
| Status | Status | **A fazer:** Proposta enviada · Contrato em assinatura · **Em andamento:** Onboarding · Ativo · Em atenção · Pausado · **Concluído:** Encerrado · Não fechou |
| Saúde da relação | Seleção | 🟢 Saudável · 🟡 Atenção · 🔴 Risco |
| Segmento | Seleção | Ex.: Clínica, Restaurante, Moda, Advocacia, Educação, Serviços |
| Cidade / UF | Texto | |
| Responsável (contato) | Texto | Quem decide |
| Contato de aprovação | Texto | Quem aprova os conteúdos (às vezes é outra pessoa) |
| WhatsApp | Telefone | |
| E-mail | E-mail | |
| CNPJ / CPF | Texto | Para o contrato e a nota fiscal |
| Redes atendidas | Multisseleção | Instagram, TikTok, Facebook, LinkedIn, YouTube, Pinterest, Google Meu Negócio |
| Plano contratado | Seleção | Ex.: Essencial, Profissional, Completo |
| Escopo mensal | Texto | Ex.: "12 posts + 8 stories/semana + 2 reels" |
| Valor mensal | Número (R$) | |
| Dia de vencimento | Número | 1 a 31 |
| Forma de pagamento | Seleção | Pix, Boleto, Cartão, Transferência |
| Início do contrato | Data | |
| Fim / renovação | Data | |
| Fidelidade | Seleção | Sem fidelidade · 3 meses · 6 meses · 12 meses |
| Aviso prévio (dias) | Número | Padrão: 30 |
| Reajuste | Texto | Ex.: "IPCA a cada 12 meses" |
| Contrato | Arquivos / URL | PDF assinado |
| Proposta | Arquivos / URL | PDF enviado |
| Pasta do cliente | URL | Drive/Dropbox com marca, fotos e vídeos |
| Link do relatório | URL | Link do Performance Social (`/r/...`) |
| Próxima reunião | Data | |
| Última interação | Rollup | Máximo da data em **Histórico** |
| Demandas abertas | Rollup | Contagem de **Demandas** onde Status ≠ Concluída |
| Conteúdos aguardando aprovação | Rollup | Contagem de **Conteúdos** com Status = Em aprovação |
| Dias de casa | Fórmula | `dateBetween(now(), prop("Início do contrato"), "days")` |
| Renova em (dias) | Fórmula | `dateBetween(prop("Fim / renovação"), now(), "days")` |
| Ticket anual | Fórmula | `prop("Valor mensal") * 12` |
| Alerta | Fórmula | ver abaixo |

**Fórmula "Alerta"** (mostra o que precisa de atenção hoje):

```
ifs(
  prop("Renova em (dias)") <= 30 and prop("Renova em (dias)") >= 0, "⏳ Renovação próxima",
  dateBetween(now(), prop("Última interação"), "days") > 10, "📵 Sem contato há +10 dias",
  prop("Conteúdos aguardando aprovação") > 0, "✋ Aprovação pendente",
  prop("Demandas abertas") > 5, "📥 Muitas demandas",
  "✅ Em dia"
)
```

### Visualizações (cada uma é um material do kit)

| Visualização | Tipo | Filtro / agrupamento | Material |
|---|---|---|---|
| **Painel Geral** | Quadro | Agrupar por Status · mostrar logo, plano, saúde, alerta | 2 |
| **Carteira** | Tabela | Status = Ativo, Onboarding, Em atenção · ordenar por Empresa | 1 |
| **Galeria de clientes** | Galeria | Capa = Logo | 1 |
| **Comercial** | Tabela | Mostrar só: Empresa, Plano, Valor, Vencimento, Pagamento, Início, Fim, Fidelidade, Ticket anual · soma no Valor mensal | 4 |
| **Renovações** | Linha do tempo | Por "Fim / renovação" | 4 |
| **Status e Saúde** | Quadro | Agrupar por Saúde da relação | 7 |
| **Precisa de atenção** | Lista | Alerta ≠ "✅ Em dia" | 7 |
| **Funil comercial** | Quadro | Status = Proposta enviada, Contrato em assinatura, Não fechou | 17 |

### Modelo de página: Ficha do Cliente (material 3)

Todo cliente novo é criado a partir deste modelo. Estrutura da página:

```
[Logo]  NOME DA EMPRESA                         Status · Saúde · Plano

📌 Resumo rápido
   Em uma frase: o que a empresa vende, para quem e o que espera de nós.

🔗 Links rápidos
   Pasta do cliente · Contrato · Relatório (Performance Social) · Calendário

🧭 Briefing Estratégico      → página filha (material 9)
🚀 Onboarding                → checklist copiado da Central (material 8)

📅 Conteúdos deste cliente   → visualização vinculada de CONTEÚDOS (filtro: Cliente = esta página)
📥 Demandas                  → visualização vinculada de DEMANDAS
💬 Histórico de atendimento  → visualização vinculada de HISTÓRICO (ordem: mais recente)
🗓️ Reuniões mensais           → visualização vinculada de REUNIÕES
📊 Relatórios                → visualização vinculada de RELATÓRIOS
🔐 Acessos                   → visualização vinculada de ACESSOS
🤝 Fidelização               → checklist (material 21)
🏁 Encerramento              → checklist, deixar recolhido até ser preciso (material 22)
```

> Dica para o Notion: as "visualizações vinculadas" são criadas com `/linked view of database` (`/visualização vinculada`). Com o filtro "Cliente contém [esta página]" salvo no modelo, todo cliente novo já nasce filtrado.

---

## Base 2 — CONTEÚDOS

Cobre: **10. Gestão de Conteúdos**, **11. Central de Aprovação**, **12. Calendário Editorial**.

| Propriedade | Tipo | Opções |
|---|---|---|
| Título / pauta | Título | |
| Cliente | Relação → Clientes | |
| Status | Status | **A fazer:** Ideia · Pauta aprovada · **Em andamento:** Em produção · Em aprovação · Ajustes · **Concluído:** Aprovado · Agendado · Publicado · Cancelado |
| Data de publicação | Data | |
| Rede | Multisseleção | Instagram, TikTok, LinkedIn... |
| Formato | Seleção | Feed estático · Carrossel · Reels · Stories · Vídeo longo · Live |
| Pilar / editoria | Seleção | Ex.: Autoridade, Bastidores, Prova social, Oferta, Educativo, Relacionamento |
| Objetivo | Seleção | Alcance · Engajamento · Autoridade · Conversão |
| Legenda | Texto | |
| Roteiro / texto da arte | Texto | |
| Arquivo / link da arte | Arquivos / URL | Canva, Drive |
| Prazo de aprovação | Data | |
| Rodada de ajuste | Número | 1, 2, 3 (limite do contrato) |
| Comentários do cliente | Texto | |
| Aprovado por | Texto | Nome de quem aprovou |
| Aprovado em | Data | |
| Link publicado | URL | |
| Atrasado? | Fórmula | `prop("Status") == "Em aprovação" and now() > prop("Prazo de aprovação")` |

### Visualizações

| Visualização | Tipo | Configuração | Material |
|---|---|---|---|
| **Produção** | Quadro | Agrupar por Status | 10 |
| **Pautas da semana** | Tabela | Data de publicação = esta semana | 10 |
| **Calendário Editorial** | Calendário | Por Data de publicação · cor por Cliente | 12 |
| **Calendário por cliente** | Calendário | Visualização vinculada dentro de cada ficha | 12 |
| **Central de Aprovação** | Quadro | Status = Em aprovação, Ajustes, Aprovado · agrupar por Cliente | 11 |
| **Aprovações atrasadas** | Lista | Atrasado? = sim | 11 |
| **Mix de conteúdo** | Gráfico (Notion Charts) | Contagem por Pilar, último mês | 15 |

### Modelo de página: Conteúdo

```
Objetivo deste conteúdo: ...
Gancho (primeiros 3 segundos / primeira linha): ...
Roteiro / texto da arte:
Legenda:
CTA:
Hashtags / palavras-chave:
Referência visual:
---
✅ Checklist antes de enviar para aprovação
[ ] Revisei ortografia e nome da marca
[ ] Arte no tamanho certo da rede
[ ] CTA claro
[ ] Legenda com quebra de linha e sem erro
[ ] Link da arte acessível para o cliente
```

---

## Base 3 — DEMANDAS

Cobre: **13. Gestão de Demandas**.

| Propriedade | Tipo | Opções |
|---|---|---|
| Demanda | Título | |
| Cliente | Relação → Clientes | |
| Tipo | Seleção | Conteúdo extra · Ajuste · Arte avulsa · Campanha · Suporte · Dúvida · Fora do escopo |
| Prioridade | Seleção | 🔴 Urgente · 🟠 Alta · 🟡 Média · 🟢 Baixa |
| Status | Status | Recebida · Em análise · Em execução · Aguardando cliente · Concluída · Recusada |
| Canal de entrada | Seleção | WhatsApp · E-mail · Reunião · Ligação |
| Recebida em | Data | |
| Prazo | Data | |
| Dentro do escopo? | Caixa de seleção | Se não, orçar à parte |
| Valor extra | Número (R$) | |
| Observações | Texto | |

**Visualizações:** Quadro por Status · Tabela "Urgentes" (Prioridade = Urgente/Alta, Status ≠ Concluída) · "Fora do escopo" (para virar orçamento ou argumento de upgrade) · Calendário por Prazo.

> Regra de ouro: **todo pedido que chega no WhatsApp vira uma linha aqui em até 24 h.** Isso acaba com o "eu te pedi e você esqueceu".

---

## Base 4 — HISTÓRICO

Cobre: **6. Histórico de Atendimento**.

| Propriedade | Tipo | Opções |
|---|---|---|
| Assunto | Título | |
| Cliente | Relação → Clientes | |
| Data | Data | |
| Tipo | Seleção | Conversa · Pedido · Decisão · Reclamação · Elogio · Alinhamento · Financeiro |
| Canal | Seleção | WhatsApp · E-mail · Reunião · Ligação |
| Resumo | Texto | O que foi dito, em 2 ou 3 linhas |
| Decisão tomada | Texto | |
| Print / anexo | Arquivos | |
| Gera demanda? | Relação → Demandas | |

**Visualizações:** Linha do tempo por cliente · "Decisões" (Tipo = Decisão) · "Reclamações e elogios" (alimenta o Checklist de Fidelização).

> Por que importa: quando o cliente diz "eu nunca aprovei isso", a resposta está aqui, com data e print.

---

## Base 5 — REUNIÕES

Cobre: **14. Reunião Mensal**.

| Propriedade | Tipo |
|---|---|
| Reunião | Título (ex.: "Reunião mensal — Março/2027") |
| Cliente | Relação → Clientes |
| Data | Data |
| Participantes | Texto |
| Status | Seleção: Agendada · Realizada · Remarcada · Cancelada |
| Relatório apresentado | Relação → Relatórios |
| Próximos passos | Texto |
| Link da gravação | URL |

O modelo de página está no arquivo `fase-3-acompanhamento.md`.

---

## Base 6 — RELATÓRIOS

Cobre: **15. Relatórios e Acompanhamento** (o registro) e liga com o **19. Modelo de Relatório Mensal** (a apresentação).

| Propriedade | Tipo |
|---|---|
| Relatório | Título (ex.: "Março/2027") |
| Cliente | Relação → Clientes |
| Mês de referência | Data |
| Seguidores (fim do mês) | Número |
| Alcance | Número |
| Interações | Número |
| Visitas ao perfil | Número |
| Cliques no link / WhatsApp | Número |
| Leads / vendas informadas | Número |
| Posts publicados | Número |
| Melhor conteúdo | URL |
| Destaques | Texto |
| Pontos de melhoria | Texto |
| Link do relatório (Performance Social ou Canva) | URL |
| Enviado ao cliente em | Data |

**Visualizações:** Tabela por cliente (com gráfico de evolução no Notion Charts) · "Relatórios a enviar" (Enviado em vazio, mês anterior).

> Se a gestora usa o **Performance Social**, esta base guarda só o link do relatório e os 3 números principais. Os gráficos ficam no painel.

---

## Base 7 — ACESSOS

Cobre: **5. Controle de Acessos**.

⚠️ **Esta base NÃO guarda senhas.** Guardar senha em texto no Notion expõe o cliente (e a gestora) a vazamento e contraria a LGPD. Aqui fica o **mapa** dos acessos; a senha fica num gerenciador de senhas (Bitwarden gratuito, 1Password, ou o cofre do Google).

| Propriedade | Tipo | Opções |
|---|---|---|
| Plataforma | Título | Ex.: Instagram @marca |
| Cliente | Relação → Clientes | |
| Tipo de acesso | Seleção | Login direto · Acesso de parceiro (Meta Business) · Colaborador · Convite por e-mail |
| Login / usuário | Texto | Pode ficar; senha não |
| Onde está a senha | Seleção | Bitwarden · 1Password · Cofre Google · Com o cliente |
| Autenticação em 2 fatores | Seleção | No celular do cliente · No meu celular · App autenticador · Sem 2FA ⚠️ |
| Dono da conta | Texto | Sempre o cliente |
| Recebido em | Data | |
| Status | Seleção | Ativo · Pendente · Revogado |
| Revogado em | Data | Preenchido no Encerramento (22) |

**Plataformas a mapear em todo cliente:** Instagram · Facebook · Meta Business Suite / Gerenciador de Negócios · Gerenciador de Anúncios · TikTok · LinkedIn (página) · YouTube · Google Meu Negócio · Canva da marca · Drive / pasta de fotos · Ferramenta de agendamento · Link na bio · Site / blog (se houver).
