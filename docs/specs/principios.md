# Princípios do projeto

Valem para toda spec, plano e mudança de código. Uma spec que precise quebrar um princípio diz isso com todas as letras e justifica.

## 1. O banco é compartilhado com o app Flutter

O app FlutterFlow (outro repositório) continua em uso e grava no mesmo Firebase. Por isso:

- nomes de coleção e de campo e os textos de status ficam **exatamente** como o Flutter grava (`Pendente`, `Aceito`, `editando`, `editado`, `Recusado`; a leitura ignora maiúsculas);
- campo novo é só **aditivo**: o Flutter ignora, e o app novo funciona quando ele não existe (dado antigo ou gravado pelo Flutter);
- nada de migração que reescreva ou apague dado existente;
- toda regra que dependa de um campo novo diz o que acontece quando o Flutter mudar o dado sem preencher esse campo.

## 2. Sem backend

- Next.js com exportação estática, publicado no GitHub Pages. O Firebase roda no navegador.
- **A autorização de verdade são as regras do Firestore e do Storage** (`firebase/*.rules`). A interface só decide o que mostrar; nenhuma regra de negócio que proteja dado pode existir só na tela.
- Quando uma regra só puder ser garantida na interface, o requisito diz isso (ex.: ENV-05).
- As regras em `firebase/` são propostas e **ainda não foram publicadas**; o README diz como testar e publicar.

## 3. Cada regra mora num lugar só

| Assunto | Fonte única |
|---|---|
| Etapas do vídeo, prazos, frases | `src/lib/etapas.ts` |
| Status e transições | `src/lib/status.ts` |
| Papéis, áreas, termo | `src/lib/papeis.ts` |
| Meta mensal | `src/lib/metas.ts` |
| Gravação no banco | `src/lib/acoes.ts` |
| Leitura e conversão do banco | `src/lib/db.ts`, `src/lib/consultas.ts` |
| Arquivos do envio e reenvio | `src/lib/envio.ts` |
| Finalizar a edição (link e data) | `src/lib/entrega.ts` |
| Cupons (situação e validade) | `src/lib/cupons.ts` |
| Nomes repetidos nos catálogos | `src/lib/catalogos.ts` |

Tela não recalcula regra: importa daqui. Se a regra mudar, muda no módulo e no requisito, juntos.

## 4. O mesmo nome em todo lugar

As 5 etapas (1 Em análise, 2 Aprovado, 3 Em edição, 4 Pronto, 5 Publicado; Recusado à parte) têm o mesmo nome nas três áreas, nas notificações de tela e no CSV. Texto novo usa esses nomes.

## 5. Identidade Tecnomotor

- Cores só pelos tokens de `src/app/globals.css`; nenhuma cor solta.
- Status sempre com **cor, ícone de formato próprio e texto**. Verde só para sucesso total, âmbar para alerta, vermelho para falha real.
- Detalhes na seção Design do README.

## 6. Cada área no seu aparelho

- **Parceiro:** mobile first; no computador, a mesma coluna centralizada.
- **Admin e gestor:** desktop; abaixo de 1024 px, aviso com a opção de continuar.

## 7. Textos

- Português do Brasil, frases curtas, sem saudação e sem narrar a tela.
- Cada vídeo mostra o que acontece agora com ele; recusa sempre mostra o motivo.
- Erro diz o que fazer, não só que deu errado.

## 8. Privacidade

- Dado de um parceiro só é visto por ele e pela equipe (admin, gestor).
- Nenhum dado real em seed, teste ou print; o seed do emulador usa contas `@teste.local`.

## 9. Pronto quer dizer verificado

Antes de dar uma tarefa por terminada:

- `npm test` passando, com caso novo para cada regra criada ou mudada em `src/lib` (o ID do requisito no nome do caso);
- `npm run lint` e `npx tsc --noEmit` sem erros;
- `NEXT_PUBLIC_BASE_PATH=/tecno_videos npm run build` passando;
- `npm run testar:regras` quando mexer em `firebase/*.rules` ou no que elas protegem;
- o fluxo afetado passado à mão no emulador (`npm run emuladores` + `npm run dev:emulador`), com o papel de quem usa;
- os critérios de aceite da spec conferidos um por um.
