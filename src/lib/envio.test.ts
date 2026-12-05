import { describe, expect, it } from "vitest";
import { video } from "@/testes/fabrica";
import { ehVideoAceito, MAX_ARQUIVOS, MAX_BYTES, podeReenviar, reenvioDe, triarArquivos } from "./envio";
import { STATUS } from "./status";

// docs/specs/requisitos/03-envio.md
const GB = 1024 * 1024 * 1024;
const arquivo = (name: string, size = 50 * 1024 * 1024, type = "") => ({ name, size, type });
const mp4 = (n: number) => Array.from({ length: n }, (_, i) => arquivo(`tomada-${i + 1}.mp4`, 10, "video/mp4"));

describe("ENV-02 · o que o envio precisa ter", () => {
  it("limites: 5 arquivos de até 2 GB", () => {
    expect(MAX_ARQUIVOS).toBe(5);
    expect(MAX_BYTES).toBe(2 * GB);
  });

  it("6 arquivos escolhidos: só os 5 primeiros entram e o parceiro é avisado", () => {
    const { aceitos, avisos } = triarArquivos(mp4(6), 0);
    expect(aceitos.map((a) => a.name)).toEqual(["tomada-1.mp4", "tomada-2.mp4", "tomada-3.mp4", "tomada-4.mp4", "tomada-5.mp4"]);
    expect(avisos).toEqual(["Cada vídeo aceita até 5 arquivos. Só os 5 primeiros foram adicionados."]);
  });

  it("o limite conta os arquivos que o vídeo já tem", () => {
    expect(triarArquivos(mp4(3), 3).aceitos).toHaveLength(2);
    expect(triarArquivos(mp4(2), 4).avisos).toEqual(["Cada vídeo aceita até 5 arquivos. Só o primeiro foi adicionado."]);
    expect(triarArquivos(mp4(1), 5)).toEqual({ aceitos: [], avisos: ["Cada vídeo aceita até 5 arquivos. Nenhum foi adicionado."] });
  });

  it("arquivo .avi não entra e o parceiro vê \"não é MP4 nem MOV\"", () => {
    expect(triarArquivos([arquivo("oficina.avi", 10, "video/x-msvideo")], 0)).toEqual({ aceitos: [], avisos: ['"oficina.avi" não é MP4 nem MOV.'] });
  });

  it("arquivo de 3 GB não entra e o aviso diz o limite de 2 GB", () => {
    const { aceitos, avisos } = triarArquivos([arquivo("longo.mp4", 3 * GB)], 0);
    expect(aceitos).toEqual([]);
    expect(avisos).toEqual(['"longo.mp4" tem 3 GB. O limite é 2 GB por arquivo.']);
  });

  it("arquivo de exatamente 2 GB entra", () => {
    expect(triarArquivos([arquivo("limite.mov", 2 * GB)], 0).aceitos).toHaveLength(1);
  });

  it.each([
    [arquivo("A.MP4"), true],
    [arquivo("b.mov"), true],
    [arquivo("IMG_0001", 10, "video/quicktime"), true], // iPhone sem extensão
    [arquivo("gravacao", 10, "video/mp4"), true],
    [arquivo("c.mkv", 10, "video/x-matroska"), false],
    [arquivo("d.mp4.txt", 10, "text/plain"), false],
  ])("%j aceito: %s", (f, esperado) => {
    expect(ehVideoAceito(f)).toBe(esperado);
  });
});

describe("ENV-05 · recusado pode ser reenviado uma vez", () => {
  const recusado = video({ id: "r1", status: STATUS.recusado });

  it("recusado sem reenvio pode ser reenviado", () => {
    expect(podeReenviar(recusado, [recusado])).toBe(true);
  });

  it("depois do reenvio, não pode de novo", () => {
    const reenvio = video({ id: "r2", status: STATUS.pendente, reenvio_de: "r1" });
    expect(reenvioDe([recusado, reenvio], "r1")).toBe(reenvio);
    expect(podeReenviar(recusado, [recusado, reenvio])).toBe(false);
  });

  it("se o reenvio também for recusado, ele pode ser reenviado uma vez (é outro vídeo)", () => {
    const reenvioRecusado = video({ id: "r2", status: STATUS.recusado, reenvio_de: "r1" });
    expect(podeReenviar(reenvioRecusado, [recusado, reenvioRecusado])).toBe(true);
  });

  it("só recusado é reenviado", () => {
    expect(podeReenviar(video({ status: STATUS.aceito }), [])).toBe(false);
  });
});
