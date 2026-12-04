"use client";

import { Target } from "lucide-react";
import { mesAno, mesAnoInicio } from "@/lib/formato";
import { mesesAbaixoDaMeta, progressoDoMes, temMeta } from "@/lib/metas";
import type { Usuario, Video } from "@/lib/tipos";
import { Aviso } from "./ui/aviso";
import { BarraProgresso, Cartao, TituloCartao } from "./ui/base";

/** Meta do mês corrente e meses fechados abaixo da meta (regra em lib/metas.ts). */
export function MetaMensal({ usuario, videos, mostrarPendencias = true }: { usuario: Usuario; videos: Video[]; mostrarPendencias?: boolean }) {
  const p = progressoDoMes(usuario, videos);
  const pendentes = mostrarPendencias ? mesesAbaixoDaMeta(usuario, videos) : [];

  return (
    <Cartao>
      <TituloCartao icone={<Target aria-hidden className="size-5 text-tm-primary" />}>Meta do mês</TituloCartao>
      {!temMeta(usuario) ? (
        <p className="text-sm text-tm-text-secondary">Sem meta definida. A equipe Tecnomotor define a sua meta mensal de vídeos.</p>
      ) : (
        <>
          <p className="mb-3 text-3xl font-medium text-tm-navy">
            {p.enviados}
            <span className="text-lg text-tm-text-secondary"> de {p.meta}</span>
          </p>
          <BarraProgresso
            fracao={p.fracao}
            atingida={p.atingida}
            rotulo={
              p.atingida
                ? `Meta de ${mesAno(p.mes)} cumprida.`
                : `${p.meta - p.enviados === 1 ? "Falta 1 vídeo" : `Faltam ${p.meta - p.enviados} vídeos`} em ${mesAno(p.mes)}. Recusados não contam.`
            }
          />
          {pendentes.length > 0 && (
            <Aviso tipo="alerta" titulo={`${pendentes.length} ${pendentes.length === 1 ? "mês fechou" : "meses fecharam"} abaixo da meta`} className="mt-4">
              <ul className="list-inside list-disc">
                {pendentes.map((m) => (
                  <li key={m.mes.toISOString()}>
                    <span>{mesAnoInicio(m.mes)}</span>: {m.enviados} de {m.meta}
                  </li>
                ))}
              </ul>
            </Aviso>
          )}
        </>
      )}
    </Cartao>
  );
}
