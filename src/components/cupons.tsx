"use client";

import { CircleCheck, Clock, TriangleAlert, type LucideIcon } from "lucide-react";
import { clsx } from "clsx";
import { data } from "@/lib/formato";
import type { ProdutoTicket, Ticket } from "@/lib/tipos";
import { Segmentos } from "./ui/base";
import { Tag, type TomTag } from "./ui/tag";

export type SituacaoCupom = "atingido" | "andamento" | "vencido";

export function situacaoCupom(t: Ticket, meta: number | undefined, agora = new Date()): SituacaoCupom {
  // Meta batida continua batida depois da validade: o vencido é só para quem não chegou lá.
  if (meta !== undefined && meta > 0 && t.qtd >= meta) return "atingido";
  if (t.dataFim && t.dataFim < agora) return "vencido";
  return "andamento";
}

const SELO: Record<SituacaoCupom, { tom: TomTag; icone: LucideIcon; texto: string }> = {
  atingido: { tom: "verde", icone: CircleCheck, texto: "Meta atingida" },
  andamento: { tom: "claro", icone: Clock, texto: "Em andamento" },
  vencido: { tom: "alerta", icone: TriangleAlert, texto: "Validade vencida" },
};

/** Vencidos por último; a ordem do banco vale entre os demais. */
export function ordenarCupons(tickets: Ticket[], metaPorIdCustom: Map<string, ProdutoTicket>): Ticket[] {
  const vencido = (t: Ticket) => Number(situacaoCupom(t, metaPorIdCustom.get(t.id_produto_custom)?.qtd) === "vencido");
  return [...tickets].sort((a, b) => vencido(a) - vencido(b));
}

/** Um cupom de indicação: código, situação, produto e validade, e as vendas em segmentos ("4 de 10"). */
export function CartaoCupom({ ticket, produto, acoes }: { ticket: Ticket; produto?: ProdutoTicket; acoes?: React.ReactNode }) {
  const s = situacaoCupom(ticket, produto?.qtd);
  const selo = SELO[s];
  const meta = produto?.qtd ?? 0;
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-tm-surface-variant py-4 last:border-b-0">
      <span className="min-w-0 truncate font-cond text-xl leading-none font-bold tracking-[0.08em] text-tm-black uppercase">{ticket.nome || "Sem código"}</span>
      <Tag tom={selo.tom} icone={selo.icone}>
        {selo.texto}
      </Tag>
      <p className="col-span-2 -mt-0.5 text-[13px] text-tm-text-secondary">
        {produto ? produto.nome : "Produto removido do cadastro"} · válido até {data(ticket.dataFim)}
      </p>
      <div className={clsx("col-span-2 flex items-center gap-3", s === "vencido" && "opacity-70")}>
        {meta > 0 && <Segmentos mini total={meta} cheios={ticket.qtd} rotulo={`${ticket.qtd} de ${meta} vendas`} className="max-w-sm flex-1" />}
        <span className="font-cond text-[15px] leading-none font-bold whitespace-nowrap text-tm-black tabular-nums">
          {ticket.qtd} <span className="font-medium text-tm-text-secondary">{meta > 0 ? `de ${meta} vendas` : ticket.qtd === 1 ? "venda" : "vendas"}</span>
        </span>
        {acoes && <div className="ml-auto">{acoes}</div>}
      </div>
    </li>
  );
}
