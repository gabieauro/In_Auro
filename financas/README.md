# Lume — controle financeiro pessoal

Página única (`index.html`), sem dependências nem build.

- Lançar gastos pelo formulário ou pelo chat ("gastei 32 no uber", "ontem 80 no mercado").
- Orçamento mensal por categoria (Uber e transporte, Essenciais, Alimentação fora, Lazer, Saúde, Compras, Outros), editável tocando no limite.
- Alertas ao chegar em 80% e ao passar de 100% do limite (faixa no topo, barra da categoria e mensagem do assistente).
- Assistente local, por regras: entende lançamentos, "como estou?", "quanto gastei com uber?", "limite de lazer 250", "apaga o último", "dica pra economizar". Nada é enviado para serviços externos.
- Dados: na versão de uso (artifact no Claude) ficam no banco privado da conta (`data/users/<id>/`); aberto localmente, ficam no `localStorage` do navegador.

Para testar localmente, basta abrir `financas/index.html` no navegador.
