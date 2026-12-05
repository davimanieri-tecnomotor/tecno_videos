<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Especificações (SDD)

Este projeto segue desenvolvimento guiado por especificação. Antes de mudar comportamento, leia `docs/specs/README.md`.

- Regras de negócio vigentes: `docs/specs/requisitos/` (IDs como `VID-03`). O código deve obedecer a elas; se divergir, o requisito vence ou a divergência é levada a quem decide.
- Mudança de regra de negócio só com uma spec aprovada em `docs/specs/funcionalidades/NNN-nome/` (spec → plano → tarefas). Dúvida de negócio é perguntada, nunca presumida.
- Ao terminar, atualize os requisitos afetados, `docs/specs/decisoes.md` e a situação da spec.
- Princípios que valem sempre (banco compartilhado com o Flutter, sem backend, verificação): `docs/specs/principios.md`.
- Regra de negócio fica em `src/lib` e tem teste em `src/lib/<módulo>.test.ts` com o ID do requisito no nome do caso. Rode `npm test` antes de terminar; o CI roda testes, lint, build e as regras do Firebase em todo push.
