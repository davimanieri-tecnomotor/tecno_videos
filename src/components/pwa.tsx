"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Download, Share, Smartphone, SquarePlus } from "lucide-react";
import { comBase } from "@/lib/caminho";
import { Botao, Cartao, TituloCartao } from "./ui/base";

/** Pedido de instalação do Chrome, Edge e Samsung Internet (Android e desktop). O Safari não tem. */
interface PedidoInstalacao extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let pedidoGuardado: PedidoInstalacao | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
};

/**
 * Fica no layout raiz: registra o service worker (só no site gerado pelo build) e guarda o pedido
 * de instalação do navegador para o convite abaixo usar quando a pessoa tocar no botão.
 */
export function Pwa() {
  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      pedidoGuardado = e as PedidoInstalacao;
      avisar();
    };
    const instalado = () => {
      pedidoGuardado = null;
      avisar();
    };
    window.addEventListener("beforeinstallprompt", guardar);
    window.addEventListener("appinstalled", instalado);
    // Em `next dev` os arquivos não têm hash no nome; um service worker ali serviria código velho.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(comBase("/sw.js"), { scope: comBase("/") }).catch(() => undefined);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", guardar);
      window.removeEventListener("appinstalled", instalado);
    };
  }, []);
  return null;
}

type Situacao = "instalado" | "pedido" | "ios" | "nenhum";

function situacaoAtual(): Situacao {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return "instalado";
  // iPhone antes do pedido: no iOS a instalação é sempre pelo Safari, mesmo se algum navegador
  // disparar o pedido. iPadOS se apresenta como Mac; o toque denuncia.
  const ios = /iphone|ipad|ipod/i.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  if (ios) return "ios";
  return pedidoGuardado ? "pedido" : "nenhum";
}

/**
 * Convite para instalar o site como app (PWA). No Android aparece o botão que abre o pedido do
 * navegador; no iPhone, que não tem esse pedido, o passo a passo do Safari. Já instalado ou em
 * navegador sem suporte, não aparece nada.
 */
export function ConviteInstalar({ className }: { className?: string }) {
  const situacao = useSyncExternalStore(assinar, situacaoAtual, () => "nenhum" as const);
  if (situacao === "instalado" || situacao === "nenhum") return null;

  async function instalar() {
    const pedido = pedidoGuardado;
    if (!pedido) return;
    await pedido.prompt();
    await pedido.userChoice;
    pedidoGuardado = null; // o navegador só deixa usar cada pedido uma vez
    avisar();
  }

  return (
    <Cartao className={className}>
      <TituloCartao icone={<Smartphone aria-hidden className="size-5 text-tm-primary" />}>Instale o app</TituloCartao>
      <p className="text-sm text-tm-text-secondary">Abra o Tecnomotor Vídeos direto da tela inicial, em tela cheia, sem procurar o site.</p>
      {situacao === "pedido" ? (
        <Botao className="mt-4" icone={<Download className="size-4" />} onClick={instalar}>
          Instalar o app
        </Botao>
      ) : (
        <ol className="mt-3 flex flex-col gap-2 text-sm">
          <li className="flex items-center gap-2">
            <span className="text-tm-text-secondary">1.</span> No Safari, toque em Compartilhar
            <Share aria-label="(ícone de compartilhar)" className="size-4 text-tm-primary" />
          </li>
          <li className="flex items-center gap-2">
            <span className="text-tm-text-secondary">2.</span> Toque em <strong className="font-medium">Adicionar à Tela de Início</strong>
            <SquarePlus aria-hidden className="size-4 text-tm-primary" />
          </li>
        </ol>
      )}
    </Cartao>
  );
}
