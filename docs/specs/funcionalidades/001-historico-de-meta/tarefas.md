# 001 · Histórico de meta · Tarefas

Marque `[x]` ao terminar e anote a verificação feita. Siga a ordem: cada tarefa usa a anterior.

- [x] **T1 · Tipo e leitura.** `MudancaMeta` em `tipos.ts`; conversão de `historico_meta` em `db.ts`.
  *Verificação:* `npx tsc --noEmit`; um usuário sem o campo lê como lista vazia.
  *Feito:* tsc limpo; os usuários do seed sem o campo (Nelson Novo, por exemplo) aparecem normalmente no painel, com a meta atual.
- [x] **T2 · `metaDoMes` e cálculo por mês.** Em `metas.ts`, com `progressoDoMes`, `mesesAbaixoDaMeta` e `estaAtrasado` usando a meta de cada mês e pulando mês com meta 0.
  *Verificação:* critérios 1 a 7 e 10 da spec conferidos com datas fixas (`agora` passado como parâmetro).
  *Feito:* script avulso rodando `metas.ts` no Node com `agora` em 15/12/2026 e 15/01/2027: critérios 1 a 7 e 10 ok, e o resultado não muda com o histórico fora de ordem.
- [x] **T3 · Gravar a mudança.** `salvarFicha` recebe o uid de quem salva e grava a entrada só quando a meta muda.
  *Verificação:* no emulador, mudar a meta grava uma entrada; salvar sem mudar não grava (critério 8).
  *Feito:* na ficha da Carla, 2 → 3 gravou "2 vídeos → 3 vídeos · 05/12/2026 · Ana Administradora" e a linha "mudada fora deste app" sumiu; salvar de novo sem mudar não gravou nada.
- [x] **T4 · Regras.** Casos novos em `scripts/testar-regras.mjs`.
  *Verificação:* `npm run testar:regras` passa, com o parceiro negado (critério 9).
  *Feito:* todos os casos passam; "Parceiro grava no próprio histórico de meta" negado, "Admin registra mudança de meta no histórico" permitido.
- [x] **T5 · Ficha do admin.** Ajuda do campo Meta, "n de m" com a meta do mês, lista "Mudanças de meta".
  *Verificação:* print a 1440 × 900.
  *Feito:* Paulo com setembro "1 de 3" e novembro "1 de 4"; Carla com o caso do Flutter no topo da lista.
- [x] **T6 · Gráfico.** Linha da meta por mês, em degrau, e coluna Meta em "Ver em tabela"; ficha e Vídeos do parceiro passam a meta de cada mês.
  *Verificação:* prints do gráfico com uma mudança de meta no meio do período.
  *Feito:* degrau 3 → 4 em outubro (Paulo) e 2 → 3 → 2 (Carla); os rótulos por trecho cobriam os números das barras e viraram rótulo na ponta direita mais a legenda "Meta mês a mês".
- [x] **T7 · Telas do parceiro e painel.** Início, Vídeos e "Abaixo da meta em <mês>" com a meta de cada mês.
  *Verificação:* prints a 390 × 844 e 1440 × 900.
  *Feito:* Vídeos do parceiro a 390 × 844 com a tabela 3/3/3/3/4/4/4; painel com "Abaixo da meta em novembro": Paulo "1 de 4", e Carla fora (3 de 3).
- [x] **T8 · Seed.** Paulo Parceiro com uma mudança registrada e um caso de mudança "pelo Flutter".
  *Verificação:* `npm run seed` e os casos aparecem certos nas telas.
  *Feito:* Paulo 3 → 4 há dois meses; Carla com histórico terminando em 3 e meta atual 2 (o caso do Flutter).
- [x] **T9 · Fechar.** Lint, tsc e build com `/tecno_videos`; MET-06 passa a Vigente em `requisitos/04-metas.md`; MET-04 e MET-05 citam a meta de cada mês; spec marcada como Concluída; README da pasta atualizado.
  *Feito:* lint, tsc e build limpos; requisitos, decisões (D-04, D-05), domínio e README da pasta atualizados.
