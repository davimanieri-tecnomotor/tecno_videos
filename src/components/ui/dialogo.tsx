"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { Botao } from "./base";

/** Diálogo modal. Esc e o fundo fecham, a não ser que `bloqueado` (ex.: gravando). */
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

  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    caixa.current?.querySelector<HTMLElement>("input, textarea, select, button:not([data-fechar])")?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !bloqueado) aoFechar();
    };
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      anterior?.focus();
    };
  }, [aberto, aoFechar, bloqueado]);

  if (!aberto) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-tm-navy/60 p-0 sm:items-center sm:p-4"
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
          "flex max-h-[92dvh] w-full flex-col rounded-t-xl bg-white shadow-2xl sm:rounded-xl",
          largura === "md" && "sm:max-w-lg",
          largura === "lg" && "sm:max-w-2xl",
          largura === "xl" && "sm:max-w-4xl",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-tm-surface-variant px-5 py-3">
          <h2 id={id} className="text-lg font-medium text-tm-navy">
            {titulo}
          </h2>
          <button
            type="button"
            data-fechar
            onClick={aoFechar}
            disabled={bloqueado}
            aria-label="Fechar"
            className="rounded p-1 text-tm-text-secondary hover:bg-tm-background-gray disabled:opacity-40"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {rodape && <div className="flex flex-wrap justify-end gap-2 border-t border-tm-surface-variant px-5 py-3">{rodape}</div>}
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
            <Botao variante="secundario" onClick={() => responder(false)}>
              Cancelar
            </Botao>
            <Botao variante={pedido?.perigo ? "perigo" : "primario"} onClick={() => responder(true)}>
              {pedido?.botao}
            </Botao>
          </>
        }
      >
        <div className="text-sm">{pedido?.texto}</div>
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
