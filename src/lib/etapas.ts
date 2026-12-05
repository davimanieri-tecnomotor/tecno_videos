import { dataCurta, diasDesde } from "./formato";
import { STATUS } from "./status";
import type { Video } from "./tipos";

/**
 * As 5 etapas do vídeo, com o mesmo nome em todas as telas (parceiro, admin, gestor e CSV).
 * São só rótulos: o banco continua gravando os status do app Flutter (src/lib/status.ts).
 *
 *   1 Em análise  ← Pendente
 *   2 Aprovado    ← Aceito
 *   3 Em edição   ← editando
 *   4 Pronto      ← editado, com a publicação marcada para o futuro ou sem data
 *   5 Publicado   ← editado, com a data de publicação já passada
 *   Recusado fica fora da sequência e sempre leva o motivo.
 */
export type ChaveEtapa = "analise" | "aprovado" | "edicao" | "pronto" | "publicado" | "recusado" | "desconhecido";

export interface Etapa {
  chave: ChaveEtapa;
  /** Posição na sequência; null para Recusado e status desconhecido. */
  n: 1 | 2 | 3 | 4 | 5 | null;
  rotulo: string;
}

export const ETAPA: Record<ChaveEtapa, Etapa> = {
  analise: { chave: "analise", n: 1, rotulo: "Em análise" },
  aprovado: { chave: "aprovado", n: 2, rotulo: "Aprovado" },
  edicao: { chave: "edicao", n: 3, rotulo: "Em edição" },
  pronto: { chave: "pronto", n: 4, rotulo: "Pronto" },
  publicado: { chave: "publicado", n: 5, rotulo: "Publicado" },
  recusado: { chave: "recusado", n: null, rotulo: "Recusado" },
  desconhecido: { chave: "desconhecido", n: null, rotulo: "Status desconhecido" },
};

/** As 5 etapas da sequência, em ordem. */
export const ETAPAS: Etapa[] = [ETAPA.analise, ETAPA.aprovado, ETAPA.edicao, ETAPA.pronto, ETAPA.publicado];

type DadosEtapa = Pick<Video, "status" | "data_programada">;

/** Publicado: editado e com a data de publicação já passada. */
export function lancado(v: DadosEtapa, agora = new Date()): boolean {
  return v.status === STATUS.editado && !!v.data_programada && v.data_programada <= agora;
}

export function chaveEtapa(v: DadosEtapa, agora = new Date()): ChaveEtapa {
  switch (v.status) {
    case STATUS.pendente:
      return "analise";
    case STATUS.aceito:
      return "aprovado";
    case STATUS.editando:
      return "edicao";
    case STATUS.editado:
      return lancado(v, agora) ? "publicado" : "pronto";
    case STATUS.recusado:
      return "recusado";
    default:
      return "desconhecido";
  }
}

export function etapaDoVideo(v: DadosEtapa, agora = new Date()): Etapa {
  return ETAPA[chaveEtapa(v, agora)];
}

/** Quando o vídeo entrou na etapa em que está. Vídeos antigos podem não ter a data: cai na anterior. */
export function desdeQuando(v: Video, agora = new Date()): Date | null {
  switch (chaveEtapa(v, agora)) {
    case "analise":
      return v.data_envio;
    case "aprovado":
      return v.data_aprovacao ?? v.data_envio;
    case "edicao":
      return v.data_edicao ?? v.data_aprovacao ?? v.data_envio;
    case "pronto":
      return v.data_entrega ?? v.data_edicao;
    case "publicado":
      return v.data_programada;
    case "recusado":
      return v.data_aprovacao; // o admin grava a data da análise também na recusa
    default:
      return null;
  }
}

/**
 * Dias de espera acima do combinado em cada etapa. Acima disso a espera aparece em âmbar.
 * Ajuste aqui se a equipe combinar outro prazo.
 */
export const LIMITE_DIAS: Partial<Record<ChaveEtapa, number>> = { analise: 3, aprovado: 14, edicao: 14 };

/** Dias na etapa atual, e se já passou do limite. */
export function espera(v: Video, agora = new Date()): { dias: number; atrasado: boolean } | null {
  const dias = diasDesde(desdeQuando(v, agora), agora);
  if (dias === null) return null;
  const limite = LIMITE_DIAS[chaveEtapa(v, agora)];
  return { dias, atrasado: limite !== undefined && dias > limite };
}

/** Link publicado: o campo novo, ou, em vídeo entregue pelo Flutter, o único item de `link`. */
export function linkFinal(v: Pick<Video, "link_final" | "link" | "status">): string {
  return v.link_final || (v.status === STATUS.editado ? (v.link[0] ?? "") : "");
}

/** "no Instagram", "no TikTok", "no Youtube". */
function naRede(rede: string): string {
  return rede ? ` no ${rede}` : "";
}

/**
 * Uma frase sobre o que acontece agora com o vídeo, para quem olha.
 * Parceiro: o que a Tecnomotor está fazendo. Equipe: há quanto tempo está ali.
 */
export function frase(v: Video, perspectiva: "parceiro" | "equipe", agora = new Date()): string {
  const chave = chaveEtapa(v, agora);
  const p = perspectiva === "parceiro";
  switch (chave) {
    case "analise":
      return p ? `Enviado em ${dataCurta(v.data_envio, agora)}. A Tecnomotor vai aprovar ou recusar.` : `Enviado em ${dataCurta(v.data_envio, agora)}. Esperando aprovação.`;
    case "aprovado":
      return `Aprovado em ${dataCurta(v.data_aprovacao ?? v.data_envio, agora)}. Na fila da ${p ? "equipe de edição" : "edição"}.`;
    case "edicao":
      return p ? `A equipe está editando desde ${dataCurta(v.data_edicao, agora)}.` : `Em edição desde ${dataCurta(v.data_edicao, agora)}.`;
    case "pronto":
      return v.data_programada
        ? `Pronto. A publicação está marcada para ${dataCurta(v.data_programada, agora)}${naRede(v.rede)}.`
        : "Pronto. Falta marcar a data de publicação.";
    case "publicado":
      return `No ar${naRede(v.rede)} desde ${dataCurta(v.data_programada, agora)}.`;
    case "recusado":
      return v.motivo_recusa ? `Motivo: ${v.motivo_recusa}` : "A Tecnomotor não informou o motivo.";
    default:
      return p ? "Não conseguimos ler a etapa deste vídeo. Fale com a equipe Tecnomotor." : `O status gravado ("${v.status_gravado}") não é reconhecido.`;
  }
}
