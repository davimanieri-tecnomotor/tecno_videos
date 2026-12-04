"use client";

import { query, where } from "firebase/firestore";
import {
  COL,
  col,
  convCatalogo,
  convDever,
  convProduto,
  convProdutoTicket,
  convReceita,
  convRede,
  convSugestao,
  convTicket,
  convUsuario,
  convVideo,
  maisRecentes,
  porNome,
  refUsuario,
  type ColecaoCatalogo,
} from "./db";
import { useLista } from "./hooks";

/*
 * Consultas em tempo real. Só igualdade num campo, ordenação no cliente:
 * assim nenhuma consulta exige índice composto novo no projeto de produção.
 */

export function useVideosDoUsuario(uid: string | null) {
  const r = useLista(uid ? `videos-de:${uid}` : null, () =>
    query(col(COL.video, convVideo), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: maisRecentes(r.dados, (v) => v.data_envio) };
}

export function useTodosVideos(ativo = true) {
  const r = useLista(ativo ? "videos" : null, () => col(COL.video, convVideo));
  return { ...r, dados: maisRecentes(r.dados, (v) => v.data_envio) };
}

export function useTodosUsuarios(ativo = true) {
  const r = useLista(ativo ? "usuarios" : null, () => col(COL.user, convUsuario));
  return {
    ...r,
    dados: [...r.dados].sort((a, b) => (a.display_name || a.email).localeCompare(b.display_name || b.email, "pt-BR")),
  };
}

export function useCatalogo(colecao: ColecaoCatalogo) {
  const r = useLista(`catalogo:${colecao}`, () => col(colecao, convCatalogo));
  return { ...r, dados: porNome(r.dados.filter((i) => i.nome.trim())) };
}

export function useProdutos() {
  const r = useLista("produtos", () => col(COL.produtos, convProduto));
  return { ...r, dados: porNome(r.dados) };
}

export function useProdutosTicket() {
  const r = useLista("produtos_ticket", () => col(COL.produtosTicket, convProdutoTicket));
  return { ...r, dados: porNome(r.dados) };
}

export function useSugestoesDoUsuario(uid: string | null) {
  const r = useLista(uid ? `sugestoes-de:${uid}` : null, () =>
    query(col(COL.sugestao, convSugestao), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: maisRecentes(r.dados, (s) => s.criado_em) };
}

export function useTodosTickets(ativo = true) {
  return useLista(ativo ? "tickets" : null, () => col(COL.ticket, convTicket));
}

export function useTicketsDoUsuario(uid: string | null) {
  const r = useLista(uid ? `tickets-de:${uid}` : null, () =>
    query(col(COL.ticket, convTicket), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: maisRecentes(r.dados, (t) => t.dataFim) };
}

export function useReceitasDoUsuario(uid: string | null) {
  const r = useLista(uid ? `receitas-de:${uid}` : null, () =>
    query(col(COL.receita, convReceita), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: maisRecentes(r.dados, (x) => x.data) };
}

export function useDeveresDoUsuario(uid: string | null) {
  const r = useLista(uid ? `deveres-de:${uid}` : null, () =>
    query(col(COL.deveres, convDever), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: maisRecentes(r.dados, (x) => x.data) };
}

export function useRedesDoUsuario(uid: string | null) {
  const r = useLista(uid ? `redes-de:${uid}` : null, () =>
    query(col(COL.redeSocial, convRede), where("user", "==", refUsuario(uid!))),
  );
  return { ...r, dados: porNome(r.dados) };
}
