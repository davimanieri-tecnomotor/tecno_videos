import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import { clsx } from "clsx";

/**
 * Severidade com os três sinais da marca: cor, ícone de formato próprio e texto.
 * erro = ✕ em círculo, alerta = ! em triângulo, sucesso = ✓ em círculo, info = i em círculo.
 */
export type Severidade = "erro" | "alerta" | "sucesso" | "info";

const ICONE = { erro: CircleX, alerta: TriangleAlert, sucesso: CircleCheck, info: Info };
const COR_ICONE = {
  erro: "text-tm-red",
  // âmbar tem pouco contraste sobre branco: no ícone vai o laranja de apoio, o âmbar fica no fundo
  alerta: "text-tm-orange",
  sucesso: "text-tm-success",
  info: "text-tm-primary",
};

/** Ícone da severidade para fundo claro. */
export function IconeSeveridade({ tipo, className }: { tipo: Severidade; className?: string }) {
  const Icone = ICONE[tipo];
  return <Icone aria-hidden className={clsx(COR_ICONE[tipo], className)} />;
}

/**
 * Faixa de aviso com o canto direito cortado a 61°. Erro e alerta são sólidos (pedem atenção);
 * sucesso e informação ficam no cinza, com o ícone colorido. O título fica sempre visível.
 */
const CAIXA: Record<Severidade, { caixa: string; icone: string }> = {
  erro: { caixa: "bg-tm-red text-white", icone: "text-white" },
  alerta: { caixa: "bg-tm-warning text-tm-black", icone: "text-tm-black" },
  sucesso: { caixa: "bg-tm-background-gray text-tm-text", icone: "text-tm-success" },
  info: { caixa: "bg-tm-background-gray text-tm-text", icone: "text-tm-primary" },
};

export function Aviso({
  tipo,
  titulo,
  children,
  className,
}: {
  tipo: Severidade;
  titulo: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const Icone = ICONE[tipo];
  const c = CAIXA[tipo];
  return (
    <div role={tipo === "erro" ? "alert" : undefined} className={clsx("corte-canto flex gap-2.5 rounded-l-m py-3 pr-8 pl-3.5 text-[15px] leading-snug", c.caixa, className)}>
      <Icone aria-hidden className={clsx("mt-px size-5 shrink-0", c.icone)} />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{titulo}</p>
        {children && <div className="mt-1 [&_a]:font-medium [&_a]:underline">{children}</div>}
      </div>
    </div>
  );
}
