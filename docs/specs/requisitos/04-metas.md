# MET · Meta mensal

### MET-01 · O que é a meta
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`temMeta`), ficha do usuário

A meta é quantos vídeos por mês o parceiro deve enviar, definida pelo admin na ficha. Zero, vazio ou negativo = sem meta: o parceiro não vê progresso nem cobrança.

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

São cobrados os meses **fechados** a partir do mês seguinte ao cadastro. Um mês fechado abaixo da meta fica "abaixo da meta"; não há compensação (enviar a mais num mês não cobre o anterior). As telas olham até 6 meses para trás.

- **Dado** um parceiro cadastrado em 20/09/2026, **então** setembro não é cobrado e outubro é o primeiro mês cobrado.
- **Dado** meta 4, 2 envios em outubro e 6 em novembro, **então** outubro continua abaixo da meta.

### MET-05 · Atrasado é o último mês fechado
**Situação:** Vigente · **Onde está:** `src/lib/metas.ts` (`estaAtrasado`), `src/app/(app)/admin/painel.tsx`

"Atrasado" = o último mês fechado ficou abaixo da meta. O painel do admin lista esses parceiros em "Abaixo da meta em <mês>"; o parceiro vê a faixa âmbar no Início e o histórico na aba Vídeos.

### MET-06 · Cada mês é cobrado com a meta que valia nele
**Situação:** Planejada · **Spec:** [001 · Histórico de meta](../funcionalidades/001-historico-de-meta/spec.md)

Mudar a meta não reescreve o passado: cada mês fechado usa a meta que valia nele, e a meta nova vale já no mês em que foi mudada.

**Hoje (até a spec 001 ser implementada):** não há histórico; a meta atual vale também para os meses fechados, e um mês que estava ok pode virar "abaixo da meta" quando a meta sobe.
