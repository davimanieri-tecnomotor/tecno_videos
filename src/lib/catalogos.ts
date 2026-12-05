import { semAcento } from "./formato";

/**
 * Catálogos ligados por nome (docs/specs/requisitos/07-cadastros-e-relatorios.md, CAD-01).
 * Nome repetido não entra, sem diferenciar maiúsculas, acentos e espaços nas pontas ("Diagnóstico" = "diagnostico").
 */
export function nomeJaExiste(nome: string, existentes: string[]): boolean {
  const chave = semAcento(nome.trim());
  return !!chave && existentes.some((e) => semAcento(e.trim()) === chave);
}
