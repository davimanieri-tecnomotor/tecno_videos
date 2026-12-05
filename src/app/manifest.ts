import type { MetadataRoute } from "next";
import { comBase } from "@/lib/caminho";

// O site é exportado como arquivos estáticos: o manifesto vira um arquivo gerado no build.
export const dynamic = "force-static";

// Manifesto do PWA: é o que deixa instalar o site como app no Android (e dá nome e ícone no iPhone).
// Os caminhos levam o subcaminho do GitHub Pages porque o manifesto não passa pelo next/link.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: comBase("/"),
    name: "Tecnomotor Vídeos",
    short_name: "TM Vídeos",
    description: "Envio, aprovação e edição de vídeos dos parceiros Tecnomotor",
    lang: "pt-BR",
    start_url: comBase("/"),
    scope: comBase("/"),
    display: "standalone",
    // Grafite das barras (--tm-graphite), igual ao themeColor do layout.
    background_color: "#21252A",
    theme_color: "#21252A",
    icons: [
      { src: comBase("/icones/icone-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: comBase("/icones/icone-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: comBase("/icones/icone-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
