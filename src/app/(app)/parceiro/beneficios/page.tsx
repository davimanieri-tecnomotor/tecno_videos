"use client";

import { CircleCheck, ExternalLink, TriangleAlert } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { BlocoCupons, BlocoDeveres, BlocoProdutos, BlocoReceitas } from "@/components/relatorio";
import { classeLink, Linha, Linhas, Secao, TituloPagina } from "@/components/ui/base";
import { Tag } from "@/components/ui/tag";

/** F12 do lado do parceiro: contrato (com o PDF, decisão 14.3), cupons, produtos, valores e compromissos. */
export default function BeneficiosParceiro() {
  const u = useUsuario();
  const assinado = u.contrato === "Assinado";

  return (
    <>
      <TituloPagina titulo="Benefícios" className="mb-2" />
      <p className="mb-8 text-[15px] leading-snug text-tm-text-secondary">O que você recebe como parceiro e o que combinamos.</p>

      <div className="flex flex-col gap-[30px]">
        <Secao titulo="Contrato">
          <Linhas>
            <Linha
              titulo="Contrato da parceria"
              detalhe={
                u.arquivo_contrato ? (
                  <a href={u.arquivo_contrato} target="_blank" rel="noreferrer" className={classeLink}>
                    Abrir o PDF <ExternalLink aria-hidden />
                  </a>
                ) : (
                  "O arquivo ainda não foi anexado"
                )
              }
              acao={
                assinado ? (
                  <Tag tom="verde" icone={CircleCheck}>
                    Assinado
                  </Tag>
                ) : (
                  <Tag tom="alerta" icone={TriangleAlert}>
                    Falta assinar
                  </Tag>
                )
              }
            />
          </Linhas>
        </Secao>
        <BlocoCupons usuario={u} />
        <BlocoProdutos usuario={u} />
        <BlocoReceitas usuario={u} />
        <BlocoDeveres usuario={u} />
      </div>
    </>
  );
}
