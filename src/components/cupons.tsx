"use client";

import { Ticket as IconeTicket } from "lucide-react";
import { clsx } from "clsx";
import { data } from "@/lib/formato";
import type { ProdutoTicket, Ticket } from "@/lib/tipos";
import { IconeSeveridade } from "./ui/aviso";

export type SituacaoCupom = "atingido" | "andamento" | "vencido";

export function situacaoCupom(t: Ticket, meta: number | undefined, agora = new Date()): SituacaoCupom {
  // Meta batida continua batida depois da validade: o vencido é só para quem não chegou lá.
  if (meta !== undefined && meta > 0 && t.qtd >= meta) return "atingido";
  if (t.dataFim && t.dataFim < agora) return "vencido";
  return "andamento";
}

const SELO: Record<SituacaoCupom, { tipo: "sucesso" | "info" | "alerta"; texto: string; fundo: string }> = {
  atingido: { tipo: "sucesso", texto: "Meta atingida", fundo: "bg-tm-success-soft" },
  andamento: { tipo: "info", texto: "Em andamento", fundo: "bg-tm-primary-soft" },
  vencido: { tipo: "alerta", texto: "Validade vencida", fundo: "bg-tm-warning-soft" },
};

/** Cartão de um cupom de indicação: código, "X de Y" e situação com ícone e texto. */
export function CartaoCupom({ ticket, produto, acoes }: { ticket: Ticket; produto?: ProdutoTicket; acoes?: React.ReactNode }) {
  const s = situacaoCupom(ticket, produto?.qtd);
  const selo = SELO[s];
  return (
    <li className={clsx("flex flex-wrap items-center gap-3 rounded-lg border border-tm-surface-variant p-3", s === "vencido" && "opacity-80")}>
      <IconeTicket aria-hidden className="size-5 text-tm-primary" />
      {/* Largura mínima: no celular o contador e o selo descem para a linha de baixo em vez de espremer o código. */}
      <div className="min-w-48 flex-1">
        <p className="font-mono text-sm font-medium">{ticket.nome || "Sem código"}</p>
        <p className="text-xs text-tm-text-secondary">
          {produto ? produto.nome : "Produto removido do cadastro"} · válido até {data(ticket.dataFim)}
        </p>
      </div>
      <p className="text-sm">
        <span className="font-medium">{ticket.qtd}</span>
        <span className="text-tm-text-secondary"> de {produto?.qtd ?? "?"} vendas</span>
      </p>
      <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", selo.fundo)}>
        <IconeSeveridade tipo={selo.tipo} className="size-3.5" />
        {selo.texto}
      </span>
      {acoes}
    </li>
  );
}
