import { tamanhoArquivo } from "./formato";
import { STATUS } from "./status";
import type { Video } from "./tipos";

/**
 * Envio e reenvio (docs/specs/requisitos/03-envio.md).
 * ENV-02: de 1 a 5 arquivos por vídeo, MP4 ou MOV, até 2 GB cada.
 */
export const MAX_ARQUIVOS = 5;
/** Limite por arquivo adotado no app novo; o original não tinha. */
export const MAX_BYTES = 2 * 1024 * 1024 * 1024;
export const TIPOS_ACEITOS = ".mp4,.mov,video/mp4,video/quicktime";

type ArquivoEscolhido = Pick<File, "name" | "type" | "size">;

/** MP4 ou MOV, pela extensão ou pelo tipo que o aparelho informa (o iPhone às vezes manda nome sem extensão). */
export function ehVideoAceito(f: Pick<File, "name" | "type">): boolean {
  return /\.(mp4|mov)$/i.test(f.name) || f.type === "video/mp4" || f.type === "video/quicktime";
}

/**
 * Separa, dos arquivos escolhidos, os que entram no vídeo (ENV-02) e os avisos para o parceiro.
 * `jaTem` = arquivos que o vídeo já tem. Passando do limite, entram os primeiros da escolha.
 */
export function triarArquivos<F extends ArquivoEscolhido>(escolhidos: F[], jaTem: number): { aceitos: F[]; avisos: string[] } {
  const livres = Math.max(0, MAX_ARQUIVOS - jaTem);
  const avisos: string[] = [];
  if (escolhidos.length > livres) {
    avisos.push(
      livres === 0
        ? `Cada vídeo aceita até ${MAX_ARQUIVOS} arquivos. Nenhum foi adicionado.`
        : `Cada vídeo aceita até ${MAX_ARQUIVOS} arquivos. Só ${livres === 1 ? "o primeiro foi adicionado" : `os ${livres} primeiros foram adicionados`}.`,
    );
  }
  const aceitos: F[] = [];
  for (const f of escolhidos.slice(0, livres)) {
    if (!ehVideoAceito(f)) avisos.push(`"${f.name}" não é MP4 nem MOV.`);
    else if (f.size > MAX_BYTES) avisos.push(`"${f.name}" tem ${tamanhoArquivo(f.size)}. O limite é ${tamanhoArquivo(MAX_BYTES)} por arquivo.`);
    else aceitos.push(f);
  }
  return { aceitos, avisos };
}

/** O reenvio de um recusado, se já existe. ENV-05: cada recusado tem um só. */
export function reenvioDe<V extends Pick<Video, "reenvio_de">>(videos: V[], recusadoId: string): V | null {
  return videos.find((v) => v.reenvio_de === recusadoId) ?? null;
}

/** Recusado que ainda não ganhou reenvio (ENV-05). Garantido só na interface: as regras do banco não impedem um segundo. */
export function podeReenviar(v: Pick<Video, "id" | "status">, videos: Pick<Video, "reenvio_de">[]): boolean {
  return v.status === STATUS.recusado && !reenvioDe(videos, v.id);
}
