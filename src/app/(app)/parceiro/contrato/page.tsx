"use client";

import { ExternalLink, FileSignature } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { BlocoDeveres, BlocoProdutos, BlocoReceitas } from "@/components/relatorio";
import { Aviso } from "@/components/ui/aviso";
import { CabecalhoPagina, Cartao, TituloCartao } from "@/components/ui/base";

/** F12 do lado do parceiro, agora com o PDF do contrato (decisão 14.3: o parceiro vê o próprio contrato). */
export default function ContratoParceiro() {
  const u = useUsuario();
  const assinado = u.contrato === "Assinado";

  return (
    <>
      <CabecalhoPagina titulo="Contrato e benefícios" subtitulo="O que a parceria com a Tecnomotor inclui." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao>
          <TituloCartao icone={<FileSignature aria-hidden className="size-5 text-tm-primary" />}>Contrato</TituloCartao>
          <Aviso tipo={assinado ? "sucesso" : "alerta"} titulo={assinado ? "Contrato assinado" : "Contrato pendente de assinatura"} />
          {u.arquivo_contrato ? (
            <a href={u.arquivo_contrato} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-tm-primary hover:underline">
              <ExternalLink aria-hidden className="size-4" /> Abrir o contrato em PDF
            </a>
          ) : (
            <p className="mt-4 text-sm text-tm-text-secondary">O arquivo do contrato ainda não foi anexado.</p>
          )}
        </Cartao>
        <BlocoProdutos usuario={u} />
        <BlocoReceitas usuario={u} />
        <BlocoDeveres usuario={u} />
      </div>
    </>
  );
}
