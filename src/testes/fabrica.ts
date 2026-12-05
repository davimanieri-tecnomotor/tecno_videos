import type { DocumentReference } from "firebase/firestore";
import { STATUS } from "@/lib/status";
import type { MudancaMeta, Ticket, Usuario, Video } from "@/lib/tipos";

/**
 * Dados de exemplo para os testes de unidade. Nada aqui é dado real (princípio 8).
 * Datas no fuso local (os testes rodam em America/Sao_Paulo): d(2026, 12, 15) = 15/12/2026 às 10h. Mês de 1 a 12.
 */
export const d = (ano: number, mes: number, dia: number, hora = 10, minuto = 0) => new Date(ano, mes - 1, dia, hora, minuto);

/** Primeiro instante do mês, como o startOfMonth do date-fns. */
export const mes = (ano: number, mes: number) => new Date(ano, mes - 1, 1);

export const ref = (id: string) => ({ id, path: `teste/${id}` }) as unknown as DocumentReference;

let seq = 0;

export function video(campos: Partial<Video> = {}): Video {
  const id = campos.id ?? `v${++seq}`;
  return {
    id,
    ref: ref(id),
    user: ref("parceiro"),
    data_envio: d(2026, 11, 10),
    tema: "Troca de embreagem",
    observacoes: "",
    status: STATUS.pendente,
    status_gravado: campos.status ?? STATUS.pendente,
    aprovado_por: null,
    data_aprovacao: null,
    link: [],
    data_edicao: null,
    data_entrega: null,
    rede: "",
    data_programada: null,
    categoria: [],
    arquivos_brutos: [],
    link_final: "",
    motivo_recusa: "",
    historico_status: [],
    reenvio_de: "",
    sugestao: null,
    ...campos,
  };
}

export function usuario(campos: Partial<Usuario> = {}): Usuario {
  const id = campos.id ?? `u${++seq}`;
  return {
    id,
    ref: ref(id),
    email: `${id}@teste.local`,
    display_name: "Paulo Parceiro",
    photo_url: "",
    uid: id,
    phone_number: "",
    created_time: d(2026, 1, 15),
    ultimo_login: null,
    nivel_acesso: "Usuário",
    observacao: "",
    meta: 4,
    contrato: "Pendente",
    especialidades: [],
    tipo_user: [],
    regiaoAtuacao: [],
    produtos: [],
    termosImagem: true,
    data_aceite_termo: null,
    termos_versao: "1",
    status: true,
    arquivo_contrato: "",
    historico_meta: [],
    ...campos,
  };
}

export const mudanca = (de: number, para: number, em: Date): MudancaMeta => ({ de, para, em, por: "admin" });

export function cupom(campos: Partial<Ticket> = {}): Ticket {
  const id = campos.id ?? `t${++seq}`;
  return {
    id,
    ref: ref(id),
    produto: null,
    nome: id.toUpperCase(),
    user: ref("parceiro"),
    tempo: 3,
    dataCriacao: d(2026, 9, 1),
    dataFim: d(2026, 12, 1),
    id_produto_custom: "scanner",
    qtd: 0,
    ...campos,
  };
}
