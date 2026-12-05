import { Timestamp, type QueryDocumentSnapshot } from "firebase/firestore";
import { describe, expect, it } from "vitest";
import { d, ref } from "@/testes/fabrica";
import { convUsuario, convVideo } from "./db";
import { STATUS } from "./status";

// docs/specs/principios.md (1) e requisitos/08-nao-funcionais.md (RNF-01): o banco é compartilhado
// com o app Flutter. Documento antigo, campo faltando ou de outro tipo nunca quebra a tela.
const doc = (dados: Record<string, unknown>) =>
  ({ id: "doc1", ref: ref("doc1"), data: () => dados }) as unknown as QueryDocumentSnapshot;
const ts = (data: Date) => Timestamp.fromDate(data);

describe("RNF-01 · usuário gravado pelo Flutter", () => {
  it("documento quase vazio vira uma ficha com padrões seguros", () => {
    const u = convUsuario.fromFirestore(doc({ email: "carla@teste.local" }));
    expect(u).toMatchObject({
      id: "doc1",
      email: "carla@teste.local",
      meta: -1, // sem meta (MET-01)
      contrato: "Pendente",
      status: false,
      termosImagem: false,
      termos_versao: "",
      especialidades: [],
      historico_meta: [], // sem histórico: a meta atual vale para todos os meses (spec 001, critério 6)
      created_time: null,
    });
  });

  it("campo de outro tipo é ignorado", () => {
    const u = convUsuario.fromFirestore(doc({ meta: "4", status: "true", especialidades: ["Injeção", 3, null], created_time: "2026-01-01" }));
    expect(u).toMatchObject({ meta: -1, status: false, especialidades: ["Injeção"], created_time: null });
  });

  it("datas do Firestore viram Date", () => {
    expect(convUsuario.fromFirestore(doc({ created_time: ts(d(2026, 8, 20)) })).created_time).toEqual(d(2026, 8, 20));
  });
});

describe("MET-06 · leitura do histórico de meta (spec 001)", () => {
  it("ordena por data e descarta entrada sem data ou sem meta nova", () => {
    const u = convUsuario.fromFirestore(
      doc({
        historico_meta: [
          { de: 6, para: 5, em: ts(d(2026, 11, 20)), por: "admin" },
          { de: 4, para: 6, em: ts(d(2026, 11, 3)), por: "admin" },
          { de: 5, para: 7, por: "admin" }, // sem data
          { de: 5, para: "8", em: ts(d(2026, 11, 25)) }, // meta nova não é número
          "lixo",
          null,
        ],
      }),
    );
    expect(u.historico_meta).toEqual([
      { de: 4, para: 6, em: d(2026, 11, 3), por: "admin" },
      { de: 6, para: 5, em: d(2026, 11, 20), por: "admin" },
    ]);
  });

  it("meta negativa vira 0 (sem meta)", () => {
    const u = convUsuario.fromFirestore(doc({ historico_meta: [{ de: -1, para: -3, em: ts(d(2026, 11, 3)), por: "admin" }] }));
    expect(u.historico_meta[0]).toMatchObject({ de: 0, para: 0 });
  });

  it("campo que não é lista vira lista vazia", () => {
    expect(convUsuario.fromFirestore(doc({ historico_meta: { de: 1 } })).historico_meta).toEqual([]);
  });
});

describe("RNF-01 · vídeo gravado pelo Flutter", () => {
  it("aceita as variações de status e guarda o texto original", () => {
    const v = convVideo.fromFirestore(doc({ status: "Editado" }));
    expect(v.status).toBe(STATUS.editado);
    expect(v.status_gravado).toBe("Editado");
  });

  it("o marcador \"Excluido\" que o Flutter deixava em link não é URL e sai da lista", () => {
    const v = convVideo.fromFirestore(doc({ link: ["https://storage/bruto.mp4", "Excluido", 7] }));
    expect(v.link).toEqual(["https://storage/bruto.mp4"]);
  });

  it("campos novos ausentes viram vazios; arquivo bruto sem URL é descartado", () => {
    const v = convVideo.fromFirestore(doc({ tema: "Freio motor", arquivos_brutos: [{ nome: "sem-url.mp4" }, { url: "https://x/a.mp4", nome: "a.mp4", tamanho: 10 }] }));
    expect(v).toMatchObject({ tema: "Freio motor", motivo_recusa: "", reenvio_de: "", link_final: "", historico_status: [], categoria: [], data_envio: null });
    expect(v.arquivos_brutos).toEqual([{ url: "https://x/a.mp4", caminho: "", nome: "a.mp4", tamanho: 10 }]);
  });
});
