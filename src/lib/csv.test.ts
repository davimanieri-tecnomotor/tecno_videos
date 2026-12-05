import { describe, expect, it } from "vitest";
import { d, ref, usuario, video } from "@/testes/fabrica";
import { gerarCsvVideos } from "./csv";
import { STATUS } from "./status";

// docs/specs/requisitos/07-cadastros-e-relatorios.md, CAD-04
const paulo = usuario({ id: "paulo", display_name: "Paulo Parceiro" });
const linhas = (csv: string) => csv.replace(/^﻿/, "").split("\r\n");

describe("CAD-04 · exportação CSV", () => {
  it("começa com BOM e usa ; como separador, para o Excel em português", () => {
    const csv = gerarCsvVideos([], []);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(linhas(csv)[0]).toBe("Número;Usuário;Data Envio;Tema;Observações;Status;Data Aprovação;Entrega;Data Programada;Rede;Categorias;Motivo da recusa;Links");
  });

  it("status com o nome da etapa em caixa alta, separando PRONTO de PUBLICADO", () => {
    const pronto = video({ status: STATUS.editado, data_programada: d(2099, 1, 1), data_envio: d(2026, 11, 2) });
    const publicado = video({ status: STATUS.editado, data_programada: d(2020, 1, 1), data_envio: d(2026, 11, 1) });
    const status = linhas(gerarCsvVideos([pronto, publicado], [paulo])).slice(1).map((l) => l.split(";")[5]);
    expect(status).toEqual(["PRONTO", "PUBLICADO"]);
  });

  it("aspas, ponto e vírgula e quebra de linha não quebram as colunas", () => {
    const v = video({ user: ref("paulo"), tema: 'Teste "rápido"; parte 1', observacoes: "linha 1\nlinha 2", data_envio: d(2026, 11, 3) });
    const csv = gerarCsvVideos([v], [paulo]);
    expect(csv).toContain(';"Teste ""rápido""; parte 1";"linha 1\nlinha 2";');
  });

  it("uma linha por vídeo, na ordem do app original e, no mesmo status, do envio mais recente", () => {
    const videos = [
      video({ tema: "Recusado", status: STATUS.recusado, data_envio: d(2026, 11, 9) }),
      video({ tema: "Análise antiga", status: STATUS.pendente, data_envio: d(2026, 11, 1) }),
      video({ tema: "Análise nova", status: STATUS.pendente, data_envio: d(2026, 11, 8) }),
      video({ tema: "Edição", status: STATUS.editando, data_envio: d(2026, 11, 5) }),
    ];
    const temas = linhas(gerarCsvVideos(videos, [paulo])).slice(1).map((l) => l.split(";")[3]);
    expect(temas).toEqual(["Análise nova", "Análise antiga", "Edição", "Recusado"]);
  });

  it("dono e datas legíveis; dono que não existe mais aparece como removido", () => {
    const meu = video({ user: ref("paulo"), data_envio: d(2026, 11, 3) });
    const orfao = video({ user: ref("sumiu"), data_envio: d(2026, 11, 2) });
    const [l1, l2] = linhas(gerarCsvVideos([meu, orfao], [paulo])).slice(1).map((l) => l.split(";"));
    expect(l1.slice(0, 3)).toEqual(["1", "Paulo Parceiro", "03/11/26"]);
    expect(l2[1]).toBe("Usuário removido");
  });

  it("links: o link final, quando existe; senão, os brutos", () => {
    const entregue = video({ status: STATUS.editado, link_final: "https://instagram.com/p/1", link: ["https://bruto/1"], data_envio: d(2026, 11, 3) });
    const emAnalise = video({ link: ["https://bruto/a", "https://bruto/b"], data_envio: d(2026, 11, 2) });
    const links = linhas(gerarCsvVideos([entregue, emAnalise], [])).slice(1).map((l) => l.split(";")[12]);
    expect(links).toEqual(["https://bruto/a https://bruto/b", "https://instagram.com/p/1"]);
  });
});
