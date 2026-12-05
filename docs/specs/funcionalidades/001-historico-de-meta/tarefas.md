# 001 · Histórico de meta · Tarefas

Marque `[x]` ao terminar e anote a verificação feita. Siga a ordem: cada tarefa usa a anterior.

- [ ] **T1 · Tipo e leitura.** `MudancaMeta` em `tipos.ts`; conversão de `historico_meta` em `db.ts`.
  *Verificação:* `npx tsc --noEmit`; um usuário sem o campo lê como lista vazia.
- [ ] **T2 · `metaDoMes` e cálculo por mês.** Em `metas.ts`, com `progressoDoMes`, `mesesAbaixoDaMeta` e `estaAtrasado` usando a meta de cada mês e pulando mês com meta 0.
  *Verificação:* critérios 1 a 7 e 10 da spec conferidos com datas fixas (`agora` passado como parâmetro).
- [ ] **T3 · Gravar a mudança.** `salvarFicha` recebe o uid de quem salva e grava a entrada só quando a meta muda.
  *Verificação:* no emulador, mudar a meta grava uma entrada; salvar sem mudar não grava (critério 8).
- [ ] **T4 · Regras.** Casos novos em `scripts/testar-regras.mjs`.
  *Verificação:* `npm run testar:regras` passa, com o parceiro negado (critério 9).
- [ ] **T5 · Ficha do admin.** Ajuda do campo Meta, "n de m" com a meta do mês, lista "Mudanças de meta".
  *Verificação:* print a 1440 × 900.
- [ ] **T6 · Gráfico.** Linha da meta por mês, em degrau, e coluna Meta em "Ver em tabela"; ficha e Vídeos do parceiro passam a meta de cada mês.
  *Verificação:* prints do gráfico com uma mudança de meta no meio do período.
- [ ] **T7 · Telas do parceiro e painel.** Início, Vídeos e "Abaixo da meta em <mês>" com a meta de cada mês.
  *Verificação:* prints a 390 × 844 e 1440 × 900.
- [ ] **T8 · Seed.** Paulo Parceiro com uma mudança registrada e um caso de mudança "pelo Flutter".
  *Verificação:* `npm run seed` e os casos aparecem certos nas telas.
- [ ] **T9 · Fechar.** Lint, tsc e build com `/tecno_videos`; MET-06 passa a Vigente em `requisitos/04-metas.md`; MET-04 e MET-05 citam a meta de cada mês; spec marcada como Concluída; README da pasta atualizado.
