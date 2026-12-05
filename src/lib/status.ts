/**
 * Status do vídeo como enum fechado, com transições permitidas.
 * Os valores são os textos canônicos que o app Flutter grava, para os dois apps
 * conviverem no mesmo banco. A leitura ignora maiúsculas ("Editado", "aceito").
 */
export const STATUS = {
  pendente: "Pendente",
  aceito: "Aceito",
  editando: "editando",
  editado: "editado",
  recusado: "Recusado",
} as const;

export type StatusVideo = (typeof STATUS)[keyof typeof STATUS] | "Desconhecido";

const POR_CHAVE: Record<string, StatusVideo> = {
  pendente: STATUS.pendente,
  aceito: STATUS.aceito,
  editando: STATUS.editando,
  editado: STATUS.editado,
  recusado: STATUS.recusado,
};

/** Converte o texto gravado no status canônico. */
export function normalizarStatus(gravado: unknown): StatusVideo {
  if (typeof gravado !== "string") return "Desconhecido";
  return POR_CHAVE[gravado.trim().toLowerCase()] ?? "Desconhecido";
}

/** Quem pode levar o vídeo de um status a outro. */
export const TRANSICOES: Record<string, { para: StatusVideo; quem: "admin" | "gestor" }[]> = {
  [STATUS.pendente]: [
    { para: STATUS.aceito, quem: "admin" },
    { para: STATUS.recusado, quem: "admin" },
  ],
  [STATUS.aceito]: [
    { para: STATUS.editando, quem: "gestor" },
    { para: STATUS.recusado, quem: "gestor" },
  ],
  [STATUS.editando]: [
    { para: STATUS.editado, quem: "gestor" },
    { para: STATUS.recusado, quem: "gestor" },
  ],
};

export function podeTransitar(de: StatusVideo, para: StatusVideo, quem: "admin" | "gestor"): boolean {
  return (TRANSICOES[de] ?? []).some((t) => t.para === para && t.quem === quem);
}

/** Recusa sempre tem motivo, com pelo menos 5 caracteres (VID-03, D-13). */
export const MINIMO_MOTIVO_RECUSA = 5;

export function motivoRecusaValido(motivo: string): boolean {
  return motivo.trim().length >= MINIMO_MOTIVO_RECUSA;
}

/**
 * Rótulo de um status gravado, com os nomes das etapas (src/lib/etapas.ts).
 * Para o vídeo inteiro use etapaDoVideo, que separa Pronto de Publicado pela data;
 * este rótulo serve onde só há o status, como os eventos do histórico.
 */
export const ROTULO_STATUS: Record<StatusVideo, string> = {
  Pendente: "Em análise",
  Aceito: "Aprovado",
  editando: "Em edição",
  editado: "Pronto",
  Recusado: "Recusado",
  Desconhecido: "Status desconhecido",
};

/** Ordem do relatório CSV, mantida do app original. */
export const ORDEM_CSV: StatusVideo[] = [
  STATUS.pendente,
  STATUS.editando,
  STATUS.aceito,
  STATUS.editado,
  STATUS.recusado,
  "Desconhecido",
];
