# VID · Fluxo do vídeo

### VID-01 · As 5 etapas
**Situação:** Vigente · **Onde está:** `src/lib/etapas.ts`

A etapa é derivada do status gravado e, no fim, da data de publicação. O banco não guarda a etapa.

| Etapa | Regra | Quem age |
|---|---|---|
| 1 · Em análise | `status` Pendente | admin aprova ou recusa |
| 2 · Aprovado | `status` Aceito | fila do gestor |
| 3 · Em edição | `status` editando | gestor |
| 4 · Pronto | `status` editado e data de publicação no futuro ou vazia | ninguém: espera a data |
| 5 · Publicado | `status` editado e data de publicação já passada | — |
| Recusado | `status` Recusado | o parceiro vê o motivo e pode reenviar (ENV-05) |
| Status desconhecido | qualquer outro texto | admin corrige |

O mesmo nome aparece nas três áreas e no CSV.

### VID-02 · Quem leva o vídeo de uma etapa a outra
**Situação:** Vigente · **Onde está:** `src/lib/status.ts` (`TRANSICOES`), `firebase/firestore.rules` (`match /Video`)

| De | Para | Quem |
|---|---|---|
| Em análise | Aprovado | admin |
| Em análise | Recusado | admin |
| Aprovado | Em edição | gestor |
| Aprovado | Recusado | gestor |
| Em edição | Pronto (finalizar) | gestor |
| Em edição | Recusado | gestor |

Não há volta de etapa pela interface. O gestor só pode mudar os campos da edição (status, datas da edição e entrega, link, rede, data de publicação, categoria, motivo, histórico).

- **Dado** um vídeo Pronto, **quando** o gestor abre o diálogo, **então** não há ação, só Fechar.

### VID-03 · Recusa sempre tem motivo
**Situação:** Vigente (confirmada em 05/12/2026) · **Onde está:** `src/lib/status.ts` (`motivoRecusaValido`), `src/components/dialogo-recusa.tsx`, `src/lib/acoes.ts` (`recusarVideo`)

Recusar exige um motivo de pelo menos 5 caracteres, que o parceiro vê na aba Vídeos. O admin recusa em Em análise; o gestor recusa em Aprovado ou Em edição. A recusa do admin grava quem decidiu e quando (`aprovado_por`, `data_aprovacao`).

- **Dado** o motivo "ruim", **então** o botão Recusar fica desabilitado.
- **Dado** um vídeo recusado pelo gestor em Em edição, **quando** o parceiro abre Vídeos, **então** vê "Recusado" com o motivo e o botão de reenvio.

### VID-04 · Aprovar leva as observações para a edição
**Situação:** Vigente · **Onde está:** `src/components/dialogo-video-admin.tsx`, `src/lib/acoes.ts` (`aprovarVideo`)

Ao aprovar, o admin pode ajustar as observações (começam com o que o parceiro escreveu). Elas seguem com o vídeo para o gestor. Aprovar não pede confirmação; recusar e excluir pedem.

### VID-05 · Começar a edição pede confirmação
**Situação:** Vigente · **Onde está:** `src/app/(app)/gestor/quadro.tsx`

"Começar edição" pede confirmação, porque o parceiro passa a ver o vídeo como Em edição. Grava `data_edicao`.

### VID-06 · Finalizar a edição
**Situação:** Vigente · **Onde está:** `src/lib/entrega.ts`, `src/app/(app)/gestor/quadro.tsx` (`FormularioEntrega`), `src/lib/acoes.ts` (`finalizarEdicao`)

O gestor informa:

| Campo | Regra |
|---|---|
| Link do vídeo pronto | obrigatório, começando com `http://` ou `https://` |
| Rede social | obrigatória: Instagram, TikTok ou Youtube |
| Data de publicação | obrigatória, com hora, até 1 ano a partir de hoje (pode ser no passado) |
| Categorias | opcionais, do catálogo de categorias |

Ao finalizar, `link` passa a ter só o link final (como o Flutter espera) e os brutos continuam em `arquivos_brutos`; nada é apagado.

- **Dado** a data 10/12/2026 com hoje em 05/12/2026, **quando** finaliza, **então** o vídeo fica Pronto e a mensagem diz "Fica como Pronto até 10/12, quando passa a Publicado".
- **Dado** a data 01/12/2026, **então** o formulário avisa "A data já passou: o vídeo aparece como Publicado" e, ao finalizar, o vídeo já aparece como Publicado.

### VID-07 · Pronto vira Publicado sozinho na data
**Situação:** Vigente (confirmada em 05/12/2026) · **Onde está:** `src/lib/etapas.ts` (`lancado`)

Não há confirmação de que o vídeo foi postado: quando a data de publicação passa, o vídeo aparece como Publicado em todas as áreas. Vídeo editado sem data fica em Pronto, com a tag "Sem data" no quadro.

### VID-08 · Alerta de espera por etapa
**Situação:** Vigente (confirmada em 05/12/2026) · **Onde está:** `src/lib/etapas.ts` (`LIMITE_DIAS`, `espera`)

Os dias contam desde a entrada na etapa. Acima do limite, o vídeo ganha a tag âmbar "N dias"; abaixo, só o número de dias em texto ("hoje" no dia da entrada).

| Etapa | Limite |
|---|---|
| Em análise | 3 dias |
| Aprovado | 14 dias |
| Em edição | 14 dias |

- **Dado** um vídeo aprovado em 16/11 e hoje 05/12/2026 (19 dias), **então** o quadro mostra a tag "19 dias".

### VID-09 · Toda mudança fica no histórico
**Situação:** Vigente · **Onde está:** `src/lib/acoes.ts` (`evento`)

Cada transição grava em `historico_status` um evento com etapa de origem, etapa nova, quem fez, quando e o motivo (na recusa). O detalhe do vídeo mostra o histórico recolhido. Vídeo antigo do Flutter não tem histórico: o detalhe usa as datas que existirem.

### VID-10 · Filas começam pelo mais antigo
**Situação:** Vigente · **Onde está:** `src/app/(app)/admin/videos/lista-videos.tsx`, `src/app/(app)/gestor/quadro.tsx`

Em análise, Aprovado e Em edição são filas: o que espera há mais tempo aparece primeiro. Pronto e Publicado mostram o mais recente primeiro. O quadro do gestor mostra os 15 publicados mais recentes, com "Ver todos".

### VID-11 · Exclusão é só do admin
**Situação:** Vigente · **Onde está:** `src/components/dialogo-video-admin.tsx`, `src/lib/acoes.ts` (`excluirVideo`, `removerArquivoDoVideo`)

O admin pode excluir um vídeo em qualquer etapa (com confirmação), o que apaga também os brutos registrados. Pode também apagar um arquivo bruto só, mantendo o vídeo. Ninguém mais exclui.
