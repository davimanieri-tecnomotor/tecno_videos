import type { NextConfig } from "next";

// O site é estático (output: "export") para rodar no GitHub Pages: toda a lógica roda no navegador
// com o Firebase, sem servidor. Por isso não há Cache Components, rota dinâmica, Server Action nem proxy.
// No Pages de projeto o app mora em /<repositório>; o workflow passa esse caminho em NEXT_PUBLIC_BASE_PATH.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Gera /admin/index.html em vez de /admin.html: o GitHub Pages serve pastas sem ambiguidade.
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
