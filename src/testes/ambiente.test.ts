import { describe, expect, it } from "vitest";

describe("ambiente dos testes", () => {
  it("roda no fuso de São Paulo (UTC−3), o de quem usa o app", () => {
    expect(new Date(2026, 11, 15).getTimezoneOffset()).toBe(180);
  });
});
