# Domínio

## Glossário

| Termo | O que é |
|---|---|
| **Parceiro** | Mecânico ou oficina que grava vídeos para a Tecnomotor. No banco, `nivel_acesso: "Usuário"`. |
| **Admin** | Equipe Tecnomotor que aprova ou recusa vídeos, cadastra parceiros e mantém benefícios e catálogos. `"Administrador"`. |
| **Gestor** | Equipe de edição: edita o vídeo aprovado e marca rede, data e categoria da publicação. `"Gestor de vídeos"`. |
| **Teste** | Conta de QA que entra nas três áreas. Nas regras, conta como admin, gestor e parceiro. |
| **Possível parceiro** | Conta sem acesso liberado: entra, mas vê "Acesso ainda não liberado". Também é o papel de quem tem `nivel_acesso` vazio ou desconhecido. |
| **Vídeo** | Um envio do parceiro: tema, observações e de 1 a 5 arquivos brutos. Passa pelas 5 etapas. |
| **Etapa** | Onde o vídeo está no fluxo: 1 Em análise, 2 Aprovado, 3 Em edição, 4 Pronto, 5 Publicado; ou Recusado. Derivada do status gravado e da data de publicação (VID-01). |
| **Arquivo bruto** | Arquivo de vídeo original enviado pelo parceiro, guardado no Storage. |
| **Link final** | Endereço do vídeo editado, informado pelo gestor ao finalizar. |
| **Reenvio** | Novo envio de um vídeo recusado, ligado a ele (`reenvio_de`). |
| **Pauta** | Sugestão de tema que o admin faz para um parceiro (`sugestao_videos`). |
| **Meta** | Quantos vídeos por mês o parceiro se compromete a enviar. |
| **Histórico de meta** | Lista das mudanças de meta feitas por este app (`historico_meta` na ficha): de, para, quando e quem. Define a meta de cada mês fechado (MET-06). |
| **Mês fechado** | Mês civil que já acabou. Só mês fechado pode ficar "abaixo da meta". |
| **Cupom** | Código de indicação de um parceiro para um produto de cupom, com validade e meta de vendas (`ticket`). |
| **Produto dado** | Produto que o parceiro recebeu como benefício (`produtos`, ligado à ficha). |
| **Valor recebido** | Pagamento registrado para o parceiro (`receita_parceiros`). |
| **Compromisso** | Obrigação do parceiro registrada pelo admin (`deveres_parceiro`). |

## Papéis e áreas

| Papel (`nivel_acesso`) | Áreas | Página inicial |
|---|---|---|
| Usuário | parceiro | `/parceiro` |
| Administrador | admin | `/admin` |
| Gestor de vídeos | gestor | `/gestor` |
| Teste | admin, gestor, parceiro | `/admin` |
| Possível parceiro | nenhuma | `/conta` com aviso |

Fonte: `src/lib/papeis.ts`. A Conta (`/conta`) é de todos.

## Coleções do Firestore

| Coleção | Conteúdo | Quem lê | Quem grava |
|---|---|---|---|
| `User` | Cadastro: papel, meta e histórico de meta, contrato, termo, situação | a própria pessoa, equipe | admin; a pessoa só perfil, termo e último acesso |
| `Video` | Vídeos e todo o fluxo | equipe, o dono | parceiro cria; admin tudo; gestor só transições da edição |
| `sugestao_videos` | Pautas | admin, o parceiro da pauta | admin; o parceiro só marca `feito` |
| `ticket` | Cupons | admin, o dono | admin |
| `receita_parceiros` | Valores recebidos | admin, o dono | admin |
| `deveres_parceiro` | Compromissos | admin, o dono | admin |
| `rede_social` | Redes do parceiro e histórico de números | admin, o dono | admin |
| `produtos` | Catálogo de produtos dados | conta ativa | admin |
| `produtos_ticket` | Catálogo de produtos de cupom, com meta de vendas | conta ativa | admin |
| `especialidade`, `tipo_usuario`, `regiao_atuacao` | Catálogos da ficha | conta ativa | admin |
| `categoriaVideo` | Categorias da publicação | conta ativa | admin e gestor |
| `relatorio_user` | Sobra do app antigo | admin | ninguém |

Fonte: `firebase/firestore.rules`, `src/lib/tipos.ts`, `src/lib/db.ts`.

### Campos do vídeo que importam para as regras

| Campo | Significado |
|---|---|
| `status` | `Pendente`, `Aceito`, `editando`, `editado` ou `Recusado` |
| `data_envio`, `data_aprovacao`, `data_edicao`, `data_entrega` | Quando entrou em cada etapa (a recusa do admin grava `data_aprovacao`) |
| `data_programada` | Data de publicação marcada pelo gestor |
| `link` | Antes da entrega, URLs dos brutos; depois, só o link final (como o Flutter espera) |
| `arquivos_brutos` | Brutos com o caminho no Storage (novo) |
| `link_final`, `rede`, `categoria` | Dados da publicação |
| `motivo_recusa` | Texto que o parceiro vê (novo) |
| `historico_status` | Cada mudança: de, para, por, em, motivo (novo) |
| `reenvio_de`, `sugestao` | Vídeo recusado que este reenvia; pauta de origem (novos) |

"Novo" = campo que só o app novo grava; o Flutter ignora.

## Storage

Tudo de uma conta fica em `users/{uid}/`: `uploads/` (brutos), `perfil/` (foto) e `contrato/` (PDF). Arquivo enviado pelo admin vai para a pasta do **dono**, não para a de quem subiu. Fonte: `firebase/storage.rules`.
