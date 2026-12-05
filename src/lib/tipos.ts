import type { DocumentReference } from "firebase/firestore";
import type { StatusVideo } from "./status";

/**
 * Tipos do domínio, com os mesmos nomes de campo gravados pelo app Flutter.
 * Campos marcados "novo" só existem a partir deste app; são aditivos e o Flutter os ignora.
 */

export const NIVEIS_ACESSO = [
  "Usuário",
  "Administrador",
  "Gestor de vídeos",
  "Teste",
  "Possível parceiro",
] as const;
export type NivelAcesso = (typeof NIVEIS_ACESSO)[number];

export const REDES = ["Instagram", "TikTok", "Youtube"] as const;
export type Rede = (typeof REDES)[number];

export const CONTRATOS = ["Assinado", "Pendente"] as const;

export interface Usuario {
  id: string;
  ref: DocumentReference;
  email: string;
  display_name: string;
  photo_url: string;
  uid: string;
  phone_number: string;
  created_time: Date | null;
  ultimo_login: Date | null;
  /** Texto como gravado; papel() normaliza para NivelAcesso. */
  nivel_acesso: string;
  observacao: string;
  /** Vídeos por mês. Zero ou negativo = sem meta. */
  meta: number;
  contrato: string;
  especialidades: string[];
  tipo_user: string[];
  regiaoAtuacao: string[];
  produtos: DocumentReference[];
  termosImagem: boolean;
  data_aceite_termo: Date | null;
  /** novo: versão do texto do termo aceito. */
  termos_versao: string;
  /** false bloqueia o login. */
  status: boolean;
  arquivo_contrato: string;
  /** novo: mudanças de meta feitas pelo app novo, da mais antiga para a mais recente (spec 001). */
  historico_meta: MudancaMeta[];
}

/** novo: uma mudança de meta. O Flutter não grava isto; ver metaDoMes em lib/metas.ts. */
export interface MudancaMeta {
  /** Meta antes da mudança (0 = sem meta). */
  de: number;
  /** Meta depois da mudança (0 = sem meta). */
  para: number;
  em: Date;
  /** uid de quem mudou. */
  por: string;
}

/** novo: arquivo bruto enviado pelo parceiro, com o caminho no Storage para poder apagar. */
export interface ArquivoBruto {
  url: string;
  caminho: string;
  nome: string;
  tamanho: number;
}

/** novo: registro de cada mudança de status. */
export interface EventoStatus {
  de: string | null;
  para: string;
  por: string;
  em: Date | null;
  motivo?: string;
}

export interface Video {
  id: string;
  ref: DocumentReference;
  user: DocumentReference | null;
  data_envio: Date | null;
  tema: string;
  observacoes: string;
  /** Status normalizado (aceita "Editado", "aceito" etc. gravados pelo Flutter). */
  status: StatusVideo;
  /** Texto exatamente como está no documento. */
  status_gravado: string;
  aprovado_por: DocumentReference | null;
  data_aprovacao: Date | null;
  /** Antes da entrega: URLs dos brutos. Depois: só o link final (compatível com o Flutter). */
  link: string[];
  data_edicao: Date | null;
  data_entrega: Date | null;
  rede: string;
  data_programada: Date | null;
  categoria: string[];
  /** novo */
  arquivos_brutos: ArquivoBruto[];
  /** novo: link publicado, separado dos brutos. */
  link_final: string;
  /** novo */
  motivo_recusa: string;
  /** novo */
  historico_status: EventoStatus[];
  /** novo: id do vídeo recusado que este reenvia. */
  reenvio_de: string;
  /** novo: sugestão de pauta que originou o vídeo. */
  sugestao: DocumentReference | null;
}

export interface Sugestao {
  id: string;
  ref: DocumentReference;
  titulo: string;
  descricao: string;
  criado_em: Date | null;
  user: DocumentReference | null;
  feito: boolean;
  criador: string;
}

export interface ItemCatalogo {
  id: string;
  ref: DocumentReference;
  nome: string;
}

export interface Produto {
  id: string;
  ref: DocumentReference;
  nome: string;
  codigo: string;
  valor: number;
  estoque: string;
  dataCriacao: Date | null;
}

export interface ProdutoTicket {
  id: string;
  ref: DocumentReference;
  nome: string;
  codigo: string;
  valor: number;
  /** Meta de quantidade para o cupom. */
  qtd: number;
  id_custom: string;
}

export interface Ticket {
  id: string;
  ref: DocumentReference;
  produto: DocumentReference | null;
  /** Código do cupom. */
  nome: string;
  user: DocumentReference | null;
  /** Validade em meses. */
  tempo: number;
  dataCriacao: Date | null;
  dataFim: Date | null;
  id_produto_custom: string;
  /** Quantidade já comprada com o cupom. */
  qtd: number;
}

export interface Receita {
  id: string;
  ref: DocumentReference;
  preco: number;
  descricao: string;
  data: Date | null;
  user: DocumentReference | null;
}

export interface Dever {
  id: string;
  ref: DocumentReference;
  descricao: string;
  data: Date | null;
  user: DocumentReference | null;
}

export interface RegistroRede {
  data: Date | null;
  inscritos: number;
  visualizacao: number;
}

export interface RedeSocial {
  id: string;
  ref: DocumentReference;
  user: DocumentReference | null;
  nome: string;
  historico: RegistroRede[];
}
