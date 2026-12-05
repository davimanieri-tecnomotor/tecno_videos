import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// As regras de mês e de prazo usam o fuso do aparelho. Os testes rodam no fuso de quem usa o app,
// para "31/10 às 23h" ser outubro em qualquer máquina (inclusive no GitHub Actions, que roda em UTC).
process.env.TZ = "America/Sao_Paulo";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
