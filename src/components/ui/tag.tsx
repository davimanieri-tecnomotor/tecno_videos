import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";

/**
 * Selo: canto esquerdo arredondado, direito cortado a 61°, cor sólida.
 * Sempre ícone + texto: a cor nunca é o único sinal (regra de daltonismo da marca).
 */
export type TomTag = "neutro" | "claro" | "azul" | "grafite" | "verde" | "vermelho" | "alerta";

const TOM: Record<TomTag, string> = {
  neutro: "bg-tm-surface-variant text-tm-text",
  claro: "bg-tm-background-gray text-tm-text",
  azul: "bg-tm-primary text-white",
  grafite: "bg-tm-graphite text-white",
  verde: "bg-tm-success text-white",
  vermelho: "bg-tm-red text-white",
  alerta: "bg-tm-warning text-tm-black",
};

export function Tag({ tom, icone: Icone, children, className }: { tom: TomTag; icone: LucideIcon; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "corte-61-tag inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-l-p pr-[14px] pl-[7px] font-cond text-xs leading-none font-semibold tracking-[0.05em] whitespace-nowrap uppercase",
        TOM[tom],
        className,
      )}
    >
      <Icone aria-hidden className="size-[13px] shrink-0" strokeWidth={2.5} />
      {children}
    </span>
  );
}
