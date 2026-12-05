# Tecnomotor Vídeos (Next.js)

Reescrita em Next.js do app Flutter **TecVideos** (repositório `tec_videos`), com a identidade visual da Tecnomotor. Parceiros enviam vídeos, o administrador aprova, o gestor de vídeos edita e entrega, e o administrador acompanha metas, benefícios e cupons de cada parceiro.

- Usa o **mesmo Firebase do app Flutter** (`texstetsadf-gs1r7g`), com as mesmas coleções e campos. Os dois apps podem rodar juntos sobre o mesmo banco.
- O comportamento do app antigo, os bugs e as decisões em aberto estão no mapa funcional do Flutter (`docs/MAPA-FLUTTER.md`), que fica **fora do repositório**, com a equipe. Os códigos citados no código-fonte (`F6`, `B-W4`…) remetem a esse mapa.
- **As regras de segurança novas estão só no repositório.** Não foram publicadas na produção. Veja [Regras de segurança](#regras-de-segurança-propostas).
- O app Flutter continua na branch `flutter` deste repositório.
- Site publicado: https://davimanieri-tecnomotor.github.io/tecno_videos/ (veja [Publicação](#publicação-github-pages)).

## Requisitos

| O quê | Versão | Para quê |
|---|---|---|
| Node.js | 20.9 ou mais novo (exigência do Next 16) | app e scripts |
| Firebase CLI (`npm i -g firebase-tools`) | 15 | emuladores |
| Java | 21 ou mais novo (o Firebase CLI 15 recusa o 17) | emuladores do Firestore e do Storage |

## Rodar localmente (emuladores, sem tocar a produção)

Use três terminais. No Windows (PowerShell), aponte `JAVA_HOME` para um Java 21+ só nessa sessão. O caminho abaixo é o JBR do Android Studio, que é Java 21. **[SUPOSIÇÃO]** Ele está instalado nesse lugar na sua máquina; confira com `& "$env:JAVA_HOME\bin\java" -version`.

```powershell
$env:JAVA_HOME = "$env:LOCALAPPDATA\Programs\Android Studio\jbr"; $env:Path = "$env:JAVA_HOME\bin;$env:Path"; npm run emuladores
```

```powershell
npm run seed
```

```powershell
npm run dev:emulador
```

Depois abra http://localhost:3000. A tela de login mostra "Ambiente de teste" quando o app está ligado aos emuladores. A interface dos emuladores fica em http://127.0.0.1:4000.

O `npm run seed` apaga tudo nos emuladores e cria as contas abaixo, com vídeos em várias etapas, sugestões, cupons, receitas e métricas de rede. A senha de todas está em `scripts/emulador-comum.mjs` e só existe nos emuladores.

| Conta | Perfil | Para testar |
|---|---|---|
| `admin@teste.local` | Administrador | painel, aprovação, usuários, cadastros |
| `gestor@teste.local` | Gestor de vídeos | quadro de edição e entrega |
| `parceiro@teste.local` | Usuário | parceiro com meta atrasada, cupons, relatório completo |
| `carla@teste.local` | Usuário | outra parceira (isolamento entre parceiros) |
| `novo@teste.local` | Usuário | termo de imagem ainda não aceito |
| `teste@teste.local` | Teste | conta de QA, entra nas três áreas |
| `prospect@teste.local` | Possível parceiro | acesso ainda não liberado |
| `bloqueado@teste.local` | Usuário, desativada | conta desativada |

**Java e a pasta temporária.** Em algumas máquinas Windows o emulador do Firestore cai com "Unable to establish loopback connection". O Java não consegue criar os sockets locais na pasta temporária do usuário. Por isso `npm run emuladores` (`scripts/emuladores.mjs`) cria esses sockets em `.firebase/jt`, dentro do projeto (ignorada pelo git), via `JAVA_TOOL_OPTIONS`. O emulador do Storage escreve então o aviso `Unexpected rules runtime error: Picked up JAVA_TOOL_OPTIONS…`, que é inofensivo: as regras do Storage continuam sendo avaliadas (o `npm run testar:regras` confere).

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | App em modo de desenvolvimento ligado à **produção** (veja abaixo) |
| `npm run dev:emulador` | App ligado aos emuladores (`NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true`) |
| `npm run emuladores` | Sobe Auth (9099), Firestore (8080) e Storage (9199) no projeto `demo-tecvideos` |
| `npm run seed` | Recria os dados de teste nos emuladores |
| `npm run testar:regras` | Confere as regras propostas nos emuladores: 43 casos por perfil, permitido ou negado |
| `npm run build` | Gera o site estático em `out/`, o mesmo que vai para o GitHub Pages. Não há `npm start`: para conferir o build, sirva `out/` com qualquer servidor estático |
| `npm run lint` | ESLint |

Os scripts de emulador recusam rodar em projeto que não seja `demo-*`.

## Rodar contra a produção

`npm run dev` (ou o build) usa a configuração web do projeto `texstetsadf-gs1r7g`, escrita em `src/lib/firebase.ts`. A configuração web do Firebase é pública por natureza; quem protege os dados são as regras. Com o app ligado à produção, **tudo o que você fizer grava dados reais**.

**[SUPOSIÇÃO]** Ninguém conferiu no console quais regras estão publicadas hoje na produção. Para verificar, abra Firebase Console → Firestore → Regras (e Storage → Regras). O app novo foi feito para funcionar tanto com as regras de hoje quanto com as regras propostas abaixo.

## Publicação (GitHub Pages)

O site é **estático** (`output: "export"` em `next.config.ts`): toda a lógica roda no navegador, com o Firebase, sem servidor. O workflow `.github/workflows/pages.yml` gera e publica o site a cada push na `main`. **O site publicado usa a produção do Firebase.**

- **Pré-requisito, uma vez só:** em Settings → Pages do repositório, Source = **GitHub Actions**.
- No Pages de projeto o site mora em `/tecno_videos`. O workflow passa esse caminho em `NEXT_PUBLIC_BASE_PATH`; sem a variável, o build serve na raiz (o `npm run dev` continua em http://localhost:3000).
- Por ser estático, não há rota dinâmica nem recurso de servidor do Next (Cache Components, Server Actions, proxy). A ficha do usuário é `/admin/usuarios/ficha/?id=<uid>`.
- `next/link` e o `router` já somam o subcaminho. Caminho escrito à mão fora deles (imagem em `<img>`, `window.location`, manifesto, service worker) passa por `comBase()` de `src/lib/caminho.ts`.
- `trailingSlash: true`: as rotas terminam em barra (`/admin/`), e o Pages serve cada uma como `pasta/index.html`.
- Gerar localmente igual ao Pages, no PowerShell: `$env:NEXT_PUBLIC_BASE_PATH="/tecno_videos"; npm run build`. No Git Bash o MSYS troca `/tecno_videos` por um caminho do Windows (`C:/Program Files/Git/tecno_videos`); use o PowerShell ou `MSYS_NO_PATHCONV=1`.
- **[SUPOSIÇÃO]** O login funciona a partir de `davimanieri-tecnomotor.github.io` sem mexer no Firebase: o login por e-mail e senha não depende da lista de domínios autorizados, e o app não manda URL de retorno no e-mail de senha. Se a chave web tiver restrição de site (Google Cloud → Credenciais), o domínio precisa entrar nela. Para verificar, entre no site publicado.

## Instalar como app (PWA)

O site pode ser instalado na tela inicial do Android e do iPhone e abre em tela cheia, como um app.

- **Android (Chrome, Edge, Samsung Internet):** o cartão "Instale o app", no login e em Minha conta, abre o pedido de instalação do navegador. Também dá pelo menu do navegador → Instalar app.
- **iPhone e iPad:** no Safari, Compartilhar → Adicionar à Tela de Início. O mesmo cartão mostra esse passo a passo, porque o iOS não tem pedido de instalação.
- Peças: `src/app/manifest.ts` (nome, cores, ícones de `public/icones/`), `src/app/apple-icon.png` (ícone do iPhone), `appleWebApp` e `themeColor` em `src/app/layout.tsx`, `src/components/pwa.tsx` (registro do service worker e convite) e `public/sw.js`.
- O service worker só é registrado no build (no `next dev` ele serviria código velho). Ele guarda os arquivos com hash de `/_next/static/` e os ícones, busca as páginas na rede (com a última cópia como reserva) e nunca guarda dados do Firebase. **Ao mudar `public/sw.js`, troque a `VERSAO`** para os aparelhos descartarem o cache antigo.
- No celular, campos têm fonte de 16 px (abaixo disso o Safari dá zoom ao tocar).

## Estrutura

```text
src/
  app/
    login/                 login e "esqueci minha senha"
    (app)/                 área logada (porta de entrada em components/area-logada.tsx)
      conta/               perfil, senha, termo
      parceiro/            início, enviar, vídeos, benefícios (contrato/ redireciona para benefícios)
      admin/               painel, vídeos, usuários (+ ficha ?id=), cadastros
      gestor/              quadro de edição, categorias
  components/              telas compartilhadas e ui/ (botões, campos, diálogo, toast, aviso)
  lib/                     firebase, tipos, conversores (db.ts), consultas, ações, status, papéis, metas, caminho (subcaminho do Pages)
public/                    logos, ícones do app e service worker (sw.js)
firebase/                  regras propostas e índices
scripts/                   emuladores, seed e teste de regras
.github/workflows/         build e publicação no GitHub Pages
```

- **Autenticação no navegador.** Toda a área logada depende do Firebase Auth no cliente; o HTML gerado no build é só a casca, e os dados chegam depois do login.
- **Sair recarrega a página** para não sobrar em memória nada da conta anterior.
- **Tempo real.** Listas e documentos vêm por `onSnapshot` (`lib/hooks.ts`). As consultas são só de igualdade num campo, com a ordenação feita no cliente, e não exigem índice composto novo.

## Design

Identidade Tecnomotor (Style Guide de 2022): base grafite, azul `#00678D` e cinzas; corte de 61° e cantos híbridos (como os traços da logo); fonte condensada em títulos, rótulos e números.

- **Tokens** só em `src/app/globals.css` (`--tm-*`, mapeados como `tm-*` no Tailwind). A paleta padrão do Tailwind está desligada, então cor fora da marca não entra por engano. Fora dali, só o grafite de `manifest.ts` e do `themeColor`, que não aceitam variável CSS.
- **Fontes:** Roboto no texto e Roboto Condensed (`font-cond`) em títulos, rótulos e números, no lugar da Paralucent (licença não disponível no projeto).
- **Forma:** canto esquerdo arredondado (`--raio-p` 3 px, `--raio-m` 6 px) e direito cortado a 61° (`corte-61`, `corte-61-p`, `corte-61-tag`); `inclinado` faz o paralelogramo (`skewX(-29deg)`) e `desinclinado` endireita o conteúdo. Sombra só em diálogo e toast.
- **Status** sempre com cor, ícone de formato próprio e texto. Verde só para sucesso total, âmbar para alerta (espera acima do limite, meta abaixo), vermelho para falha real (recusa, erro). O azul claro é acento, nunca status.

### As 5 etapas do vídeo

O mesmo nome em todas as telas e no CSV, tudo vindo de `src/lib/etapas.ts` (o banco não mudou):

| | Etapa | Status gravado | Quem age |
|---|---|---|---|
| 1 | Em análise | `Pendente` | admin aprova ou recusa |
| 2 | Aprovado | `Aceito` | fila do gestor |
| 3 | Em edição | `editando` | gestor |
| 4 | Pronto | `editado`, data de publicação futura ou vazia | ninguém: espera a data |
| 5 | Publicado | `editado`, data de publicação já passada | — |
| — | Recusado | `Recusado` | o parceiro vê o motivo e pode reenviar uma vez |

`LIMITE_DIAS` (3 dias em análise, 14 em Aprovado e em Em edição) define quando a espera ganha a tag âmbar "N dias".

### Componentes

| Componente | Onde | Para quê |
|---|---|---|
| `Botao`, `BotaoIcone`, `classeBotao`, `classeLink` | `ui/base.tsx` | Primário, secundário, perigo, sucesso e fantasma (link); tamanhos p (32 px) e m (44 px). O foco usa anel interno, porque o corte esconde o `outline` |
| `Tag` / `SeloEtapa` | `ui/tag.tsx`, `etapas.tsx` | Selo sólido com ícone e texto; `numero` mostra "2 · Aprovado" |
| `TituloPagina`, `Secao` | `ui/base.tsx` | Título da página com ações; seção com título condensado, régua e contagem. Nada de cartão em volta |
| `Linha` / `Linhas`, `Total` | `ui/base.tsx` | Listas com título, detalhe, valor e ação (`densa` para catálogos) |
| `Tabela` | `ui/tabela.tsx` | Tabelas do admin e do gestor: colunas declaradas, linha clicável, vazio e carregando |
| `Segmentos` | `ui/base.tsx` | Meta do mês em paralelogramos (escuro, claro e `mini`) |
| `Trilha`, `LegendaEtapas`, `ItemVideo`, `DiasNaEtapa`, `FluxoEtapas` | `etapas.tsx` | As 5 etapas de um vídeo, a legenda, a linha de vídeo do parceiro, os dias na etapa e a faixa de contadores do painel |
| `GraficoMensal` | `grafico-mensal.tsx` | Envios por mês em barras cortadas, com a linha da meta e "Ver em tabela" |
| `Dialogo`, `useConfirmar` | `ui/dialogo.tsx` | Título condensado e ações no rodapé fixo; prende e devolve o foco; no celular, folha de baixo |
| `Aviso`, `useToast` | `ui/aviso.tsx`, `ui/toast.tsx` | Faixa e toast com ícone por severidade |
| `Abas`, `Chips`, `Campo`, `Entrada`, `Selecao`, `AreaTexto`, `Avatar`, `Vazio`, `Carregando` | `ui/base.tsx` | Abas com setas do teclado; campos de 16 px no celular; vazio só com texto e ação |

### Celular e computador

- **Parceiro:** mobile first (`casca-parceiro.tsx`), com barra grafite no alto e abas fixas embaixo (Enviar no centro). No computador, a mesma coluna de 480 px centralizada.
- **Admin e gestor:** só desktop (`casca-equipe.tsx`), com barra superior e conteúdo até 1440 px. Abaixo de 1024 px aparece "Esta área foi feita para o computador", com "Continuar mesmo assim" para uma aprovação urgente pelo celular.

## Compatibilidade com o app Flutter

- Mesmas coleções e campos. O app novo **grava o status canônico** (`Pendente`, `Aceito`, `editando`, `editado`, `Recusado`) e **lê qualquer variação de maiúsculas** (`Editado`, `aceito`), corrigindo B-I1 na leitura.
- **Campos novos, só adicionados** (o Flutter ignora): `Video.arquivos_brutos`, `link_final`, `motivo_recusa`, `historico_status`, `reenvio_de`, `sugestao`, `status_gravado`; `User.termos_versao`.
- Na entrega, `Video.link` passa a ter só o link final, como o Flutter espera. Os brutos ficam em `arquivos_brutos` (corrige B-W7).
- Links com o marcador `Excluido` deixados pelo Flutter são ignorados na leitura (B-I5).
- **[SUPOSIÇÃO]** O volume de dados é pequeno: o painel do admin e o quadro do gestor carregam todos os vídeos e usuários. Isso vale para centenas, talvez alguns milhares de documentos. Para verificar, veja a contagem das coleções `Video` e `User` no console.

## Regras de segurança propostas

Arquivos: `firebase/firestore.rules` e `firebase/storage.rules`. Os emuladores já usam essas regras. **A produção não.**

| Coleção | Leitura | Escrita |
|---|---|---|
| `User` | a própria ficha; Admin e Gestor leem todas | Admin cria e edita; a própria pessoa, se ativa, muda só nome, telefone, foto, termo e último acesso; ninguém apaga |
| `Video` | Admin, Gestor e o dono | parceiro ativo cria o próprio, só como `Pendente`; Gestor só avança `Aceito → editando → editado` ou recusa, mexendo só nos campos da edição; Admin faz o resto e apaga |
| `sugestao_videos` | Admin e o dono | Admin; o dono só marca `feito` |
| `rede_social`, `ticket`, `receita_parceiros`, `deveres_parceiro` | Admin e o dono | Admin |
| catálogos (`produtos`, `produtos_ticket`, `especialidade`, `tipo_usuario`, `regiao_atuacao`) | qualquer conta ativa | Admin |
| `categoriaVideo` | qualquer conta ativa | Admin e Gestor |
| `relatorio_user` (órfã) | Admin | ninguém |
| Storage `users/{uid}/**` | qualquer conta logada | o dono ou um Admin, até 2 GB por arquivo |

- "Admin" = `Administrador` ou `Teste`; "Gestor" = `Gestor de vídeos` ou `Teste`; "parceiro" = `Usuário` ou `Teste`. Toda permissão exige `status == true`.
- Conta desativada ou sem ficha não lê nem grava nada além da própria ficha.
- Teste automatizado: `npm run testar:regras` (43 casos, todos passando).

### Antes de publicar

1. **Copiar as regras atuais** da produção (Firebase Console → Firestore → Regras, e Storage → Regras) e guardar o texto para poder voltar. O Firebase CLI 15 não tem comando para baixar as regras.
2. **Testar o app Flutter contra os emuladores** com estas regras, se ele continuar em uso. Pontos de risco, todos **[SUPOSIÇÃO]** sem teste feito:
   - autocadastro do Flutter (`/cadaster`) passa a ser negado. Isso é intencional (B-S4).
   - criação de usuário do Flutter: se ela grava `User/{uid}` pelo app secundário (logado como a conta nova), passa a ser negada. Se grava pelo app do admin, continua funcionando.
   - qualquer gravação do Flutter que mexa em campos fora das listas acima (por exemplo, o parceiro gravando outro campo na própria ficha, ou o gestor gravando um campo extra na entrega) passa a ser negada.
3. Publicar só com aprovação, de preferência fora do horário de uso:

```powershell
firebase deploy --only "firestore:rules,storage" --project texstetsadf-gs1r7g
```

O `firebase.json` também aponta `firebase/firestore.indexes.json` (cópia dos índices do Flutter). O comando acima não mexe nos índices.

## Decisões tomadas (sujeitas a veto)

Respostas padrão para as perguntas em aberto do mapa (§14.3) e para o que o app antigo deixava ambíguo. Cada linha diz onde mudar.

| Assunto | Como o app novo faz | Onde mudar |
|---|---|---|
| Possível parceiro | Entra, mas vê "Acesso ainda não liberado" até o admin trocar o perfil | `lib/papeis.ts` |
| Recusa | Admin recusa em `Pendente`; gestor recusa em `Aceito` ou `Em edição`. Motivo obrigatório (5+ caracteres), visível ao parceiro | `lib/status.ts` (`TRANSICOES`) |
| Reenvio | O parceiro reenvia um recusado **uma vez**: vira vídeo novo, `Pendente`, com `reenvio_de` | `parceiro/enviar`, `parceiro/historico` |
| Meta mensal | Conta todo vídeo **não recusado** pelo mês de envio (com ano). O mês corrente só mostra progresso. Meses fechados são cobrados desde o mês seguinte à criação da conta, sem compensação entre meses, com a meta **atual** (não há histórico de meta). "Atrasado" = último mês fechado abaixo da meta | `lib/metas.ts` |
| Rede, categoria e data | O gestor define na entrega | `gestor/quadro.tsx` |
| Pronto e Publicado | Vídeo `editado` fica Pronto até a data de publicação e passa a Publicado quando ela chega (sem data, continua Pronto) | `lib/etapas.ts` |
| Cupons | "Meta atingida" quando as vendas chegam à meta do produto, mesmo depois da validade; "Validade vencida" só para quem não chegou. Bater a meta não dispara nada | `components/cupons.tsx` |
| Autocadastro | Não existe. Só o admin cria contas, com convite por e-mail para definir a senha. O WhatsApp de aviso não leva senha (corrige B-S3) | `admin/usuarios/novo-usuario.tsx` |
| Contrato | O parceiro vê o próprio PDF em "Benefícios" | `parceiro/beneficios` |
| Arquivos do admin | Vão para a pasta do **dono** (`users/{uidDono}/uploads`, `perfil`, `contrato`), não para a de quem subiu (corrige B-S6) | `lib/acoes.ts` |
| Conta Teste | QA com as três áreas; nas regras conta como admin, gestor e parceiro | `lib/papeis.ts`, regras |
| Termo de imagem | Obrigatório para quem tem área de parceiro (Usuário, Teste). Versionado em `termos_versao`; aceite antigo sem versão vale como versão 1 | `lib/papeis.ts` (`VERSAO_TERMO`) |
| Excluir usuário | Não existe: desativa (`status: false`). As regras proíbem apagar `User` | ficha do usuário |
| Trocar e-mail | Só pelo Firebase Console (Authentication) | — |
| Brutos na entrega | Continuam guardados; o admin pode apagar cada arquivo | `components/dialogo-video-admin.tsx` |
| Catálogos | Continuam ligados **por nome** (B-I11 não corrigido, por compatibilidade com o Flutter). Excluir mostra quantas fichas usam | `components/cadastros.tsx` |
| CSV | Separador `;` e BOM, para o Excel em português abrir direto | `lib/csv.ts` |
| Upload | MP4 ou MOV, até 5 arquivos por vídeo, até 2 GB cada; mantém a extensão real | `parceiro/enviar/formulario-envio.tsx` |
| `relatorio_user`, ranking, notificação geral | Não implementados (telas de mentira no Flutter) | — |

## O que ficou de fora

- Contra a produção só foram abertas telas para prints, o que grava apenas o último acesso da conta usada. Nenhum fluxo de escrita foi testado lá, e as regras novas não foram publicadas.
- Não há backend (Admin SDK ou Functions). A conta nova é criada por um app secundário do Firebase no navegador do admin, e não dá para apagar contas do Auth pelo app.
- Não há histórico de meta: mudar a meta muda a cobrança dos meses passados.
- Métricas de rede continuam como array em `rede_social.historico`, agora com `arrayUnion` (sem regravar o array inteiro), mas não em subcoleção (recomendação 14.2.8).
- Sem testes automatizados de interface. Os fluxos foram conferidos à mão no navegador, contra os emuladores, com cada perfil do seed, inclusive em tela de iPhone e de Android emulada no Chrome. **[SUPOSIÇÃO]** Em aparelho real (Safari do iOS, Chrome do Android) ainda não foi testado; para verificar, abra o site publicado no celular e instale.
- Fonte Paralucent não incluída.
