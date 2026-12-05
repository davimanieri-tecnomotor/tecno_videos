import { clsx } from "clsx";
import { Marca, Tracos } from "./marca";

/**
 * Tela solta, fora das cascas (login, termo, bloqueios): no celular, bloco grafite com a marca
 * no alto e o conteúdo embaixo; no computador, duas colunas.
 */
export function TelaMarca({
  children,
  destaque,
  largura = "estreita",
}: {
  children: React.ReactNode;
  destaque?: React.ReactNode;
  largura?: "estreita" | "larga";
}) {
  return (
    <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[1.1fr_1fr]">
      <div className="corte-canto-g relative overflow-hidden bg-tm-graphite px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-14 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:p-12 lg:[clip-path:none]">
        <Tracos className="top-1.5 -right-10 lg:top-auto lg:right-16 lg:bottom-28 lg:scale-150" />
        <Marca claro grande className="relative" />
        {destaque && <div className="relative mt-8 lg:mt-0">{destaque}</div>}
        <p className="relative hidden text-xs text-tm-on-dark lg:block">Tecnomotor Eletrônica do Brasil S.A.</p>
      </div>
      <div className="flex justify-center px-5 pt-8 pb-12 lg:items-center lg:p-12">
        <div className={clsx("w-full", largura === "estreita" ? "max-w-sm" : "max-w-xl")}>{children}</div>
      </div>
    </div>
  );
}

/** Título das telas soltas. */
export function TituloTela({ children }: { children: React.ReactNode }) {
  return <h1 className="font-cond text-[28px] leading-tight font-bold text-tm-black">{children}</h1>;
}
