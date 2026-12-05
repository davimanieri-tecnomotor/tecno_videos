# PAU · Pautas

### PAU-01 · O admin sugere pautas a um parceiro
**Situação:** Vigente · **Onde está:** `src/app/(app)/admin/usuarios/ficha/ficha-usuario.tsx` (aba Sugestões), `src/lib/acoes.ts` (`criarSugestao`)

Na ficha do parceiro, o admin cria pautas com título e descrição, e pode apagá-las. Cada pauta é de um parceiro só.

### PAU-02 · O parceiro vê as pautas pendentes no Início
**Situação:** Vigente · **Onde está:** `src/app/(app)/parceiro/page.tsx`

As pautas pendentes aparecem em "Precisa de você", com "Gravar esta pauta" (abre o envio já ligado à pauta) e "Marcar como gravada". As gravadas ficam recolhidas em "Pautas já gravadas (n)", de onde podem voltar a pendentes.

### PAU-03 · Enviar a partir da pauta marca a pauta como gravada
**Situação:** Vigente · **Onde está:** `src/app/(app)/parceiro/enviar/formulario-envio.tsx`

O envio ligado a uma pauta preenche o tema com o título dela, grava a pauta no vídeo (`sugestao`) e marca a pauta como gravada. Se a marcação falhar, o vídeo continua enviado e o parceiro é avisado para marcar à mão.

### PAU-04 · O parceiro só muda se a pauta foi gravada
**Situação:** Vigente · **Onde está:** `firebase/firestore.rules` (`match /sugestao_videos`)

O parceiro lê só as próprias pautas e só pode mudar o campo `feito`. Criar, editar e apagar é do admin.
