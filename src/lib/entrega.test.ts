import { describe, expect, it } from "vitest";
import { d } from "@/testes/fabrica";
import { dataPublicacaoValida, linkEntregaValido, maximoPublicacao } from "./entrega";

// docs/specs/requisitos/02-fluxo-do-video.md, VID-06
describe("VID-06 · finalizar a edição", () => {
  it.each([
    ["https://www.instagram.com/p/abc123/", true],
    ["http://youtu.be/xyz", true],
    ["  https://www.tiktok.com/@oficina/video/1  ", true],
    ["instagram.com/p/abc123", false],
    ["https://", false],
    ["https://sem-ponto", false],
    ["ftp://arquivos.com/video.mp4", false],
    ["", false],
  ])("link %j válido: %s", (link, esperado) => {
    expect(linkEntregaValido(link)).toBe(esperado);
  });

  const agora = d(2026, 12, 5, 10);

  it("a data máxima é 1 ano a partir de agora", () => {
    expect(maximoPublicacao(agora)).toBe("2027-12-05T10:00");
  });

  it.each([
    ["2026-12-10T10:00", true], // futuro: fica Pronto até a data
    ["2026-12-01T10:00", true], // passado: já aparece como Publicado
    ["2027-12-05T10:00", true],
    ["2027-12-05T10:01", false],
    ["", false],
  ])("data %j válida: %s", (quando, esperado) => {
    expect(dataPublicacaoValida(quando, agora)).toBe(esperado);
  });
});
