import Image from "next/image";
import { clsx } from "clsx";
import { comBase } from "@/lib/caminho";

/** Símbolo Tecnomotor com o nome do sistema. `claro` = para fundo escuro. */
export function Marca({ claro, className }: { claro?: boolean; className?: string }) {
  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <Image
        src={comBase(claro ? "/marca/logo-tecnomotor-branco.png" : "/marca/logo-tecnomotor-escuro.png")}
        alt=""
        width={40}
        height={40}
        priority
      />
      <div className="leading-tight">
        <p className={clsx("text-lg font-bold tracking-wide", claro ? "text-white" : "text-tm-navy")}>TECNOMOTOR</p>
        <p className={clsx("text-xs tracking-[0.2em] uppercase", claro ? "text-tm-accent-light" : "text-tm-primary")}>Vídeos</p>
      </div>
    </div>
  );
}
