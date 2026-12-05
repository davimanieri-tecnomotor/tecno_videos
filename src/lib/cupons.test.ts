import { describe, expect, it } from "vitest";
import { cupom, d } from "@/testes/fabrica";
import { fimDoTicket, ordenarCupons, situacaoCupom } from "./cupons";

// docs/specs/requisitos/06-beneficios.md
const agora = d(2026, 12, 5);

describe("BEN-06 · cupons de indicação", () => {
  it("dentro da validade e abaixo da meta: Em andamento", () => {
    expect(situacaoCupom(cupom({ qtd: 4, dataFim: d(2027, 1, 1) }), 10, agora)).toBe("andamento");
  });

  it("vendas na meta: Meta atingida", () => {
    expect(situacaoCupom(cupom({ qtd: 10, dataFim: d(2027, 1, 1) }), 10, agora)).toBe("atingido");
  });

  it("validade passou sem bater a meta: Validade vencida", () => {
    expect(situacaoCupom(cupom({ qtd: 4, dataFim: d(2026, 12, 1) }), 10, agora)).toBe("vencido");
  });

  it("produto de cupom apagado (sem meta) nunca é Meta atingida", () => {
    expect(situacaoCupom(cupom({ qtd: 50, dataFim: d(2027, 1, 1) }), undefined, agora)).toBe("andamento");
    expect(situacaoCupom(cupom({ qtd: 50, dataFim: d(2026, 12, 1) }), undefined, agora)).toBe("vencido");
    expect(situacaoCupom(cupom({ qtd: 50, dataFim: d(2027, 1, 1) }), 0, agora)).toBe("andamento");
  });

  it("os vencidos vão para o fim da lista, sem mudar a ordem dos outros", () => {
    const metas = new Map([["scanner", { qtd: 10 }]]);
    const lista = [
      cupom({ id: "vencido", qtd: 1, dataFim: d(2026, 11, 1) }),
      cupom({ id: "andamento", qtd: 1, dataFim: d(2027, 2, 1) }),
      cupom({ id: "atingido", qtd: 10, dataFim: d(2026, 11, 1) }),
    ];
    expect(ordenarCupons(lista, metas, agora).map((t) => t.id)).toEqual(["andamento", "atingido", "vencido"]);
  });

  it("a validade conta em meses de calendário, com o dia limitado ao fim do mês", () => {
    expect(fimDoTicket(d(2026, 1, 31), 1)).toEqual(d(2026, 2, 28));
    expect(fimDoTicket(d(2028, 1, 31), 1)).toEqual(d(2028, 2, 29));
    expect(fimDoTicket(d(2026, 9, 15), 3)).toEqual(d(2026, 12, 15));
  });
});

describe("BEN-07 · meta de vendas batida depois da validade (em aberto)", () => {
  it("comportamento provisório: continua Meta atingida depois da validade", () => {
    expect(situacaoCupom(cupom({ qtd: 10, dataFim: d(2026, 11, 1) }), 10, agora)).toBe("atingido");
  });
});
