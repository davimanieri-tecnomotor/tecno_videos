import { addMonths, endOfMonth, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { STATUS } from "./status";
import type { Usuario, Video } from "./tipos";

/**
 * Meta mensal (docs/specs/requisitos/04-metas.md):
 * - conta todo vídeo enviado no mês civil (com ano), menos os recusados (MET-02);
 * - o mês corrente está em aberto: aparece como progresso, nunca como atraso (MET-03);
 * - um mês fechado abaixo da meta é um mês pendente; não há compensação entre meses;
 *   o primeiro mês cobrado é o seguinte ao cadastro (MET-04);
 * - cada mês é cobrado com a meta que valia nele; mês com meta 0 não é cobrado (MET-06, spec 001).
 */

type ComMeta = Pick<Usuario, "meta" | "historico_meta">;
const metaOuZero = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/**
 * Meta que vale num mês (spec 001):
 * - mês corrente: a meta atual da ficha. Isso também cobre a mudança feita pelo app Flutter,
 *   que não grava histórico: ela passa a valer no mês corrente, e os meses fechados seguem o histórico;
 * - mês fechado: a meta nova da última mudança feita até o fim daquele mês; sem mudança até lá,
 *   a meta anterior da primeira mudança registrada; sem histórico, a meta atual.
 */
export function metaDoMes(u: ComMeta, mes: Date, agora = new Date()): number {
  if (startOfMonth(mes) >= startOfMonth(agora)) return metaOuZero(u.meta);
  const historico = u.historico_meta ?? [];
  if (historico.length === 0) return metaOuZero(u.meta);
  const fim = endOfMonth(mes);
  let ultima: (typeof historico)[number] | null = null;
  let primeira = historico[0];
  for (const m of historico) {
    if (m.em <= fim && (!ultima || m.em >= ultima.em)) ultima = m;
    if (m.em < primeira.em) primeira = m;
  }
  return metaOuZero(ultima ? ultima.para : primeira.de);
}

export function contaParaMeta(v: Video): boolean {
  return v.status !== STATUS.recusado && v.data_envio !== null;
}

export function temMeta(u: Pick<Usuario, "meta">): boolean {
  return Number.isFinite(u.meta) && u.meta > 0;
}

export function enviadosNoMes(videos: Video[], mes: Date): number {
  return videos.filter((v) => contaParaMeta(v) && isSameMonth(v.data_envio!, mes)).length;
}

export interface ProgressoMes {
  mes: Date;
  enviados: number;
  meta: number;
  /** 0 a 1, sem mínimo artificial. */
  fracao: number;
  atingida: boolean;
}

export function progressoDoMes(u: ComMeta, videos: Video[], mes = new Date(), agora = new Date()): ProgressoMes {
  const enviados = enviadosNoMes(videos, mes);
  const meta = metaDoMes(u, mes, agora);
  return {
    mes: startOfMonth(mes),
    enviados,
    meta,
    fracao: meta > 0 ? Math.min(1, enviados / meta) : 0,
    atingida: meta > 0 && enviados >= meta,
  };
}

/** Meses fechados cobrados, do mais recente para o mais antigo, limitado a `limite`. */
export function mesesFechadosCobrados(u: Usuario, limite = 6, agora = new Date()): Date[] {
  const primeiroCobrado = u.created_time ? startOfMonth(addMonths(u.created_time, 1)) : null;
  const meses: Date[] = [];
  for (let i = 1; i <= limite; i++) {
    const mes = startOfMonth(subMonths(agora, i));
    if (primeiroCobrado && mes < primeiroCobrado) break;
    meses.push(mes);
  }
  return meses;
}

/** Meses fechados (até `limite` para trás) em que o parceiro ficou abaixo da meta daquele mês. */
export function mesesAbaixoDaMeta(u: Usuario, videos: Video[], limite = 6, agora = new Date()): ProgressoMes[] {
  return mesesFechadosCobrados(u, limite, agora)
    .map((mes) => progressoDoMes(u, videos, mes, agora))
    .filter((p) => p.meta > 0 && !p.atingida);
}

/** Atrasado = o último mês fechado ficou abaixo da meta daquele mês. */
export function estaAtrasado(u: Usuario, videos: Video[], agora = new Date()): ProgressoMes | null {
  const [ultimoFechado] = mesesFechadosCobrados(u, 1, agora);
  if (!ultimoFechado) return null;
  const p = progressoDoMes(u, videos, ultimoFechado, agora);
  return p.meta > 0 && !p.atingida ? p : null;
}

/**
 * Meta de cada mês de um gráfico. Mês anterior ao do cadastro fica sem meta (0):
 * o parceiro ainda não existia, e a linha da meta não passa por ele.
 */
export function metasDosMeses<T extends { mes: Date }>(u: Pick<Usuario, "meta" | "historico_meta" | "created_time">, pontos: T[], agora = new Date()): (T & { meta: number })[] {
  const inicio = u.created_time ? startOfMonth(u.created_time) : null;
  return pontos.map((p) => ({ ...p, meta: inicio && p.mes < inicio ? 0 : metaDoMes(u, p.mes, agora) }));
}

/**
 * Vídeos enviados por mês nos últimos `n` meses (inclui o atual), com o ano.
 * `soQueContam`: só os que valem para a meta (sem os recusados), para o gráfico com a linha da meta.
 */
export function enviadosPorMes(videos: Video[], n = 12, { soQueContam = false, agora = new Date() } = {}): { mes: Date; total: number }[] {
  const validos = soQueContam ? videos.filter(contaParaMeta) : videos;
  const lista: { mes: Date; total: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const mes = startOfMonth(subMonths(agora, i));
    lista.push({ mes, total: validos.filter((v) => v.data_envio && isSameMonth(v.data_envio, mes)).length });
  }
  return lista;
}
