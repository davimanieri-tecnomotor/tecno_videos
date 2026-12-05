import { describe, expect, it } from "vitest";
import { d, mes, mudanca, usuario, video } from "@/testes/fabrica";
import {
  contaParaMeta,
  enviadosNoMes,
  enviadosPorMes,
  estaAtrasado,
  mesesAbaixoDaMeta,
  mesesFechadosCobrados,
  metaDoMes,
  metasDosMeses,
  progressoDoMes,
  temMeta,
} from "./metas";
import { STATUS, type StatusVideo } from "./status";

// docs/specs/requisitos/04-metas.md e funcionalidades/001-historico-de-meta/spec.md
const enviado = (data: Date, status: StatusVideo = STATUS.aceito) => video({ data_envio: data, status });
const varios = (n: number, data: Date) => Array.from({ length: n }, () => enviado(data));

describe("MET-01 · o que é a meta", () => {
  it.each([
    [4, true],
    [1, true],
    [0, false],
    [-1, false], // campo vazio: o leitor do banco usa -1
    [Number.NaN, false],
  ])("meta %s → tem meta: %s", (meta, esperado) => {
    expect(temMeta({ meta })).toBe(esperado);
  });
});

describe("MET-02 · o que conta para a meta", () => {
  it("conta o vídeo já no envio, ainda Em análise", () => {
    expect(contaParaMeta(enviado(d(2026, 11, 3), STATUS.pendente))).toBe(true);
  });

  it("recusado não conta", () => {
    expect(contaParaMeta(enviado(d(2026, 11, 3), STATUS.recusado))).toBe(false);
  });

  it("sem data de envio não conta", () => {
    expect(contaParaMeta(video({ data_envio: null }))).toBe(false);
  });

  it("meta 4 e 4 envios em novembro, 1 recusado → 3 de 4", () => {
    const u = usuario({ meta: 4 });
    const videos = [...varios(3, d(2026, 11, 5)), enviado(d(2026, 11, 20), STATUS.recusado)];
    const p = progressoDoMes(u, videos, mes(2026, 11), d(2026, 12, 5));
    expect(p).toMatchObject({ enviados: 3, meta: 4, atingida: false });
  });

  it("enviado em 31/10 e aprovado em 02/11 conta para outubro", () => {
    const v = video({ data_envio: d(2026, 10, 31, 23, 30), data_aprovacao: d(2026, 11, 2), status: STATUS.aceito });
    expect(enviadosNoMes([v], mes(2026, 10))).toBe(1);
    expect(enviadosNoMes([v], mes(2026, 11))).toBe(0);
  });

  it("o reenvio conta no mês em que foi reenviado", () => {
    const recusado = video({ id: "r1", data_envio: d(2026, 10, 20), status: STATUS.recusado });
    const reenvio = video({ data_envio: d(2026, 11, 2), status: STATUS.pendente, reenvio_de: "r1" });
    expect(enviadosNoMes([recusado, reenvio], mes(2026, 10))).toBe(0);
    expect(enviadosNoMes([recusado, reenvio], mes(2026, 11))).toBe(1);
  });

  it("o mês é civil e com o ano: novembro de 2025 não conta em novembro de 2026", () => {
    expect(enviadosNoMes([enviado(d(2025, 11, 10))], mes(2026, 11))).toBe(0);
  });
});

describe("MET-03 · o mês corrente é só progresso", () => {
  const agora = d(2026, 12, 15);

  it("mostra o progresso do mês em aberto", () => {
    const p = progressoDoMes(usuario({ meta: 4 }), varios(2, d(2026, 12, 3)), agora, agora);
    expect(p).toMatchObject({ enviados: 2, meta: 4, fracao: 0.5, atingida: false });
  });

  it("enviar a mais não passa de 100%", () => {
    expect(progressoDoMes(usuario({ meta: 2 }), varios(5, d(2026, 12, 3)), agora, agora).fracao).toBe(1);
  });

  it("mês corrente zerado não é atraso nem mês abaixo da meta", () => {
    const u = usuario({ meta: 4, created_time: d(2026, 1, 10) });
    const videos = varios(4, d(2026, 11, 10)); // novembro batido, dezembro com 0
    expect(estaAtrasado(u, videos, agora)).toBeNull();
    expect(mesesAbaixoDaMeta(u, videos, 1, agora)).toEqual([]);
  });
});

describe("MET-04 · quais meses são cobrados", () => {
  it("cadastrado em 20/09/2026: setembro não é cobrado, outubro é o primeiro", () => {
    const u = usuario({ created_time: d(2026, 9, 20) });
    expect(mesesFechadosCobrados(u, 6, d(2026, 12, 15))).toEqual([mes(2026, 11), mes(2026, 10)]);
  });

  it("olha no máximo 6 meses para trás", () => {
    const u = usuario({ created_time: d(2024, 1, 1) });
    const meses = mesesFechadosCobrados(u, 6, d(2026, 12, 15));
    expect(meses).toHaveLength(6);
    expect(meses[0]).toEqual(mes(2026, 11));
    expect(meses[5]).toEqual(mes(2026, 6));
  });

  it("sem data de cadastro, cobra os 6 meses", () => {
    expect(mesesFechadosCobrados(usuario({ created_time: null }), 6, d(2026, 12, 15))).toHaveLength(6);
  });

  it("não há compensação: 2 em outubro e 6 em novembro deixam outubro abaixo da meta", () => {
    const u = usuario({ meta: 4, created_time: d(2026, 1, 10) });
    const videos = [...varios(2, d(2026, 10, 8)), ...varios(6, d(2026, 11, 8))];
    const abaixo = mesesAbaixoDaMeta(u, videos, 2, d(2026, 12, 15));
    expect(abaixo).toHaveLength(1);
    expect(abaixo[0]).toMatchObject({ mes: mes(2026, 10), enviados: 2, meta: 4 });
  });

  it("parceiro sem meta não tem mês abaixo da meta", () => {
    expect(mesesAbaixoDaMeta(usuario({ meta: 0 }), [], 6, d(2026, 12, 15))).toEqual([]);
  });
});

describe("MET-05 · atrasado é o último mês fechado", () => {
  const agora = d(2026, 12, 15);
  const u = usuario({ meta: 4, created_time: d(2026, 1, 10) });

  it("último mês fechado abaixo da meta → atrasado", () => {
    const p = estaAtrasado(u, varios(1, d(2026, 11, 8)), agora);
    expect(p).toMatchObject({ mes: mes(2026, 11), enviados: 1, meta: 4 });
  });

  it("último mês fechado batido → em dia, mesmo com meses antigos abaixo", () => {
    expect(estaAtrasado(u, varios(4, d(2026, 11, 8)), agora)).toBeNull();
  });

  it("cadastrado neste mês → ainda não há mês cobrado", () => {
    expect(estaAtrasado(usuario({ meta: 4, created_time: d(2026, 12, 2) }), [], agora)).toBeNull();
  });
});

describe("MET-06 · cada mês é cobrado com a meta que valia nele (spec 001)", () => {
  // Hoje é 15/12/2026. O parceiro foi cadastrado em 20/08/2026 e tinha meta 4.
  const agora = d(2026, 12, 15);
  const cadastro = d(2026, 8, 20);
  const metas = (u: Parameters<typeof metaDoMes>[0], meses: Date[], quando = agora) => meses.map((m) => metaDoMes(u, m, quando));

  it("critério 1: mudar de 4 para 6 em 15/12 mantém setembro a novembro com 4 e dezembro com 6", () => {
    const u = usuario({ meta: 6, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 12, 15))] });
    expect(metas(u, [mes(2026, 9), mes(2026, 10), mes(2026, 11), mes(2026, 12)])).toEqual([4, 4, 4, 6]);
  });

  it("critério 2: em janeiro de 2027, dezembro é cobrado com 6", () => {
    const u = usuario({ meta: 6, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 12, 15))] });
    expect(metaDoMes(u, mes(2026, 12), d(2027, 1, 15))).toBe(6);
  });

  it("critério 3: duas mudanças em novembro → novembro com 5 e outubro com 4", () => {
    const u = usuario({ meta: 5, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 11, 3)), mudanca(6, 5, d(2026, 11, 20))] });
    expect(metas(u, [mes(2026, 10), mes(2026, 11)])).toEqual([4, 5]);
  });

  it("critério 4: meta de 4 para 0 em 10/11 → novembro não é cobrado, outubro segue com 4", () => {
    const u = usuario({ meta: 0, created_time: cadastro, historico_meta: [mudanca(4, 0, d(2026, 11, 10))] });
    const abaixo = mesesAbaixoDaMeta(u, [], 6, agora);
    expect(abaixo.map((p) => p.mes)).toEqual([mes(2026, 10), mes(2026, 9)]);
    expect(abaixo.every((p) => p.meta === 4)).toBe(true);
  });

  it("critério 5: sem meta e passa a 4 em 10/11 → outubro não é cobrado, novembro com 4", () => {
    const u = usuario({ meta: 4, created_time: cadastro, historico_meta: [mudanca(0, 4, d(2026, 11, 10))] });
    expect(metas(u, [mes(2026, 10), mes(2026, 11)])).toEqual([0, 4]);
    expect(mesesAbaixoDaMeta(u, [], 6, agora).map((p) => p.mes)).toEqual([mes(2026, 11)]);
  });

  it("critério 6: sem mudança registrada, a meta atual vale para todos os meses", () => {
    const u = usuario({ meta: 4, created_time: cadastro, historico_meta: [] });
    expect(metas(u, [mes(2026, 9), mes(2026, 11), mes(2026, 12)])).toEqual([4, 4, 4]);
  });

  it("critério 7: meta mudada para 8 pelo Flutter (sem histórico) vale a partir do mês corrente", () => {
    const u = usuario({ meta: 8, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 10, 10))] });
    expect(metas(u, [mes(2026, 9), mes(2026, 10), mes(2026, 11), mes(2026, 12)])).toEqual([4, 6, 6, 8]);
  });

  it("critério 10: vídeo de outubro recusado depois da mudança sai da conta de outubro, que segue com a meta de outubro", () => {
    const u = usuario({ meta: 6, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 12, 1))] });
    const videos = [...varios(3, d(2026, 10, 5)), enviado(d(2026, 10, 9), STATUS.recusado)];
    expect(progressoDoMes(u, videos, mes(2026, 10), agora)).toMatchObject({ enviados: 3, meta: 4, atingida: false });
  });

  it("o histórico fora de ordem dá o mesmo resultado", () => {
    const historico = [mudanca(6, 5, d(2026, 11, 20)), mudanca(4, 6, d(2026, 11, 3))];
    const u = usuario({ meta: 5, created_time: cadastro, historico_meta: historico });
    expect(metas(u, [mes(2026, 10), mes(2026, 11)])).toEqual([4, 5]);
  });

  it("mudança no último minuto do mês vale para aquele mês", () => {
    const u = usuario({ meta: 6, created_time: cadastro, historico_meta: [mudanca(4, 6, d(2026, 10, 31, 23, 59))] });
    expect(metas(u, [mes(2026, 10), mes(2026, 11)])).toEqual([6, 6]);
  });

  it("gráfico: mês anterior ao do cadastro fica sem meta; o mês do cadastro já tem", () => {
    const u = usuario({ meta: 4, created_time: cadastro });
    const pontos = metasDosMeses(u, [{ mes: mes(2026, 7) }, { mes: mes(2026, 8) }, { mes: mes(2026, 9) }], agora);
    expect(pontos.map((p) => p.meta)).toEqual([0, 4, 4]);
  });
});

describe("enviadosPorMes · série dos gráficos", () => {
  const agora = d(2026, 12, 15);
  const videos = [enviado(d(2026, 11, 3)), enviado(d(2026, 11, 9), STATUS.recusado), enviado(d(2025, 12, 3))];

  it("devolve os últimos n meses, do mais antigo ao atual, com o ano", () => {
    const serie = enviadosPorMes(videos, 13, { agora });
    expect(serie).toHaveLength(13);
    expect(serie[0]).toEqual({ mes: mes(2025, 12), total: 1 });
    expect(serie[12].mes).toEqual(mes(2026, 12));
    expect(serie[11]).toEqual({ mes: mes(2026, 11), total: 2 });
  });

  it("soQueContam tira os recusados (MET-02)", () => {
    expect(enviadosPorMes(videos, 2, { agora, soQueContam: true })[0]).toEqual({ mes: mes(2026, 11), total: 1 });
  });
});
