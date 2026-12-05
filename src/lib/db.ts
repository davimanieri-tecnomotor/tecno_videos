import {
  collection,
  doc,
  DocumentReference,
  Timestamp,
  type DocumentData,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { firebase } from "./firebase";
import { normalizarStatus } from "./status";
import type {
  ArquivoBruto,
  Dever,
  EventoStatus,
  ItemCatalogo,
  MudancaMeta,
  Produto,
  ProdutoTicket,
  Receita,
  RedeSocial,
  Sugestao,
  Ticket,
  Usuario,
  Video,
} from "./tipos";

/** Nomes das coleções, iguais aos do app Flutter. */
export const COL = {
  user: "User",
  video: "Video",
  sugestao: "sugestao_videos",
  redeSocial: "rede_social",
  produtos: "produtos",
  produtosTicket: "produtos_ticket",
  ticket: "ticket",
  receita: "receita_parceiros",
  deveres: "deveres_parceiro",
  especialidade: "especialidade",
  tipoUsuario: "tipo_usuario",
  regiao: "regiao_atuacao",
  categoriaVideo: "categoriaVideo",
} as const;

export type ColecaoCatalogo = typeof COL.especialidade | typeof COL.tipoUsuario | typeof COL.regiao | typeof COL.categoriaVideo;

// Leitura tolerante: documento antigo, campo faltando ou de outro tipo nunca quebra a tela.
const txt = (v: unknown): string => (typeof v === "string" ? v : "");
const num = (v: unknown, padrao = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : padrao);
const bool = (v: unknown): boolean => v === true;
const dt = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : v instanceof Date ? v : null);
const ref = (v: unknown): DocumentReference | null => (v instanceof DocumentReference ? v : null);
const lista = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const refs = (v: unknown): DocumentReference[] =>
  Array.isArray(v) ? v.filter((x): x is DocumentReference => x instanceof DocumentReference) : [];

function conversor<T extends { id: string; ref: DocumentReference }>(
  ler: (d: DocumentData, s: QueryDocumentSnapshot) => Omit<T, "id" | "ref">,
): FirestoreDataConverter<T> {
  return {
    toFirestore: (o) => o as DocumentData,
    fromFirestore: (s) => ({ id: s.id, ref: s.ref, ...ler(s.data(), s) }) as T,
  };
}

export const convUsuario = conversor<Usuario>((d) => ({
  email: txt(d.email),
  display_name: txt(d.display_name),
  photo_url: txt(d.photo_url),
  uid: txt(d.uid),
  phone_number: txt(d.phone_number),
  created_time: dt(d.created_time),
  ultimo_login: dt(d.ultimo_login),
  nivel_acesso: txt(d.nivel_acesso),
  observacao: txt(d.observacao),
  meta: num(d.meta, -1),
  contrato: txt(d.contrato) || "Pendente",
  especialidades: lista(d.especialidades),
  tipo_user: lista(d.tipo_user),
  regiaoAtuacao: lista(d.regiaoAtuacao),
  produtos: refs(d.produtos),
  termosImagem: bool(d.termosImagem),
  data_aceite_termo: dt(d.data_aceite_termo),
  termos_versao: txt(d.termos_versao),
  status: bool(d.status),
  arquivo_contrato: txt(d.arquivo_contrato),
  historico_meta: mudancasMeta(d.historico_meta),
}));

/** Histórico de meta em ordem de data. Entrada sem data ou sem meta nova é descartada. */
function mudancasMeta(v: unknown): MudancaMeta[] {
  if (!Array.isArray(v)) return [];
  const metaOuZero = (n: number) => (n > 0 ? n : 0);
  return v
    .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    .map((x) => ({ de: metaOuZero(num(x.de)), para: num(x.para, Number.NaN), em: dt(x.em), por: txt(x.por) }))
    .filter((m): m is MudancaMeta => m.em !== null && Number.isFinite(m.para))
    .map((m) => ({ ...m, para: metaOuZero(m.para) }))
    .sort((a, b) => a.em.getTime() - b.em.getTime());
}

function arquivosBrutos(v: unknown): ArquivoBruto[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    .map((x) => ({ url: txt(x.url), caminho: txt(x.caminho), nome: txt(x.nome), tamanho: num(x.tamanho) }))
    .filter((a) => a.url);
}

function eventos(v: unknown): EventoStatus[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    .map((x) => ({
      de: typeof x.de === "string" ? x.de : null,
      para: txt(x.para),
      por: txt(x.por),
      em: dt(x.em),
      motivo: txt(x.motivo) || undefined,
    }));
}

export const convVideo = conversor<Video>((d) => ({
  user: ref(d.user),
  data_envio: dt(d.data_envio),
  tema: txt(d.tema),
  observacoes: txt(d.observacoes),
  status: normalizarStatus(d.status),
  status_gravado: txt(d.status),
  aprovado_por: ref(d.aprovado_por),
  data_aprovacao: dt(d.data_aprovacao),
  // O Flutter deixava o marcador "Excluido" dentro de link (B-I5): não é URL, sai da lista.
  link: lista(d.link).filter((l) => /^https?:\/\//i.test(l.trim())),
  data_edicao: dt(d.data_edicao),
  data_entrega: dt(d.data_entrega),
  rede: txt(d.rede),
  data_programada: dt(d.data_programada),
  categoria: lista(d.categoria),
  arquivos_brutos: arquivosBrutos(d.arquivos_brutos),
  link_final: txt(d.link_final),
  motivo_recusa: txt(d.motivo_recusa),
  historico_status: eventos(d.historico_status),
  reenvio_de: txt(d.reenvio_de),
  sugestao: ref(d.sugestao),
}));

export const convSugestao = conversor<Sugestao>((d) => ({
  titulo: txt(d.titulo),
  descricao: txt(d.descricao),
  criado_em: dt(d.criado_em),
  user: ref(d.user),
  feito: bool(d.feito),
  criador: txt(d.criador),
}));

export const convCatalogo = conversor<ItemCatalogo>((d) => ({ nome: txt(d.nome) }));

export const convProduto = conversor<Produto>((d) => ({
  nome: txt(d.nome),
  codigo: txt(d.codigo),
  valor: num(d.valor),
  estoque: txt(d.estoque),
  dataCriacao: dt(d.dataCriacao),
}));

export const convProdutoTicket = conversor<ProdutoTicket>((d) => ({
  nome: txt(d.nome),
  codigo: txt(d.codigo),
  valor: num(d.valor),
  qtd: num(d.qtd),
  id_custom: txt(d.id_custom),
}));

export const convTicket = conversor<Ticket>((d) => ({
  produto: ref(d.produto),
  nome: txt(d.nome),
  user: ref(d.user),
  tempo: num(d.tempo),
  dataCriacao: dt(d.dataCriacao),
  dataFim: dt(d.dataFim),
  id_produto_custom: txt(d.id_produto_custom),
  qtd: num(d.qtd),
}));

export const convReceita = conversor<Receita>((d) => ({
  preco: num(d.preco),
  descricao: txt(d.descricao),
  data: dt(d.data),
  user: ref(d.user),
}));

export const convDever = conversor<Dever>((d) => ({
  descricao: txt(d.descricao),
  data: dt(d.data),
  user: ref(d.user),
}));

export const convRede = conversor<RedeSocial>((d) => ({
  user: ref(d.user),
  nome: txt(d.nome),
  historico: Array.isArray(d.historico)
    ? d.historico
        .filter((x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null)
        .map((x: Record<string, unknown>) => ({
          data: dt(x.data),
          inscritos: num(x.inscritos),
          visualizacao: num(x.visualizacao),
        }))
        .sort((a: { data: Date | null }, b: { data: Date | null }) => (a.data?.getTime() ?? 0) - (b.data?.getTime() ?? 0))
    : [],
}));

/** Coleção tipada. */
export function col<T>(nome: string, conv: FirestoreDataConverter<T>) {
  return collection(firebase().db, nome).withConverter(conv);
}

export function refUsuario(uid: string): DocumentReference {
  return doc(firebase().db, COL.user, uid);
}

/** Ordena por data decrescente (nulos por último), no cliente, para não exigir índice novo. */
export function maisRecentes<T>(itens: T[], data: (t: T) => Date | null): T[] {
  return [...itens].sort((a, b) => (data(b)?.getTime() ?? 0) - (data(a)?.getTime() ?? 0));
}

export function porNome<T extends { nome: string }>(itens: T[]): T[] {
  return [...itens].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}
