# 001 · Histórico de meta

**Situação:** Concluída em 05/12/2026. Regras aprovadas em 05/12/2026; os detalhes de tela foram aprovados junto com o pedido de implementação.
**Regras:** cria MET-06 (Vigente); muda o cálculo de MET-04 e MET-05.
**Decisões:** D-04, D-05, D-09.

## Problema

Hoje a ficha guarda só a meta atual. Quando o admin muda a meta, a meta nova passa a valer também para os meses que já fecharam: um parceiro que bateu 4 de 4 em outubro aparece "abaixo da meta" em outubro se a meta subir para 6 em dezembro. O passado do parceiro muda sem ele ter feito nada.

## O que muda

### Regras

1. **Cada mudança de meta fica registrada.** Quando o admin salva a ficha com uma meta diferente da atual, o app grava uma entrada no histórico com a meta anterior, a meta nova, quando e quem mudou.
2. **A meta nova vale já no mês da mudança.** O mês em que a meta foi mudada passa a ser cobrado com a meta nova.
3. **Meta de cada mês:**
   - **Mês corrente:** a meta atual da ficha.
   - **Mês fechado:** a meta nova da última mudança feita até o fim daquele mês. Se nenhuma mudança aconteceu até o fim do mês, vale a meta anterior da primeira mudança registrada. Sem nenhuma mudança registrada, vale a meta atual (como hoje).
4. **Mês com meta zero não é cobrado.** Se a meta de um mês fechado for 0 (ou vazia), aquele mês não aparece como abaixo da meta.
5. **Mudança feita pelo app Flutter.** O Flutter muda a meta sem registrar histórico. Se a meta atual da ficha for diferente da meta nova da última entrada do histórico, o app novo considera que a mudança aconteceu no mês corrente: os meses fechados seguem o histórico e o mês corrente usa a meta atual. A mudança feita pelo Flutter não aparece na lista de mudanças.
6. O resto das regras de meta continua igual: o que conta (MET-02), mês corrente só como progresso (MET-03), meses cobrados desde o mês seguinte ao cadastro e sem compensação (MET-04), atrasado = último mês fechado abaixo da meta (MET-05).

### Telas

- **Ficha do parceiro (admin), aba Vídeos e metas:**
  - os meses abaixo da meta mostram "n de m" com a meta daquele mês, mesmo quando a meta atual é 0;
  - lista "Mudanças de meta", da mais recente para a mais antiga: "3 vídeos → 4 vídeos", com data, hora e quem mudou. Quando a meta atual não bate com a última entrada (mudança feita pelo Flutter), aparece no topo "Agora: N vídeos · Mudada fora deste app, sem data registrada. Vale a partir deste mês." Sem histórico: "Nenhuma mudança registrada. A meta atual vale para todos os meses."
- **Campo Meta na ficha** (só na ficha de quem já existe, não no cadastro novo): ajuda "0 = sem meta. A meta nova já vale para este mês; os meses fechados continuam com a meta de cada um."
- **Parceiro (Início e Vídeos)** e **painel do admin ("Abaixo da meta em <mês>")**: os números "n de m" usam a meta de cada mês. Na aba Vídeos do parceiro, a nota embaixo diz "Cada mês vale com a meta que tinha."
- **Gráfico de envios** (ficha e Vídeos do parceiro): a linha tracejada acompanha a meta de cada mês, em degrau quando ela mudou, e não passa pelos meses anteriores ao do cadastro. O rótulo "Meta N" fica só na ponta direita (meta do mês corrente), para não cobrir os números das barras; quando houve mudança no período, uma linha embaixo resume: "Meta mês a mês: 3 até set/2026 · 4 desde out/2026". "Ver em tabela" ganha a coluna Meta.

## Critérios de aceite

Hoje é 15/12/2026 nos exemplos. O parceiro foi cadastrado em 20/08/2026 (setembro é o primeiro mês cobrado) e tinha meta 4.

1. **Dado** o admin muda a meta de 4 para 6 em 15/12/2026, **então** setembro, outubro e novembro continuam cobrados com 4, e dezembro mostra o progresso contra 6.
2. **Dado** o caso 1, **quando** chega janeiro de 2027, **então** dezembro é cobrado com 6.
3. **Dado** duas mudanças em novembro (4 → 6 em 03/11 e 6 → 5 em 20/11), **então** novembro é cobrado com 5 e outubro com 4.
4. **Dado** a meta muda de 4 para 0 em 10/11, **então** novembro não é cobrado e outubro continua cobrado com 4.
5. **Dado** um parceiro sem meta (0) que passa a ter meta 4 em 10/11, **então** outubro não é cobrado e novembro é cobrado com 4.
6. **Dado** um parceiro sem nenhuma mudança registrada, **então** tudo funciona como hoje: a meta atual vale para todos os meses.
7. **Dado** o histórico termina em 6 e alguém muda a meta para 8 pelo app Flutter, **então** os meses fechados seguem o histórico (6 depois da última mudança registrada) e dezembro usa 8.
8. **Dado** o admin salva a ficha sem mudar a meta, **então** nenhuma entrada é gravada no histórico.
9. **Dado** um parceiro logado, **quando** tenta gravar no próprio histórico de meta, **então** as regras do Firestore recusam.
10. **Dado** um vídeo de outubro recusado depois da mudança de meta, **então** ele sai da conta de outubro, que continua comparada com a meta de outubro.

## Fora do escopo

- Editar ou apagar entradas do histórico: corrigir uma meta errada é fazer outra mudança.
- Escolher a partir de qual mês a meta vale: vale sempre no mês corrente (D-05).
- Recuperar mudanças antigas, feitas antes desta funcionalidade ou pelo Flutter.
- Mudar o app Flutter.

## Limites conhecidos

- Não deu para conferir no app FlutterFlow se a ficha é salva com `set` sem merge. Se for, uma gravação pelo Flutter apaga o histórico, e o app volta a usar a meta atual para todos os meses (critério 6) até a próxima mudança feita aqui.
- A hora da mudança vem do relógio do computador do admin (ver o plano).

## Perguntas

Nenhuma pendente.
