# ENV · Envio e reenvio

### ENV-01 · Quem envia
**Situação:** Vigente · **Onde está:** `firebase/firestore.rules` (`match /Video`, `allow create`), `src/app/(app)/parceiro/enviar/`

Só parceiro (Usuário ou Teste) com conta ativa e termo aceito envia. O vídeo nasce **Em análise** (`status` Pendente), com a data do servidor e o dono igual a quem enviou; as regras recusam outro status ou outro dono.

### ENV-02 · O que o envio precisa ter
**Situação:** Vigente · **Onde está:** `src/lib/envio.ts` (`triarArquivos`), `src/app/(app)/parceiro/enviar/formulario-envio.tsx`

| Campo | Regra |
|---|---|
| Tema | obrigatório |
| Observações | opcionais; vão para o admin e, depois de aprovado, para o gestor |
| Pauta | opcional; preenche o tema com o título da pauta (PAU-03) |
| Arquivos | de 1 a 5, MP4 ou MOV, até 2 GB cada |

O botão "Enviar para aprovação" espera todos os arquivos terminarem de subir. Rede, categoria e data de publicação não são do parceiro: quem define é o gestor.

- **Dado** 6 arquivos escolhidos, **então** só os 5 primeiros entram e o parceiro é avisado.
- **Dado** um arquivo .avi, **então** ele não entra e o parceiro vê "não é MP4 nem MOV".
- **Dado** um arquivo de 3 GB, **então** ele não entra e o aviso diz o limite de 2 GB por arquivo.

### ENV-03 · Onde ficam os arquivos
**Situação:** Vigente · **Onde está:** `src/lib/acoes.ts` (`subirArquivo`), `firebase/storage.rules`

Os brutos vão para `users/{uid do dono}/uploads/`, com a extensão real do arquivo. O vídeo grava as URLs em `link` (para o Flutter) e em `arquivos_brutos`, com o caminho no Storage para poder apagar depois.

### ENV-04 · O parceiro acompanha o que acontece agora
**Situação:** Vigente · **Onde está:** `src/lib/etapas.ts` (`frase`), `src/components/etapas.tsx`

Cada vídeo mostra a etapa (cor, ícone e "N · Nome"), uma frase do que acontece agora e a trilha das 5 etapas. Exemplos: "Aprovado em 03/12. Na fila da equipe de edição."; "Pronto. A publicação está marcada para 10/12 no Instagram."

### ENV-05 · Recusado pode ser reenviado uma vez
**Situação:** Vigente (confirmada em 05/12/2026), garantida só na interface · **Onde está:** `src/lib/envio.ts` (`podeReenviar`, `reenvioDe`), `src/app/(app)/parceiro/enviar/formulario-envio.tsx`, `src/app/(app)/parceiro/page.tsx`

O reenvio é um vídeo novo, Em análise, com `reenvio_de` apontando o recusado e o formulário já preenchido com tema e observações dele. Cada recusado tem **um** reenvio: depois disso, o botão some e o recusado mostra "Já reenviado em dd/MM". Se o reenvio também for recusado, ele pode ser reenviado uma vez (é outro vídeo).

- **Dado** um recusado já reenviado, **quando** o parceiro abre o link antigo de reenvio, **então** o formulário vira um envio comum e avisa que o reenvio está na aba Vídeos.
- **Limite conhecido:** as regras do Firestore não impedem um segundo vídeo com o mesmo `reenvio_de`. Fechar isso exige regra no banco (consulta) ou um campo no recusado; ainda não especificado.
