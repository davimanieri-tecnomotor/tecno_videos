import { describe, expect, it } from "vitest";
import { d } from "@/testes/fabrica";
import { contem, dataCurta, dias, diasDesde, iniciais, linkWhatsApp, nomeExibicao, reais, tamanhoArquivo } from "./formato";

describe("formatação de datas e números", () => {
  const agora = d(2026, 12, 5);

  it("data curta: sem o ano no ano corrente, com o ano em outro", () => {
    expect(dataCurta(d(2026, 12, 4), agora)).toBe("04/12");
    expect(dataCurta(d(2025, 12, 4), agora)).toBe("04/12/25");
    expect(dataCurta(null, agora)).toBe("—");
  });

  it("dias de calendário desde a data; data no futuro conta 0", () => {
    expect(diasDesde(d(2026, 12, 5, 0, 1), agora)).toBe(0);
    expect(diasDesde(d(2026, 11, 16), agora)).toBe(19);
    expect(diasDesde(d(2026, 12, 9), agora)).toBe(0);
    expect(diasDesde(null, agora)).toBeNull();
    expect([dias(1), dias(19)]).toEqual(["1 dia", "19 dias"]);
  });

  it("reais e tamanhos de arquivo em português", () => {
    expect(reais(1234.5).replace(/\s/g, " ")).toBe("R$ 1.234,50");
    expect(reais(Number.NaN).replace(/\s/g, " ")).toBe("R$ 0,00");
    expect(tamanhoArquivo(512)).toBe("1 KB");
    expect(tamanhoArquivo(250 * 1024 * 1024)).toBe("250,0 MB");
    expect(tamanhoArquivo(2 * 1024 * 1024 * 1024)).toBe("2 GB");
    expect(tamanhoArquivo(1.5 * 1024 * 1024 * 1024)).toBe("1,5 GB");
  });
});

describe("textos de pessoas", () => {
  it("nome para exibir: nome, começo do e-mail ou removido", () => {
    expect(nomeExibicao({ display_name: " Carla Mecânica ", email: "carla@teste.local" })).toBe("Carla Mecânica");
    expect(nomeExibicao({ display_name: "", email: "carla@teste.local" })).toBe("carla");
    expect(nomeExibicao(null)).toBe("Usuário removido");
  });

  it("iniciais do primeiro e do último nome", () => {
    expect(iniciais("Paulo da Silva Parceiro")).toBe("PP");
    expect(iniciais("ana")).toBe("A");
    expect(iniciais("  ")).toBe("?");
  });

  it("busca ignora maiúsculas e acentos", () => {
    expect(contem("Injeção Eletrônica", "  injecao ")).toBe(true);
    expect(contem("Freio motor", "embreagem")).toBe(false);
  });
});

describe("ACE-04 · aviso por WhatsApp (nunca leva senha)", () => {
  it("telefone com DDD ganha o 55; com o 55 fica como está", () => {
    expect(linkWhatsApp("(11) 98765-4321", "Oi")).toBe("https://wa.me/5511987654321?text=Oi");
    expect(linkWhatsApp("+55 11 98765-4321", "Olá, tudo bem?")).toBe("https://wa.me/5511987654321?text=Ol%C3%A1%2C%20tudo%20bem%3F");
  });

  it("telefone incompleto não gera link", () => {
    expect(linkWhatsApp("98765-4321", "Oi")).toBeNull();
    expect(linkWhatsApp("", "Oi")).toBeNull();
  });
});
