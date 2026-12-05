# 001 · Histórico de meta · Plano

Como implementar a [spec](spec.md). Nada aqui muda regra de negócio; se o plano esbarrar numa dúvida de regra, ela volta para a spec.

## Dados

Campo novo, aditivo, no documento `User/{uid}`:

```ts
historico_meta: {
  de: number;      // meta antes da mudança (0 = sem meta)
  para: number;    // meta depois da mudança
  em: Timestamp;   // quando mudou (hora do cliente: serverTimestamp() não é aceito dentro de array)
  por: string;     // uid de quem mudou
}[]
```

- Gravado com `arrayUnion` no mesmo `updateDoc` da ficha, só quando `meta` muda.
- Ausente ou vazio = nenhuma mudança registrada (dado antigo ou do Flutter).
- O Flutter ignora o campo; ao regravar a ficha, o Flutter faz `update` parcial e não apaga o campo. Não deu para conferir no app FlutterFlow (fica fora deste repositório) se a ficha é salva com `set` sem merge, o que apagaria o histórico; ficou registrado na spec como limite conhecido.

## Código

| Arquivo | Mudança |
|---|---|
| `src/lib/tipos.ts` | `interface MudancaMeta { de; para; em: Date; por }` e `Usuario.historico_meta: MudancaMeta[]` (entrada sem `em` é descartada na leitura) |
| `src/lib/db.ts` | Converter `historico_meta` (lista vazia quando faltar; descartar entradas sem `em` ou com número inválido; ordenar por `em`) |
| `src/lib/metas.ts` | `metaDoMes(u, mes, agora = new Date())` com as regras 3 a 5 da spec. `progressoDoMes`, `mesesFechadosCobrados`/`mesesAbaixoDaMeta` e `estaAtrasado` passam a usar `metaDoMes`; mês com meta 0 sai da cobrança. `temMeta(u)` continua significando "tem meta agora" |
| `src/lib/acoes.ts` | `salvarFicha(u, campos, porUid)`: se `campos.meta !== u.meta`, acrescenta `{ de: u.meta > 0 ? u.meta : 0, para: campos.meta, em: Timestamp.now(), por: porUid }` |
| `src/app/(app)/admin/usuarios/ficha/ficha-usuario.tsx` | Passar o uid do admin para `salvarFicha`; lista "Mudanças de meta" na aba Vídeos e metas |
| `src/components/campos-usuario.tsx` | Ajuda do campo Meta, só na ficha de quem já existe (`edicao`) |
| `src/components/grafico-mensal.tsx` | Cada ponto traz a sua `meta` (o prop `meta` único saiu); linha em degrau; rótulo só na ponta direita e legenda "Meta mês a mês"; coluna Meta em "Ver em tabela" |
| Telas que passavam `meta={u.meta}` ao gráfico (ficha, Vídeos do parceiro) | Passar a meta de cada mês com `metasDosMeses` (em `metas.ts`), que deixa sem meta os meses anteriores ao do cadastro |
| `scripts/seed-emulador.mjs` | Paulo Parceiro com uma mudança registrada (3 → 4 há dois meses) e Carla Mecânica com o caso "mudada pelo Flutter" (histórico termina em 3, meta atual 2) |
| `scripts/testar-regras.mjs` | Caso "Parceiro grava no próprio histórico de meta" → negado; "Admin grava histórico de meta" → permitido |

### `metaDoMes`, em pseudocódigo

```
se mes é o mês corrente: devolve u.meta (≤ 0 vira 0)
fim = fim do mês
mudancas = u.historico_meta ordenado por em
ultimaAteFim = última de mudancas com em ≤ fim
se existe ultimaAteFim: devolve ultimaAteFim.para
se mudancas não está vazio: devolve mudancas[0].de
devolve u.meta (≤ 0 vira 0)
```

A regra 5 (mudança do Flutter) sai de graça: o mês corrente sempre lê `u.meta`, e os meses fechados só leem o histórico.

## Regras do Firestore

Não mudam. O admin já pode atualizar `User`; a própria pessoa só muda os campos da lista `soMuda` (perfil, termo, último acesso), que não inclui `historico_meta` nem `meta`. Os dois casos novos em `testar:regras` provam isso.

## Riscos

- **Relógio do computador do admin** define o `em`. Um relógio muito errado pode jogar a mudança para outro mês. Aceito: o mesmo já vale para o histórico de status.
- **Ficha salva pelo Flutter com `set`** apagaria o histórico (ver Dados). Se acontecer, o app cai no caso "sem histórico" (critério 6) e não quebra.
- **Desempenho:** o histórico de um parceiro tem poucas entradas; o cálculo por mês é local e barato.

## Verificação

- Testes de unidade de `metaDoMes` não existem no projeto; conferir os 10 critérios da spec no emulador, com datas do seed, e registrar o resultado nas tarefas.
- `npm run lint`, `npx tsc --noEmit`, build com `NEXT_PUBLIC_BASE_PATH=/tecno_videos`, `npm run testar:regras`.
- Prints: ficha (aba Vídeos e metas) a 1440 × 900, Início e Vídeos do parceiro a 390 × 844.
