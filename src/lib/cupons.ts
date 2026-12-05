import { addMonths } from "date-fns";
import type { ProdutoTicket, Ticket } from "./tipos";

/** Cupons de indicação (docs/specs/requisitos/06-beneficios.md, BEN-06 e BEN-07). */
export type SituacaoCupom = "atingido" | "andamento" | "vencido";

/** Fim da validade: meses de calendário a partir da criação, com o dia limitado ao fim do mês (31/01 + 1 = 28 ou 29/02). BEN-06. */
export function fimDoTicket(inicio: Date, meses: number): Date {
  return addMonths(inicio, meses);
}

/**
 * BEN-07 está em aberto. Comportamento provisório: meta batida continua "atingido" depois da validade,
 * porque a quantidade é digitada pelo admin, sem data por venda; o vencido é só para quem não chegou lá.
 */
export function situacaoCupom(t: Pick<Ticket, "qtd" | "dataFim">, meta: number | undefined, agora = new Date()): SituacaoCupom {
  if (meta !== undefined && meta > 0 && t.qtd >= meta) return "atingido";
  if (t.dataFim && t.dataFim < agora) return "vencido";
  return "andamento";
}

/** Vencidos por último; a ordem do banco vale entre os demais. */
export function ordenarCupons<T extends Pick<Ticket, "qtd" | "dataFim" | "id_produto_custom">>(
  tickets: T[],
  metaPorIdCustom: Map<string, Pick<ProdutoTicket, "qtd">>,
  agora = new Date(),
): T[] {
  const vencido = (t: T) => Number(situacaoCupom(t, metaPorIdCustom.get(t.id_produto_custom)?.qtd, agora) === "vencido");
  return [...tickets].sort((a, b) => vencido(a) - vencido(b));
}
