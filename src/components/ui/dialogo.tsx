"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { Botao } from "./base";

/**
 * Diálogos abertos, do mais antigo ao mais novo. Só o de cima responde ao Esc e prende o Tab
 * (ex.: "Recusar vídeo" abre por cima da análise do vídeo).
 */
const pilha: HTMLElement[] = [];

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Diálogo modal. Esc e o fundo fecham, a não ser que `bloqueado` (ex.: gravando).
 * O foco fica preso dentro dele e volta para onde estava ao fechar.
 * No celular abre como folha de baixo; do sm em diante, centralizado.
 */
export function Dialogo({
  aberto,
  aoFechar,
  titulo,
  children,
  rodape,
  largura = "md",
  bloqueado,
}: {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: React.ReactNode;
  rodape?: React.ReactNode;
  largura?: "md" | "lg" | "xl";
  bloqueado?: boolean;
}) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  // Guardados em ref: o efeito de abrir não pode rodar de novo (e roubar o foco) a cada render do pai.
  const fechar = useRef(aoFechar);
  const travado = useRef(bloqueado);
  useEffect(() => {
    fechar.current = aoFechar;
    travado.current = bloqueado;
  });

  useEffect(() => {
    const el = caixa.current;
    if (!aberto || !el) return;
    const anterior = document.activeElement as HTMLElement | null;
    pilha.push(el);
    // Primeiro campo do formulário; sem campo, o botão de fechar (nunca um botão que apaga algo).
    // Sem rolar: o diálogo abre pelo topo mesmo quando o campo fica lá embaixo.
    const alvo =
      el.querySelector<HTMLElement>("[data-autofocus]") ??
      el.querySelector<HTMLElement>("input:not([disabled]), textarea:not([disabled]), select:not([disabled])") ??
      el.querySelector<HTMLElement>("[data-fechar]");
    alvo?.focus({ preventScroll: true });

    const tecla = (e: KeyboardEvent) => {
      if (pilha.at(-1) !== el) return;
      if (e.key === "Escape" && !travado.current) {
        e.stopPropagation();
        fechar.current();
      }
      if (e.key === "Tab") {
        const lista = [...el.querySelectorAll<HTMLElement>(FOCAVEIS)].filter((f) => f.offsetParent !== null);
        if (lista.length === 0) return;
        const primeiro = lista[0];
        const ultimo = lista[lista.length - 1];
        if (e.shiftKey && (document.activeElement === primeiro || !el.contains(document.activeElement))) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && (document.activeElement === ultimo || !el.contains(document.activeElement))) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      pilha.splice(pilha.indexOf(el), 1);
      anterior?.focus();
    };
  }, [aberto]);

  if (!aberto) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-tm-graphite/70 p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !bloqueado) aoFechar();
      }}
    >
      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={clsx(
          "flex max-h-[92dvh] w-full flex-col rounded-t-m bg-white shadow-2xl sm:rounded-m",
          largura === "md" && "sm:max-w-lg",
          largura === "lg" && "sm:max-w-2xl",
          largura === "xl" && "sm:max-w-5xl",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-tm-surface-variant py-3 pr-3 pl-5">
          <h2 id={id} className="font-cond text-xl leading-tight font-bold text-tm-black">
            {titulo}
          </h2>
          <button
            type="button"
            data-fechar
            onClick={aoFechar}
            disabled={bloqueado}
            aria-label="Fechar"
            className="rounded-p p-2 text-tm-text-secondary hover:bg-tm-background-gray hover:text-tm-black disabled:opacity-40"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {rodape && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-tm-surface-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{rodape}</div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- confirmação

interface PedidoConfirmacao {
  titulo: string;
  texto: React.ReactNode;
  botao: string;
  perigo?: boolean;
}

const Contexto = createContext<((p: PedidoConfirmacao) => Promise<boolean>) | null>(null);

export function ConfirmarProvider({ children }: { children: React.ReactNode }) {
  const [pedido, setPedido] = useState<(PedidoConfirmacao & { resolver: (ok: boolean) => void }) | null>(null);

  const confirmar = useCallback(
    (p: PedidoConfirmacao) => new Promise<boolean>((resolver) => setPedido({ ...p, resolver })),
    [],
  );
  const responder = useCallback(
    (ok: boolean) => {
      pedido?.resolver(ok);
      setPedido(null);
    },
    [pedido],
  );

  return (
    <Contexto.Provider value={confirmar}>
      {children}
      <Dialogo
        aberto={!!pedido}
        aoFechar={() => responder(false)}
        titulo={pedido?.titulo ?? ""}
        rodape={
          <>
            <Botao variante="secundario" data-autofocus onClick={() => responder(false)}>
              Cancelar
            </Botao>
            <Botao variante={pedido?.perigo ? "perigo" : "primario"} onClick={() => responder(true)}>
              {pedido?.botao}
            </Botao>
          </>
        }
      >
        <div className="text-[15px]">{pedido?.texto}</div>
      </Dialogo>
    </Contexto.Provider>
  );
}

/** Pede confirmação e devolve true se a pessoa confirmou. */
export function useConfirmar() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useConfirmar precisa do ConfirmarProvider");
  return c;
}
