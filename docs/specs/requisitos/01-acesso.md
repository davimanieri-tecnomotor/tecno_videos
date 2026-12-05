# ACE · Acesso, papéis e contas

### ACE-01 · Cada papel vê só as suas áreas
**Situação:** Vigente · **Onde está:** `src/lib/papeis.ts`, `firebase/firestore.rules`

O papel vem de `User/{uid}.nivel_acesso` e define as áreas (tabela em [`dominio.md`](../dominio.md#papéis-e-áreas)). A leitura ignora maiúsculas e acentos ("usuario" = "Usuário"). Depois do login, cada papel cai na sua página inicial.

- **Dado** um gestor, **quando** ele abre `/admin`, **então** não vê a área do admin.
- **Dado** a conta Teste, **quando** entra, **então** cai no painel do admin e pode trocar para Edição e Parceiro pela barra superior.

### ACE-02 · Papel desconhecido não tem acesso
**Situação:** Vigente · **Onde está:** `src/lib/papeis.ts` (`papel`), `src/components/area-logada.tsx`

`nivel_acesso` vazio ou com texto desconhecido vale como "Possível parceiro": a pessoa entra, mas vê "Acesso ainda não liberado" até o admin trocar o papel.

- **Dado** uma conta com `nivel_acesso: "Possível parceiro"`, **quando** faz login, **então** vê a tela "Acesso ainda não liberado" e nenhuma área.

### ACE-03 · Conta desativada não entra
**Situação:** Vigente · **Onde está:** `src/components/area-logada.tsx`, `firebase/firestore.rules` (`ativo()`)

`status: false` bloqueia o uso: a pessoa vê "Conta desativada" e as regras do banco negam leitura e escrita como se não estivesse logada. Usuário **nunca é apagado**, só desativado (as regras proíbem apagar `User`).

- **Dado** um parceiro desativado, **quando** faz login, **então** vê "Conta desativada" e não consegue ler os próprios vídeos.

### ACE-04 · Só o admin cria contas
**Situação:** Vigente · **Onde está:** `src/lib/acoes.ts` (`criarUsuario`), `src/app/(app)/admin/usuarios/novo-usuario.tsx`

Não existe autocadastro. O admin cria a conta com e-mail e dados da ficha; o Auth recebe uma senha aleatória que ninguém vê e a pessoa recebe um e-mail para definir a própria senha. O aviso por WhatsApp nunca leva senha.

- **Dado** o admin criando "carla@oficina.com", **quando** salva, **então** a conta aparece na lista e a Carla recebe o e-mail de definir senha.
- **Dado** que o e-mail de convite falhou, **então** a conta continua criada e o admin vê o aviso para a pessoa usar "Esqueci minha senha" no login. O link do convite vence; depois disso, vale o mesmo caminho.

### ACE-05 · Termo de imagem obrigatório para o parceiro
**Situação:** Vigente · **Onde está:** `src/lib/papeis.ts` (`exigeTermo`, `VERSAO_TERMO`, `TEXTO_TERMO`)

Quem tem área de parceiro (Usuário, Teste) precisa aceitar o termo de uso de imagem antes de usar o app. O aceite grava data e versão. Aceite antigo sem versão (do Flutter) vale como versão 1. Trocar o texto do termo exige subir `VERSAO_TERMO`, o que pede o aceite de novo a todos.

- **Dado** um parceiro que nunca aceitou, **quando** entra, **então** vê o termo e só segue depois de "Li e aceito o termo".

### ACE-06 · A pessoa muda só o próprio perfil
**Situação:** Vigente · **Onde está:** `firebase/firestore.rules` (`match /User`), `src/app/(app)/conta/page.tsx`

Em Minha conta a pessoa muda nome, telefone, foto e senha. Papel, meta, contrato e situação só o admin muda. E-mail só pelo Firebase Console (Authentication).

### ACE-07 · Área da equipe é para computador
**Situação:** Vigente · **Onde está:** `src/components/casca-equipe.tsx`

Abaixo de 1024 px, admin e gestor veem "Esta área foi feita para o computador", com "Continuar mesmo assim" para uma aprovação urgente pelo celular. A escolha vale até fechar a aba.
