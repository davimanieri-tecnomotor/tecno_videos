import { addYears, format } from "date-fns";

/** Finalizar a edição (docs/specs/requisitos/02-fluxo-do-video.md, VID-06). */

/** Link do vídeo pronto: endereço completo, começando com http:// ou https://. */
export function linkEntregaValido(link: string): boolean {
  return /^https?:\/\/\S+\.\S+/i.test(link.trim());
}

/** Maior data de publicação aceita, no formato do campo datetime-local: 1 ano a partir de agora. */
export function maximoPublicacao(agora = new Date()): string {
  return format(addYears(agora, 1), "yyyy-MM-dd'T'HH:mm");
}

/** Data de publicação preenchida e até 1 ano a partir de agora; no passado vale (o vídeo já entra como Publicado). */
export function dataPublicacaoValida(quando: string, agora = new Date()): boolean {
  return !!quando && quando <= maximoPublicacao(agora);
}
