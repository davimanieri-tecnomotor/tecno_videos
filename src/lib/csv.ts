import { format } from "date-fns";
import { etapaDoVideo } from "./etapas";
import { nomeExibicao } from "./formato";
import { ORDEM_CSV } from "./status";
import type { Usuario, Video } from "./tipos";

const d = (x: Date | null) => (x ? format(x, "dd/MM/yy") : "");

/** Campo CSV com aspas escapadas, sem perder vírgula, aspas nem quebra de linha (corrige o F18 original). */
function campo(v: string | number): string {
  const s = String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Relatório de atividades (F18): uma linha por vídeo, ordenado pelo status como no app
 * original e, dentro do status, pelo envio mais recente. Separador ";" para o Excel em português.
 */
export function gerarCsvVideos(videos: Video[], usuarios: Usuario[]): string {
  const porId = new Map(usuarios.map((u) => [u.id, u]));
  const ordenados = [...videos].sort((a, b) => {
    const s = ORDEM_CSV.indexOf(a.status) - ORDEM_CSV.indexOf(b.status);
    return s !== 0 ? s : (b.data_envio?.getTime() ?? 0) - (a.data_envio?.getTime() ?? 0);
  });
  const cabecalho = [
    "Número",
    "Usuário",
    "Data Envio",
    "Tema",
    "Observações",
    "Status",
    "Data Aprovação",
    "Entrega",
    "Data Programada",
    "Rede",
    "Categorias",
    "Motivo da recusa",
    "Links",
  ];
  const linhas = ordenados.map((v, i) =>
    [
      i + 1,
      nomeExibicao(v.user ? porId.get(v.user.id) : null),
      d(v.data_envio),
      v.tema,
      v.observacoes,
      etapaDoVideo(v).rotulo.toUpperCase(), // separa PRONTO de PUBLICADO pela data de publicação
      d(v.data_aprovacao),
      d(v.data_entrega),
      d(v.data_programada),
      v.rede,
      v.categoria.join(", "),
      v.motivo_recusa,
      (v.link_final ? [v.link_final] : v.link).join(" "),
    ]
      .map(campo)
      .join(";"),
  );
  return "﻿" + [cabecalho.map(campo).join(";"), ...linhas].join("\r\n");
}

export function baixarArquivo(conteudo: string, nome: string, tipo = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}
