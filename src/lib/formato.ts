import { differenceInCalendarDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function data(d: Date | null | undefined): string {
  return d ? format(d, "dd/MM/yyyy", { locale: ptBR }) : "—";
}

export function dataHora(d: Date | null | undefined): string {
  return d ? format(d, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : "—";
}

/** "04/12" no ano corrente; "04/12/25" em outro ano. */
export function dataCurta(d: Date | null | undefined, agora = new Date()): string {
  if (!d) return "—";
  return format(d, d.getFullYear() === agora.getFullYear() ? "dd/MM" : "dd/MM/yy", { locale: ptBR });
}

/** Dias de calendário desde a data (0 = hoje); null sem data. */
export function diasDesde(d: Date | null | undefined, agora = new Date()): number | null {
  return d ? Math.max(0, differenceInCalendarDays(agora, d)) : null;
}

/** "1 dia", "6 dias". */
export function dias(n: number): string {
  return n === 1 ? "1 dia" : `${n} dias`;
}

/** "dezembro de 2026", para o meio da frase. */
export function mesAno(d: Date): string {
  return format(d, "MMMM 'de' yyyy", { locale: ptBR });
}

/** "Dezembro de 2026", para início de linha (a classe CSS capitalize deixaria "De" maiúsculo). */
export function mesAnoInicio(d: Date): string {
  const t = mesAno(d);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function mesCurto(d: Date): string {
  return format(d, "MMM/yy", { locale: ptBR });
}

const REAL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function reais(v: number): string {
  return REAL.format(Number.isFinite(v) ? v : 0);
}

const NUMERO = new Intl.NumberFormat("pt-BR");
export function numero(v: number): string {
  return NUMERO.format(Number.isFinite(v) ? v : 0);
}

/** "Bom dia" até 12h, "Boa tarde" até 18h, depois "Boa noite". */
export function saudacao(agora = new Date()): string {
  const h = agora.getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

/** "Hoje", "Ontem", "há N dias" ou "Nunca acessou". */
export function ultimoAcesso(d: Date | null | undefined): string {
  const n = diasDesde(d);
  if (n === null) return "Nunca acessou";
  if (n === 0) return "Hoje";
  if (n === 1) return "Ontem";
  return `Há ${n} dias`;
}

/** Texto para busca: minúsculas e sem acentos. */
export function semAcento(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function contem(texto: string, busca: string): boolean {
  return semAcento(texto).includes(semAcento(busca.trim()));
}

/**
 * Link do WhatsApp para um telefone brasileiro. Com 10 ou 11 dígitos põe o 55;
 * com 12 ou 13 assume que já tem o código do país. Fora disso devolve null.
 */
export function linkWhatsApp(telefone: string, mensagem: string): string | null {
  const digitos = telefone.replace(/\D/g, "");
  let numeroCompleto: string;
  if (digitos.length === 10 || digitos.length === 11) numeroCompleto = `55${digitos}`;
  else if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) numeroCompleto = digitos;
  else return null;
  return `https://wa.me/${numeroCompleto}?text=${encodeURIComponent(mensagem)}`;
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  return ((partes[0][0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

export function tamanhoArquivo(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2).replace(/\.?0+$/, "").replace(".", ",")} GB`;
}

/** Nome para exibir: o display_name ou o começo do e-mail. */
export function nomeExibicao(u: { display_name?: string; email?: string } | null | undefined): string {
  if (!u) return "Usuário removido";
  return u.display_name?.trim() || u.email?.split("@")[0] || "Sem nome";
}
