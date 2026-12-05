import Image from "next/image";
import { clsx } from "clsx";
import { comBase } from "@/lib/caminho";

/**
 * Símbolo Tecnomotor + nome do sistema, em uma linha: "TECNOMOTOR | VÍDEOS".
 * `claro` = para fundo escuro (barras grafite). `grande` = login e telas de bloqueio.
 */
export function Marca({ claro, grande, className }: { claro?: boolean; grande?: boolean; className?: string }) {
  const lado = grande ? 40 : 30;
  return (
    <div className={clsx("flex items-center", grande ? "gap-3" : "gap-2.5", className)}>
      <Image
        src={comBase(claro ? "/marca/logo-tecnomotor-branco.png" : "/marca/logo-tecnomotor-escuro.png")}
        alt=""
        width={lado}
        height={lado}
        loading="eager"
      />
      <span className={clsx("font-cond leading-none font-bold tracking-[0.06em]", grande ? "text-[22px]" : "text-[17px]", claro ? "text-white" : "text-tm-black")}>
        TECNOMOTOR
      </span>
      <span
        className={clsx(
          "border-l pl-2.5 font-cond leading-none font-semibold tracking-[0.18em] uppercase",
          grande ? "text-sm" : "text-xs",
          claro ? "border-white/25 text-tm-accent-light" : "border-tm-surface-variant text-tm-primary",
        )}
      >
        Vídeos
      </span>
    </div>
  );
}

/** Os 3 traços da logo como composição, bem discretos, no canto de um bloco grafite. */
export function Tracos({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("pointer-events-none absolute flex flex-col items-end gap-3", className)}>
      <i className="inclinado block h-[22px] w-[150px] bg-white/5" />
      <i className="inclinado mr-[18px] block h-[22px] w-[190px] bg-white/5" />
      <i className="inclinado mr-9 block h-[22px] w-[130px] bg-white/5" />
    </div>
  );
}
