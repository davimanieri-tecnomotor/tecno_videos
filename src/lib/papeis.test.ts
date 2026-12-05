import { describe, expect, it } from "vitest";
import { usuario } from "@/testes/fabrica";
import { AREAS_POR_PAPEL, exigeTermo, inicioDoPapel, papel, podeAcessar, termoAceito, VERSAO_TERMO } from "./papeis";

// docs/specs/requisitos/01-acesso.md
const com = (nivel_acesso: string) => usuario({ nivel_acesso });

describe("ACE-01 · cada papel vê só as suas áreas", () => {
  it.each([
    ["Usuário", "Usuário"],
    ["usuario", "Usuário"],
    ["ADMINISTRADOR", "Administrador"],
    ["gestor de videos", "Gestor de vídeos"],
    [" Teste ", "Teste"],
  ])("lê %j como %s, sem ligar para maiúsculas e acentos", (gravado, esperado) => {
    expect(papel({ nivel_acesso: gravado })).toBe(esperado);
  });

  it("áreas de cada papel", () => {
    expect(AREAS_POR_PAPEL).toEqual({
      "Usuário": ["parceiro"],
      Administrador: ["admin"],
      "Gestor de vídeos": ["gestor"],
      Teste: ["admin", "gestor", "parceiro"],
      "Possível parceiro": [],
    });
  });

  it("o gestor não entra na área do admin", () => {
    expect(podeAcessar(com("Gestor de vídeos"), "admin")).toBe(false);
    expect(podeAcessar(com("Gestor de vídeos"), "gestor")).toBe(true);
  });

  it("a conta Teste entra nas três áreas e começa no painel do admin", () => {
    const teste = com("Teste");
    expect(["admin", "gestor", "parceiro"].every((a) => podeAcessar(teste, a as "admin"))).toBe(true);
    expect(inicioDoPapel(teste)).toBe("/admin");
  });

  it.each([
    ["Administrador", "/admin"],
    ["Gestor de vídeos", "/gestor"],
    ["Usuário", "/parceiro"],
  ])("%s começa em %s", (nivel, inicio) => {
    expect(inicioDoPapel(com(nivel))).toBe(inicio);
  });
});

describe("ACE-02 · papel desconhecido não tem acesso", () => {
  it.each(["", "Possível parceiro", "possivel parceiro", "Gerente", "admin"])("%j vale como Possível parceiro, sem área", (nivel) => {
    const u = com(nivel);
    expect(papel(u)).toBe("Possível parceiro");
    expect(["parceiro", "admin", "gestor"].some((a) => podeAcessar(u, a as "admin"))).toBe(false);
    expect(inicioDoPapel(u)).toBe("/conta");
  });

  it("sem usuário, sem acesso", () => {
    expect(podeAcessar(null, "parceiro")).toBe(false);
  });
});

describe("ACE-05 · termo de imagem obrigatório para o parceiro", () => {
  it.each([
    ["Usuário", true],
    ["Teste", true],
    ["Administrador", false],
    ["Gestor de vídeos", false],
    ["Possível parceiro", false],
  ])("%s precisa do termo: %s", (nivel, esperado) => {
    expect(exigeTermo(com(nivel))).toBe(esperado);
  });

  it("aceite na versão atual vale", () => {
    expect(termoAceito(usuario({ termosImagem: true, termos_versao: VERSAO_TERMO }))).toBe(true);
  });

  it("aceite antigo do Flutter, sem versão, vale como versão 1", () => {
    expect(VERSAO_TERMO).toBe("1");
    expect(termoAceito(usuario({ termosImagem: true, termos_versao: "" }))).toBe(true);
  });

  it("aceite de outra versão pede o aceite de novo", () => {
    expect(termoAceito(usuario({ termosImagem: true, termos_versao: "0" }))).toBe(false);
  });

  it("quem nunca aceitou precisa aceitar", () => {
    expect(termoAceito(usuario({ termosImagem: false, termos_versao: "" }))).toBe(false);
  });
});
