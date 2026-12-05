# MET · Meta mensal

### MET-01 · O que é a meta
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`temMeta`), ficha do usuário

A meta é quantos vídeos por mês o parceiro deve enviar, definida pelo admin na ficha. Zero, vazio ou negativo = sem meta: o parceiro não vê progresso nem cobrança. Cada mudança feita por este app fica registrada no histórico de meta da ficha (MET-06).

### MET-02 · O que conta para a meta
**Situação:** Vigente (confirmada em 05/12/2026) · **Onde está:** `src/lib/metas.ts` (`contaParaMeta`, `enviadosNoMes`)

Conta todo vídeo **enviado** no mês civil (com o ano), **menos os recusados**. O vídeo conta no envio, ainda Em análise; se depois for recusado, sai da conta daquele mês. O reenvio conta no mês em que foi reenviado.

- **Dado** meta 4 e, em novembro/2026, 4 envios dos quais 1 foi recusado, **então** novembro fica com 3 de 4.
- **Dado** um vídeo enviado em 31/10 e aprovado em 02/11, **então** ele conta para outubro.

### MET-03 · O mês corrente é só progresso
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`progressoDoMes`), `src/app/(app)/parceiro/page.tsx`

O mês em andamento aparece como progresso ("2 de 4", "Faltam 2 vídeos até 31/12"), nunca como atraso.

### MET-04 · Quais meses são cobrados
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`mesesFechadosCobrados`, `mesesAbaixoDaMeta`)

São cobrados os meses **fechados** a partir do mês seguinte ao cadastro. Um mês fechado abaixo da meta **daquele mês** (MET-06) fica "abaixo da meta"; mês com meta 0 não é cobrado. Não há compensação (enviar a mais num mês não cobre o anterior). As telas olham até 6 meses para trás.

- **Dado** um parceiro cadastrado em 20/09/2026, **então** setembro não é cobrado e outubro é o primeiro mês cobrado.
- **Dado** meta 4, 2 envios em outubro e 6 em novembro, **então** outubro continua abaixo da meta.

### MET-05 · Atrasado é o último mês fechado
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`estaAtrasado`), `src/app/(app)/admin/painel.tsx`

"Atrasado" = o último mês fechado ficou abaixo da meta daquele mês (MET-06). O painel do admin lista esses parceiros em "Abaixo da meta em <mês>"; o parceiro vê a faixa âmbar no Início e o histórico na aba Vídeos.

### MET-06 · Cada mês é cobrado com a meta que valia nele
**Situação:** Vigente (spec 001, 05/12/2026) · **Spec:** [001 · Histórico de meta](../funcionalidades/001-historico-de-meta/spec.md) · **Onde está:** `src/lib/metas.ts` (`metaDoMes`, `metasDosMeses`), `src/lib/acoes.ts` (`salvarFicha`), ficha do usuário

Mudar a meta não reescreve o passado: cada mês fechado usa a meta que valia nele, e a meta nova vale já no mês em que foi mudada.

- Quando o admin salva a ficha com outra meta, o app grava no histórico (`historico_meta`) a meta anterior, a nova, quando e quem mudou. Salvar sem mudar a meta não grava nada.
- **Mês corrente:** a meta atual da ficha. **Mês fechado:** a meta nova da última mudança feita até o fim dele; sem mudança até lá, a meta anterior da primeira mudança; sem histórico, a meta atual.
- Mudança feita pelo app Flutter (sem histórico) vale a partir do mês corrente; os meses fechados seguem o histórico.
- O gráfico de envios desenha a meta de cada mês, em degrau quando ela mudou, e não desenha meta antes do mês do cadastro.

- **Dado** meta 4 desde setembro e mudança para 6 em 15/12/2026, **então** setembro a novembro seguem cobrados com 4 e dezembro mostra o progresso contra 6.
- **Dado** duas mudanças em novembro (4 → 6 em 03/11 e 6 → 5 em 20/11), **então** novembro é cobrado com 5 e outubro com 4.
- **Dado** a meta muda de 4 para 0 em 10/11, **então** novembro não é cobrado e outubro continua cobrado com 4.
