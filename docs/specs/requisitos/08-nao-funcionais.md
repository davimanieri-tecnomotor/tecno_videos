# RNF · Requisitos não funcionais

### RNF-01 · Compatível com o app Flutter
**Situação:** Vigente · **Onde está:** `src/lib/db.ts`, `src/lib/status.ts`, `src/lib/tipos.ts`

Lê e grava os mesmos campos que o Flutter, com os mesmos textos de status, e aceita as variações que ele grava ("Editado", "aceito"). Campo novo é aditivo e opcional na leitura. Ver o [princípio 1](../principios.md#1-o-banco-é-compartilhado-com-o-app-flutter).

### RNF-02 · Segurança nas regras do banco
**Situação:** Vigente (regras propostas, ainda não publicadas) · **Onde está:** `firebase/firestore.rules`, `firebase/storage.rules`, `scripts/testar-regras.mjs`

Toda permissão de leitura e escrita está nas regras do Firestore e do Storage, com conta ativa obrigatória. `npm run testar:regras` cobre os papéis contra os emuladores, e o GitHub Actions roda esses testes em todo push (`.github/workflows/testes.yml`). Antes de publicar as regras, seguir o roteiro do README ("Antes de publicar").

### RNF-03 · Sem backend, publicado como site estático
**Situação:** Vigente · **Onde está:** `next.config.ts`, `.github/workflows/`

Exportação estática no GitHub Pages, sob o caminho `/tecno_videos`. Push na `main` publica, se os testes das regras de negócio passarem. Nenhuma funcionalidade pode depender de servidor próprio; o que precisar (ex.: apagar conta do Auth) fica fora ou vai para uma spec que discuta a alternativa.

### RNF-04 · Tempo real e consultas simples
**Situação:** Vigente · **Onde está:** `src/lib/hooks.ts`, `src/lib/consultas.ts`

Listas e documentos chegam por `onSnapshot` (mudam na tela sem recarregar). As consultas são só de igualdade num campo, com ordenação no cliente, para não exigir índice composto novo no projeto compartilhado.

### RNF-05 · Acessibilidade
**Situação:** Vigente · **Onde está:** `src/components/ui/`, `src/components/etapas.tsx`

- Status com cor, ícone e texto (nunca só cor).
- Contraste AA no texto; foco visível nos botões cortados (anel interno).
- Abas com setas do teclado; diálogo prende o foco e o devolve ao fechar.
- Gráfico com "Ver em tabela".

### RNF-06 · Celular do parceiro
**Situação:** Vigente · **Onde está:** `src/components/casca-parceiro.tsx`, `src/app/manifest.ts`, `public/sw.js`

- Campos com fonte de 16 px (o Safari dá zoom abaixo disso).
- Instalável como app (PWA). O service worker guarda só arquivos estáticos e ícones, nunca dados do Firebase; mudar `public/sw.js` exige trocar a `VERSAO`.
- Abas fixas respeitam a área segura do iPhone.

### RNF-07 · Uploads grandes
**Situação:** Vigente · **Onde está:** `src/lib/acoes.ts` (`subirArquivo`), `firebase/storage.rules`

Arquivos de até 2 GB sobem em partes, com progresso e cancelamento por arquivo. O limite é o mesmo na tela e nas regras do Storage.
