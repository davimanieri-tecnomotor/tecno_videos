"use client";

import { useState } from "react";
import { MINIMO_MOTIVO_RECUSA, motivoRecusaValido } from "@/lib/status";
import { AreaTexto, Botao, Campo } from "./ui/base";
import { Dialogo } from "./ui/dialogo";

/** Recusa com motivo obrigatório (corrige B-W4): o parceiro vê o motivo e pode reenviar. */
export function DialogoRecusa({
  aberto,
  tema,
  aoFechar,
  aoConfirmar,
}: {
  aberto: boolean;
  tema: string;
  aoFechar: () => void;
  aoConfirmar: (motivo: string) => Promise<boolean>;
}) {
  const [motivo, setMotivo] = useState("");
  const [gravando, setGravando] = useState(false);

  async function confirmar() {
    setGravando(true);
    const ok = await aoConfirmar(motivo);
    setGravando(false);
    if (ok) {
      setMotivo("");
      aoFechar();
    }
  }

  return (
    <Dialogo
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Recusar vídeo"
      bloqueado={gravando}
      rodape={
        <>
          <Botao variante="secundario" onClick={aoFechar} disabled={gravando}>
            Cancelar
          </Botao>
          <Botao variante="perigo" onClick={confirmar} carregando={gravando} disabled={!motivoRecusaValido(motivo)}>
            Recusar
          </Botao>
        </>
      }
    >
      <p className="mb-4 text-[15px]">
        O parceiro vê o motivo na aba <strong>Vídeos</strong> e pode reenviar <strong>{tema || "o vídeo"}</strong> com os ajustes.
      </p>
      <Campo rotulo="Motivo da recusa" obrigatorio ajuda={`Seja específico: o que precisa mudar para o vídeo ser aprovado (mínimo de ${MINIMO_MOTIVO_RECUSA} caracteres).`}>
        {(id, desc) => <AreaTexto id={id} aria-describedby={desc} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={1000} />}
      </Campo>
    </Dialogo>
  );
}
