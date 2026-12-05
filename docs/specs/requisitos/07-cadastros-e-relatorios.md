# CAD · Cadastros e relatórios

### CAD-01 · Catálogos ligados por nome
**Situação:** Vigente · **Onde está:** `src/lib/catalogos.ts` (`nomeJaExiste`), `src/components/cadastros.tsx`, `src/app/(app)/admin/configuracoes/page.tsx`

Especialidades, tipos de usuário, regiões de atuação e categorias de vídeo são listas de nomes. A ficha e o vídeo gravam o **nome** (não um id), por compatibilidade com o Flutter. Por isso:

- não se cadastra nome repetido, sem diferenciar maiúsculas e acentos ("Diagnóstico" = "diagnostico");
- excluir avisa quantos registros usam o nome; eles continuam com o nome gravado, mas a opção some das listas.

- **Dado** a categoria "Diagnóstico" em 7 vídeos, **quando** o admin exclui, **então** a confirmação diz que está em 7 registros.

### CAD-02 · Quem mantém cada catálogo
**Situação:** Vigente · **Onde está:** `firebase/firestore.rules`

O admin mantém todos os catálogos (Cadastros) e os de produtos. O gestor mantém também as categorias de vídeo (Categorias). Qualquer conta ativa lê os catálogos.

### CAD-03 · Produtos e produtos de cupom
**Situação:** Vigente · **Onde está:** `src/components/cadastros.tsx`

- **Produto dado:** nome e valor obrigatórios; código e estoque de origem opcionais.
- **Produto de cupom:** nome, valor e meta de vendas (maior que zero) obrigatórios; código opcional. Recebe um código de ligação único (`id_custom`) que os cupons usam.
- Excluir avisa quantos parceiros ou cupons usam o produto.

### CAD-04 · Exportação CSV
**Situação:** Vigente · **Onde está:** `src/lib/csv.ts`, `src/app/(app)/admin/videos/lista-videos.tsx`, `src/app/(app)/gestor/quadro.tsx`

- O admin exporta os vídeos do filtro atual (aba e busca); o gestor exporta todos.
- Separador `;` e BOM, para o Excel em português abrir direto.
- A coluna de status usa o nome da etapa em caixa alta, separando PRONTO de PUBLICADO.

### CAD-05 · Usuários
**Situação:** Vigente · **Onde está:** `src/app/(app)/admin/usuarios/`

A lista mostra os ativos por padrão, com busca por nome ou e-mail e filtros por perfil e situação. A ficha tem as abas Dados, Vídeos e metas, Relatório e Sugestões. Desativar fica na ficha (ACE-03).
