# Especificações (SDD)

O TecVideos segue desenvolvimento guiado por especificação: **o que o app deve fazer está escrito aqui, e o código implementa o que está escrito.** Mudança de regra de negócio começa por esta pasta, não pelo código.

## O que tem aqui

| Arquivo | Para quê |
|---|---|
| [`principios.md`](principios.md) | Regras do projeto que valem para qualquer mudança (banco compartilhado com o Flutter, sem backend, identidade visual, verificação) |
| [`dominio.md`](dominio.md) | Glossário, papéis, coleções do Firestore e pastas do Storage |
| [`requisitos/`](requisitos/) | Regras de negócio vigentes, numeradas por área, com critério de aceite e onde estão no código |
| [`decisoes.md`](decisoes.md) | Registro das decisões de negócio: o que foi decidido, quando e o que ficou em aberto |
| [`funcionalidades/`](funcionalidades/) | Uma pasta por mudança: `spec.md` → `plano.md` → `tarefas.md` |
| [`_modelos/`](_modelos/) | Modelos em branco para começar uma funcionalidade nova |

### Áreas dos requisitos

| Prefixo | Arquivo | Assunto |
|---|---|---|
| ACE | [`01-acesso.md`](requisitos/01-acesso.md) | Papéis, contas, termo de imagem |
| VID | [`02-fluxo-do-video.md`](requisitos/02-fluxo-do-video.md) | As 5 etapas, transições, recusa, entrega |
| ENV | [`03-envio.md`](requisitos/03-envio.md) | Envio, arquivos, reenvio |
| MET | [`04-metas.md`](requisitos/04-metas.md) | Meta mensal e atraso |
| PAU | [`05-pautas.md`](requisitos/05-pautas.md) | Pautas sugeridas ao parceiro |
| BEN | [`06-beneficios.md`](requisitos/06-beneficios.md) | Contrato, produtos, cupons, valores, compromissos, redes |
| CAD | [`07-cadastros-e-relatorios.md`](requisitos/07-cadastros-e-relatorios.md) | Catálogos e exportação CSV |
| RNF | [`08-nao-funcionais.md`](requisitos/08-nao-funcionais.md) | Compatibilidade, segurança, acessibilidade, publicação |

## Fluxo de uma mudança

1. **Especificar.** Copie `_modelos/` para `funcionalidades/NNN-nome-curto/` e preencha o `spec.md`: o problema, as regras novas ou alteradas (com os IDs), os critérios de aceite e o que fica de fora. Dúvida de negócio vai para a seção "Perguntas" e só sai de lá respondida por quem decide.
2. **Revisar.** A spec muda de `Rascunho` para `Aprovada` quando o responsável pelo negócio concorda. Sem spec aprovada, não se implementa.
3. **Planejar.** O `plano.md` diz como: arquivos, dados novos, regras do Firestore, compatibilidade com o Flutter, riscos.
4. **Quebrar em tarefas.** O `tarefas.md` é uma lista de passos pequenos, cada um com a verificação que prova que terminou.
5. **Implementar** seguindo as tarefas, com um teste para cada critério de aceite que dá para conferir sem tela. Se a implementação mostrar que a spec estava errada, volte e corrija a spec antes de seguir.
6. **Fechar.** Atualize os requisitos em `requisitos/` (a regra passa a `Vigente`), registre a decisão em `decisoes.md` se houver, e marque a spec como `Concluída`.

**Não precisa de spec:** correção de texto, bug que não muda regra, ajuste visual dentro do design já documentado no README. Nesses casos, se o código contrariar um requisito, quem está certo é o requisito.

## Convenções

- **IDs** com o prefixo da área e dois dígitos (`VID-03`). Um ID nunca é reaproveitado: regra que deixa de valer fica marcada como `Revogada`, com o motivo.
- **Situação** de cada regra:
  - `Vigente`: o app faz assim hoje.
  - `Planejada`: aprovada numa spec, ainda não implementada.
  - `Em aberto`: depende de uma decisão de negócio; o app tem um comportamento provisório, descrito na regra.
  - `Revogada`: não vale mais.
- **Critério de aceite** no formato *Dado / Quando / Então*, com um exemplo concreto quando houver número ou data.
- **Onde está** aponta o arquivo que implementa a regra (`src/lib/metas.ts`), para quem for mudar saber por onde começar.
- **Teste:** a regra que tem lógica em `src/lib` tem casos em `src/lib/<módulo>.test.ts`, com o ID no nome (`describe("MET-04 · quais meses são cobrados")`). Para achar os testes de uma regra, procure o ID. `npm test` roda todos em poucos segundos, sem emulador; o GitHub Actions roda os testes, o lint, o build e as regras do Firebase em todo push, e a `main` só publica com os testes passando.
- Funcionalidades numeradas em ordem (`001`, `002`…), com nome curto em português e sem acento no nome da pasta.

## Funcionalidades

| Nº | Nome | Situação |
|---|---|---|
| 001 | [Histórico de meta](funcionalidades/001-historico-de-meta/spec.md) | Concluída em 05/12/2026 |

## Em aberto

- **BEN-07:** cupom que bate a meta de vendas depois da validade conta como "Meta atingida"? Fica como está até decidir ([decisões](decisoes.md)).
- **ENV-05:** o limite de um reenvio só é garantido pela interface; as regras do Firestore não impedem um segundo reenvio.
