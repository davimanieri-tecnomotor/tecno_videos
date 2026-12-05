import { addMonths, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { STATUS } from "./status";
import type { Usuario, Video } from "./tipos";

/**
 * Regra de meta mensal do app novo (corrige B-C1 a B-C4 do mapa):
 * - conta todo vídeo enviado no mês civil (com ano), menos os recusados;
 * - o mês corrente está em aberto: aparece como progresso, nunca como atraso;
 * - um mês fechado abaixo da meta é um mês pendente; não há compensação entre meses;
 * - o primeiro mês cobrado é o seguinte ao cadastro (como no app original).
 * Decisão registrada no README para o negócio confirmar.
 */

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

export function progressoDoMes(u: Usuario, videos: Video[], mes = new Date()): ProgressoMes {
  const enviados = enviadosNoMes(videos, mes);
  const meta = temMeta(u) ? u.meta : 0;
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

/** Meses fechados (até `limite` para trás) em que o parceiro ficou abaixo da meta. */
export function mesesAbaixoDaMeta(u: Usuario, videos: Video[], limite = 6): ProgressoMes[] {
  if (!temMeta(u)) return [];
  return mesesFechadosCobrados(u, limite)
    .map((mes) => progressoDoMes(u, videos, mes))
    .filter((p) => !p.atingida);
}

/** Atrasado = o último mês fechado ficou abaixo da meta. */
export function estaAtrasado(u: Usuario, videos: Video[]): ProgressoMes | null {
  if (!temMeta(u)) return null;
  const [ultimoFechado] = mesesFechadosCobrados(u, 1);
  if (!ultimoFechado) return null;
  const p = progressoDoMes(u, videos, ultimoFechado);
  return p.atingida ? null : p;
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
