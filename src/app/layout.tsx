import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Pwa } from "@/components/pwa";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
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
  themeColor: "#1C2531",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${roboto.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Pwa />
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
