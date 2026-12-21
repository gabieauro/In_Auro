# Lume — controle financeiro pessoal

Página única (`index.html`), sem dependências nem build.

- Lançar gastos pelo formulário (que continua pronto para o próximo) ou pelo chat, um ou vários de uma vez ("30 no uber, 250 no mercado").
- Orçamento mensal por categoria (Uber e transporte, Essenciais, Mercado, iFood, Alimentação fora, Assinaturas, Lazer, Saúde, Compras, Outros). Começam sem limite; o limite é opcional e nunca bloqueia um gasto, só avisa.
- Alertas ao chegar em 80% e ao passar de 100% do limite (faixa no topo, barra da categoria e mensagem do assistente).
- Assistente local, por regras: entende lançamentos, "como estou?", "quanto gastei com uber?", "limite de lazer 250", "apaga o último", "dica pra economizar". Nada é enviado para serviços externos.
- Dados: na versão de uso (artifact no Claude) ficam no banco privado da conta (`data/users/<id>/`); aberto localmente, ficam no `localStorage` do navegador.

Para testar localmente, basta abrir `financas/index.html` no navegador.
- Assinaturas (Claro, ChatGPT, YouTube Premium, Gemini, Canva e outras): valor salvo uma vez, botão Lançar por mês e "Lançar todas do mês".
