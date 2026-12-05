import { describe, expect, it } from "vitest";
import { ETAPA } from "./etapas";
import { motivoRecusaValido, normalizarStatus, podeTransitar, ROTULO_STATUS, STATUS, type StatusVideo } from "./status";

// docs/specs/requisitos/02-fluxo-do-video.md e 08-nao-funcionais.md (RNF-01)

describe("RNF-01 · lê os status como o Flutter grava", () => {
  it.each<[unknown, StatusVideo]>([
    ["Pendente", STATUS.pendente],
    ["PENDENTE", STATUS.pendente],
    ["aceito", STATUS.aceito],
    [" Aceito ", STATUS.aceito],
    ["Editando", STATUS.editando],
    ["Editado", STATUS.editado],
    ["recusado", STATUS.recusado],
    ["Excluido", "Desconhecido"],
    ["", "Desconhecido"],
    [undefined, "Desconhecido"],
    [3, "Desconhecido"],
  ])("%j → %s", (gravado, esperado) => {
    expect(normalizarStatus(gravado)).toBe(esperado);
  });

  it("grava os textos canônicos do Flutter", () => {
    expect(Object.values(STATUS)).toEqual(["Pendente", "Aceito", "editando", "editado", "Recusado"]);
  });
});

describe("VID-02 · quem leva o vídeo de uma etapa a outra", () => {
  it.each<[StatusVideo, StatusVideo, "admin" | "gestor"]>([
    [STATUS.pendente, STATUS.aceito, "admin"],
    [STATUS.pendente, STATUS.recusado, "admin"],
    [STATUS.aceito, STATUS.editando, "gestor"],
    [STATUS.aceito, STATUS.recusado, "gestor"],
    [STATUS.editando, STATUS.editado, "gestor"],
    [STATUS.editando, STATUS.recusado, "gestor"],
  ])("%s → %s: %s pode", (de, para, quem) => {
    expect(podeTransitar(de, para, quem)).toBe(true);
  });

  it.each<[StatusVideo, StatusVideo, "admin" | "gestor"]>([
    [STATUS.pendente, STATUS.aceito, "gestor"], // só o admin aprova
    [STATUS.aceito, STATUS.editando, "admin"], // só o gestor começa a edição
    [STATUS.editando, STATUS.aceito, "gestor"], // não há volta de etapa
    [STATUS.editado, STATUS.recusado, "gestor"], // Pronto não tem ação
    [STATUS.editado, STATUS.editando, "gestor"],
    [STATUS.recusado, STATUS.pendente, "admin"], // recusado só volta como reenvio (vídeo novo)
    ["Desconhecido", STATUS.aceito, "admin"],
  ])("%s → %s: %s não pode", (de, para, quem) => {
    expect(podeTransitar(de, para, quem)).toBe(false);
  });
});

describe("VID-03 · recusa sempre tem motivo", () => {
  it.each([
    ["ruim", false],
    ["  ruim  ", false],
    ["", false],
    ["ruim!", true],
    ["Áudio cortado no fim.", true],
  ])("motivo %j → válido: %s", (motivo, esperado) => {
    expect(motivoRecusaValido(motivo)).toBe(esperado);
  });
});

describe("VID-01 · o mesmo nome em todo lugar", () => {
  it("o rótulo do status gravado é o nome da etapa", () => {
    expect(ROTULO_STATUS).toEqual({
      Pendente: ETAPA.analise.rotulo,
      Aceito: ETAPA.aprovado.rotulo,
      editando: ETAPA.edicao.rotulo,
      editado: ETAPA.pronto.rotulo,
      Recusado: ETAPA.recusado.rotulo,
      Desconhecido: ETAPA.desconhecido.rotulo,
    });
  });
});
