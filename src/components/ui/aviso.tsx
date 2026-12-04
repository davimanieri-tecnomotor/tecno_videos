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
  // âmbar tem pouco contraste sobre branco: no ícone vai o laranja de apoio, o âmbar fica no fundo e na borda
  alerta: "text-tm-orange",
  sucesso: "text-tm-success",
  info: "text-tm-primary",
};
const CAIXA = {
  erro: "bg-tm-red-soft border-tm-red",
  alerta: "bg-tm-warning-soft border-tm-warning",
  sucesso: "bg-tm-success-soft border-tm-success",
  info: "bg-tm-primary-soft border-tm-primary",
};

export function IconeSeveridade({ tipo, className }: { tipo: Severidade; className?: string }) {
  const Icone = ICONE[tipo];
  return <Icone aria-hidden className={clsx(COR_ICONE[tipo], className)} />;
}

/** Caixa de aviso. O título fica sempre visível; a cor nunca é o único sinal. */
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
  return (
    <div role={tipo === "erro" ? "alert" : undefined} className={clsx("flex gap-3 rounded-lg border-l-4 p-3 text-sm", CAIXA[tipo], className)}>
      <IconeSeveridade tipo={tipo} className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{titulo}</p>
        {children && <div className="mt-1 text-tm-text">{children}</div>}
      </div>
    </div>
  );
}
