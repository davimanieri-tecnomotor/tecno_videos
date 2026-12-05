import { describe, expect, it } from "vitest";
import { nomeJaExiste } from "./catalogos";

// docs/specs/requisitos/07-cadastros-e-relatorios.md, CAD-01
describe("CAD-01 · catálogos ligados por nome", () => {
  const categorias = ["Diagnóstico", "Injeção eletrônica"];

  it.each([
    ["diagnostico", true],
    ["  DIAGNÓSTICO ", true],
    ["Injecao Eletronica", true],
    ["Diagnóstico avançado", false],
    ["", false],
    ["   ", false],
  ])("%j já existe: %s", (nome, esperado) => {
    expect(nomeJaExiste(nome, categorias)).toBe(esperado);
  });
});
