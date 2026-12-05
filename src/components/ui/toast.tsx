"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { X } from "lucide-react";
import { mensagemDeErro } from "@/lib/erros";
import { IconeSeveridade, type Severidade } from "./aviso";

interface Toast {
  id: number;
  tipo: Severidade;
  texto: string;
}

interface Api {
  sucesso: (texto: string) => void;
  erro: (e: unknown) => void;
  alerta: (texto: string) => void;
  info: (texto: string) => void;
}

const Contexto = createContext<Api | null>(null);

const FUNDO: Record<Severidade, string> = {
  sucesso: "border-l-tm-success",
  erro: "border-l-tm-red",
  alerta: "border-l-tm-warning",
  info: "border-l-tm-primary",
};

let proximoId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [lista, setLista] = useState<Toast[]>([]);

  const fechar = useCallback((id: number) => setLista((l) => l.filter((t) => t.id !== id)), []);
  const mostrar = useCallback(
    (tipo: Severidade, texto: string) => {
      const id = proximoId++;
      setLista((l) => [...l.slice(-3), { id, tipo, texto }]);
      setTimeout(() => fechar(id), tipo === "erro" ? 9000 : 5000);
    },
    [fechar],
  );

  const api = useMemo<Api>(
    () => ({
      sucesso: (t) => mostrar("sucesso", t),
      erro: (e) => mostrar("erro", mensagemDeErro(e)),
      alerta: (t) => mostrar("alerta", t),
      info: (t) => mostrar("info", t),
    }),
    [mostrar],
  );

  return (
    <Contexto.Provider value={api}>
      {children}
      {/* No celular sobe acima das abas de baixo do parceiro (76 px + área segura do iPhone). */}
      <div
        aria-live="polite"
        className="fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 lg:bottom-4"
      >
        {lista.map((t) => (
          <div
            key={t.id}
            role={t.tipo === "erro" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-l-m border border-l-4 border-tm-surface-variant bg-white p-3 text-[15px] shadow-lg ${FUNDO[t.tipo]}`}
          >
            <IconeSeveridade tipo={t.tipo} className="mt-0.5 size-5 shrink-0" />
            <p className="flex-1">{t.texto}</p>
            <button type="button" onClick={() => fechar(t.id)} aria-label="Fechar aviso" className="text-tm-text-secondary hover:text-tm-text">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}

export function useToast(): Api {
  const api = useContext(Contexto);
  if (!api) throw new Error("useToast precisa do ToastProvider");
  return api;
}
