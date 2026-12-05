# BEN · Benefícios e relatório do parceiro

O parceiro vê tudo isto na aba Benefícios (só leitura). O admin mantém pela ficha do parceiro, aba Relatório. As regras do banco deixam o parceiro ler só o que é dele e só o admin gravar.

### BEN-01 · Contrato
**Situação:** Vigente · **Onde está:** `src/app/(app)/admin/usuarios/ficha/ficha-usuario.tsx`, `src/app/(app)/parceiro/beneficios/page.tsx`

A ficha guarda a situação do contrato (Assinado ou Pendente) e, opcionalmente, o PDF, que vai para `users/{uid}/contrato/`. O parceiro vê a situação e abre o próprio PDF. O admin pode trocar ou remover o arquivo.

### BEN-02 · Produtos recebidos
**Situação:** Vigente · **Onde está:** `src/components/relatorio.tsx`, `src/lib/acoes.ts` (`definirProdutos`)

O admin escolhe, do catálogo de produtos, quais o parceiro recebeu. O parceiro vê a lista com o valor de cada um e o total; para o admin, o total se chama "Total investido". Produto apagado do catálogo sai da lista e do total.

### BEN-03 · Valores recebidos
**Situação:** Vigente · **Onde está:** `src/components/relatorio.tsx`, `src/lib/acoes.ts` (`criarReceita`)

O admin lança pagamentos com descrição, valor e data; o parceiro vê a lista e o total. O admin pode apagar um lançamento.

### BEN-04 · Compromissos
**Situação:** Vigente · **Onde está:** `src/components/relatorio.tsx`, `src/lib/acoes.ts` (`criarDever`)

O admin registra os compromissos do parceiro (texto livre); o parceiro vê a lista em "Seus compromissos". O admin pode apagar.

### BEN-05 · Redes sociais
**Situação:** Vigente · **Onde está:** `src/components/relatorio.tsx`, `src/lib/acoes.ts` (`lancarRede`)

O admin lança medições por rede (inscritos e visualizações, com a data). Cada medição entra no histórico daquela rede sem apagar as anteriores.

### BEN-06 · Cupons de indicação
**Situação:** Vigente · **Onde está:** `src/lib/cupons.ts` (`situacaoCupom`, `ordenarCupons`, `fimDoTicket`), `src/components/relatorio.tsx`, `src/components/cupons.tsx`, `src/lib/acoes.ts` (`criarTicket`)

O admin cria um cupom para o parceiro escolhendo um produto de cupom, o código, a validade em meses e a quantidade já vendida.

- O código é **único** entre todos os cupons.
- A validade conta a partir da criação, em meses de calendário; o dia é limitado ao fim do mês (31/01 + 1 mês = 28 ou 29/02).
- A meta de vendas vem do produto de cupom; a quantidade vendida é atualizada pelo admin.
- O parceiro vê cada cupom com o produto, "X de Y" vendas e a situação: **Em andamento**, **Meta atingida** ou **Validade vencida**. Os vencidos vão para o fim da lista.
- Produto de cupom apagado deixa o cupom sem meta ("X de ?").

- **Dado** o código "OFICINA10" já usado, **quando** o admin cria outro cupom com ele, **então** vê "O código "OFICINA10" já está em uso em outro cupom".

### BEN-07 · Meta de vendas batida depois da validade
**Situação:** Em aberto · **Onde está:** `src/lib/cupons.ts` (`situacaoCupom`)

**Comportamento provisório:** cupom com vendas na meta aparece como "Meta atingida", mesmo que a meta tenha sido batida depois da validade; "Validade vencida" é só para quem não chegou. Como a quantidade é digitada pelo admin sem data por venda, o app não sabe quando cada venda aconteceu.

Fica assim até o negócio decidir (registrado em [`decisoes.md`](../decisoes.md)).
