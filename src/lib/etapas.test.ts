import { describe, expect, it } from "vitest";
import { d, video } from "@/testes/fabrica";
import { chaveEtapa, desdeQuando, espera, ETAPAS, etapaDoVideo, frase, LIMITE_DIAS, lancado, linkFinal } from "./etapas";
import { STATUS, type StatusVideo } from "./status";

// docs/specs/requisitos/02-fluxo-do-video.md e 03-envio.md (ENV-04)
const agora = d(2026, 12, 5, 10);

describe("VID-01 · as 5 etapas", () => {
  it("são 5, em ordem, com os nomes de todas as telas", () => {
    expect(ETAPAS.map((e) => `${e.n} · ${e.rotulo}`)).toEqual(["1 · Em análise", "2 · Aprovado", "3 · Em edição", "4 · Pronto", "5 · Publicado"]);
  });

  it.each<[StatusVideo, Date | null, string, number | null]>([
    [STATUS.pendente, null, "Em análise", 1],
    [STATUS.aceito, null, "Aprovado", 2],
    [STATUS.editando, null, "Em edição", 3],
    [STATUS.editado, d(2026, 12, 10), "Pronto", 4],
    [STATUS.editado, d(2026, 12, 1), "Publicado", 5],
    [STATUS.recusado, null, "Recusado", null],
    ["Desconhecido", null, "Status desconhecido", null],
  ])("status %s com publicação em %s → %s", (status, data_programada, rotulo, n) => {
    expect(etapaDoVideo(video({ status, data_programada }), agora)).toMatchObject({ rotulo, n });
  });
});

describe("VID-07 · Pronto vira Publicado sozinho na data", () => {
  it("editado com publicação no futuro fica Pronto", () => {
    expect(chaveEtapa(video({ status: STATUS.editado, data_programada: d(2026, 12, 5, 10, 1) }), agora)).toBe("pronto");
  });

  it("editado sem data fica Pronto", () => {
    expect(chaveEtapa(video({ status: STATUS.editado, data_programada: null }), agora)).toBe("pronto");
  });

  it("na hora marcada passa a Publicado, sem ninguém confirmar", () => {
    expect(lancado(video({ status: STATUS.editado, data_programada: agora }), agora)).toBe(true);
  });

  it("só vídeo editado é publicado, mesmo com data passada", () => {
    expect(lancado(video({ status: STATUS.editando, data_programada: d(2026, 12, 1) }), agora)).toBe(false);
  });
});

describe("desde quando o vídeo está na etapa", () => {
  it("vídeo antigo sem data da etapa cai na data anterior", () => {
    expect(desdeQuando(video({ status: STATUS.aceito, data_envio: d(2026, 11, 1), data_aprovacao: null }), agora)).toEqual(d(2026, 11, 1));
    expect(desdeQuando(video({ status: STATUS.editando, data_aprovacao: d(2026, 11, 2), data_edicao: null }), agora)).toEqual(d(2026, 11, 2));
    expect(desdeQuando(video({ status: STATUS.editado, data_entrega: null, data_edicao: d(2026, 11, 3) }), agora)).toEqual(d(2026, 11, 3));
  });

  it("publicado conta desde a data de publicação", () => {
    expect(desdeQuando(video({ status: STATUS.editado, data_programada: d(2026, 12, 1) }), agora)).toEqual(d(2026, 12, 1));
  });
});

describe("VID-08 · alerta de espera por etapa", () => {
  it("limites combinados: 3 dias em análise, 14 em aprovado, 14 em edição", () => {
    expect(LIMITE_DIAS).toEqual({ analise: 3, aprovado: 14, edicao: 14 });
  });

  it.each<[string, Partial<Parameters<typeof video>[0]>, number, boolean]>([
    ["em análise há 3 dias", { status: STATUS.pendente, data_envio: d(2026, 12, 2) }, 3, false],
    ["em análise há 4 dias", { status: STATUS.pendente, data_envio: d(2026, 12, 1) }, 4, true],
    ["aprovado há 14 dias", { status: STATUS.aceito, data_aprovacao: d(2026, 11, 21) }, 14, false],
    ["aprovado em 16/11 (19 dias)", { status: STATUS.aceito, data_aprovacao: d(2026, 11, 16) }, 19, true],
    ["em edição há 15 dias", { status: STATUS.editando, data_edicao: d(2026, 11, 20) }, 15, true],
    ["pronto há 30 dias (sem limite)", { status: STATUS.editado, data_entrega: d(2026, 11, 5) }, 30, false],
    ["entrou hoje", { status: STATUS.pendente, data_envio: d(2026, 12, 5, 8) }, 0, false],
  ])("%s", (_, campos, dias, atrasado) => {
    expect(espera(video(campos), agora)).toEqual({ dias, atrasado });
  });

  it("os dias são de calendário: ontem às 23h já é 1 dia", () => {
    expect(espera(video({ status: STATUS.pendente, data_envio: d(2026, 12, 4, 23) }), agora)?.dias).toBe(1);
  });

  it("sem data, sem contagem", () => {
    expect(espera(video({ status: STATUS.pendente, data_envio: null }), agora)).toBeNull();
  });
});

describe("ENV-04 · o parceiro acompanha o que acontece agora", () => {
  it("aprovado: na fila da equipe de edição", () => {
    expect(frase(video({ status: STATUS.aceito, data_aprovacao: d(2026, 12, 3) }), "parceiro", agora)).toBe("Aprovado em 03/12. Na fila da equipe de edição.");
  });

  it("pronto: data e rede da publicação", () => {
    const v = video({ status: STATUS.editado, data_programada: d(2026, 12, 10), rede: "Instagram" });
    expect(frase(v, "parceiro", agora)).toBe("Pronto. A publicação está marcada para 10/12 no Instagram.");
  });

  it("pronto sem data", () => {
    expect(frase(video({ status: STATUS.editado }), "equipe", agora)).toBe("Pronto. Falta marcar a data de publicação.");
  });

  it("data de outro ano leva o ano", () => {
    expect(frase(video({ status: STATUS.pendente, data_envio: d(2025, 12, 20) }), "equipe", agora)).toBe("Enviado em 20/12/25. Esperando aprovação.");
  });

  it("recusado sempre mostra o motivo (VID-03)", () => {
    expect(frase(video({ status: STATUS.recusado, motivo_recusa: "Áudio cortado no fim." }), "parceiro", agora)).toBe("Motivo: Áudio cortado no fim.");
    expect(frase(video({ status: STATUS.recusado, motivo_recusa: "" }), "parceiro", agora)).toBe("A Tecnomotor não informou o motivo.");
  });

  it("status desconhecido: o parceiro é orientado, a equipe vê o texto gravado", () => {
    const v = video({ status: "Desconhecido", status_gravado: "Excluido" });
    expect(frase(v, "parceiro", agora)).toContain("Fale com a equipe Tecnomotor");
    expect(frase(v, "equipe", agora)).toBe('O status gravado ("Excluido") não é reconhecido.');
  });
});

describe("link publicado", () => {
  it("usa o link final do app novo", () => {
    expect(linkFinal(video({ status: STATUS.editado, link_final: "https://instagram.com/p/1", link: ["https://bruto"] }))).toBe("https://instagram.com/p/1");
  });

  it("em vídeo entregue pelo Flutter, usa o único item de link (RNF-01)", () => {
    expect(linkFinal(video({ status: STATUS.editado, link: ["https://youtu.be/abc"] }))).toBe("https://youtu.be/abc");
  });

  it("antes da entrega, os links são dos brutos e não contam", () => {
    expect(linkFinal(video({ status: STATUS.aceito, link: ["https://bruto"] }))).toBe("");
  });
});
