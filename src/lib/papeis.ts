import type { NivelAcesso, Usuario } from "./tipos";

/**
 * Regras de papel da interface. A autorização de verdade fica nas regras do
 * Firestore e do Storage (firestore.rules / storage.rules); isto só decide o que mostrar.
 */

export type Area = "parceiro" | "admin" | "gestor";

const NORMALIZADO: Record<string, NivelAcesso> = {
  "usuário": "Usuário",
  usuario: "Usuário",
  administrador: "Administrador",
  "gestor de vídeos": "Gestor de vídeos",
  "gestor de videos": "Gestor de vídeos",
  teste: "Teste",
  "possível parceiro": "Possível parceiro",
  "possivel parceiro": "Possível parceiro",
};

/** Papel do usuário; texto desconhecido ou vazio vira "Possível parceiro" (sem acesso). */
export function papel(u: Pick<Usuario, "nivel_acesso"> | null | undefined): NivelAcesso {
  const chave = (u?.nivel_acesso ?? "").trim().toLowerCase();
  return NORMALIZADO[chave] ?? "Possível parceiro";
}

/** Áreas que cada papel acessa. "Teste" é a conta de QA e vê tudo. */
export const AREAS_POR_PAPEL: Record<NivelAcesso, Area[]> = {
  "Usuário": ["parceiro"],
  Administrador: ["admin"],
  "Gestor de vídeos": ["gestor"],
  Teste: ["admin", "gestor", "parceiro"],
  "Possível parceiro": [],
};

export function podeAcessar(u: Usuario | null, area: Area): boolean {
  return !!u && AREAS_POR_PAPEL[papel(u)].includes(area);
}

/** Página inicial de cada papel depois do login. */
export function inicioDoPapel(u: Usuario): string {
  const areas = AREAS_POR_PAPEL[papel(u)];
  if (areas.includes("admin")) return "/admin";
  if (areas.includes("gestor")) return "/gestor";
  if (areas.includes("parceiro")) return "/parceiro";
  return "/conta"; // sem área: a área logada mostra o aviso de acesso não liberado
}

/** O termo de imagem vale para quem envia vídeo com a própria imagem. */
export function exigeTermo(u: Usuario): boolean {
  return AREAS_POR_PAPEL[papel(u)].includes("parceiro");
}

export const VERSAO_TERMO = "1";

/** Termo aceito na versão atual. Aceites do app Flutter, sem versão, valem como versão 1. */
export function termoAceito(u: Usuario): boolean {
  return u.termosImagem === true && (u.termos_versao || "1") === VERSAO_TERMO;
}

export const TEXTO_TERMO = `Ao prosseguir, declaro que AUTORIZO, de forma gratuita, a Tecnomotor Eletrônica do Brasil S.A., Tecnomotor Distribuidora S.A. e Tec5 – Serviços Administrativos LTDA a utilizar minha imagem (fotos, vídeos ou registros documentais) em campanhas promocionais, publicitárias e institucionais, tanto no Brasil quanto no exterior.

Esta autorização abrange o uso da minha imagem em mídias impressas e digitais, como folders, redes sociais, sites, cartões e comerciais, enquanto perdurar a relação contratual entre as partes (ex: contrato de trabalho, prestação de serviços ou parcerias comerciais).

Estou ciente e de acordo com os termos do artigo 20 do Código Civil (Lei 10.406/2002), artigo 7º, inciso I da LGPD (Lei 13.709/2018) e artigo 5º, inciso X da Constituição Federal de 1988. Reconheço que não haverá qualquer tipo de indenização ou remuneração pela utilização da minha imagem nos termos aqui definidos.`;
