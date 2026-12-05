import type { Metadata, Viewport } from "next";
import { Roboto, Roboto_Condensed } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Icones } from "@/components/icones";
import { Pwa } from "@/components/pwa";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// Sem `weight`: vem a fonte variável (um arquivo por estilo), com todos os pesos de 100 a 900.
const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Tecnomotor Vídeos",
  description: "Envio, aprovação e edição de vídeos dos parceiros Tecnomotor",
  applicationName: "Tecnomotor Vídeos",
  // iPhone: abre em tela cheia quando adicionado à Tela de Início (ícone em app/apple-icon.png).
  appleWebApp: { capable: true, title: "TM Vídeos", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Grafite das barras (--tm-graphite). O TypeScript não lê o CSS, por isso o valor repetido aqui.
  themeColor: "#21252A",
  // Deixa a página ir até a borda do iPhone; as abas de baixo somam a área segura (safe-area-inset).
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${roboto.variable} ${robotoCondensed.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Pwa />
        <Icones>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </Icones>
      </body>
    </html>
  );
}
