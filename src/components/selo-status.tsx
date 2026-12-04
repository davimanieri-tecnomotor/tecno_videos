import { CircleCheck, CircleHelp, CircleX, Clock, Rocket, Scissors, ThumbsUp } from "lucide-react";
import { clsx } from "clsx";
import { ROTULO_STATUS, STATUS, type StatusVideo } from "@/lib/status";
import type { Video } from "@/lib/tipos";

/** Cada status tem ícone de formato próprio, cor e texto sempre visível. */
const ESTILO: Record<StatusVideo, { icone: typeof Clock; fundo: string; cor: string }> = {
  Pendente: { icone: Clock, fundo: "bg-tm-neutral-soft", cor: "text-tm-text-secondary" },
  Aceito: { icone: ThumbsUp, fundo: "bg-tm-primary-soft", cor: "text-tm-primary" },
  editando: { icone: Scissors, fundo: "bg-tm-navy-soft", cor: "text-tm-navy" },
  editado: { icone: CircleCheck, fundo: "bg-tm-success-soft", cor: "text-tm-success" },
  Recusado: { icone: CircleX, fundo: "bg-tm-red-soft", cor: "text-tm-red" },
  Desconhecido: { icone: CircleHelp, fundo: "bg-tm-neutral-soft", cor: "text-tm-text-secondary" },
};

/** "Lançado" é calculado: editado e com a data programada já passada. */
export function lancado(v: Video, agora = new Date()): boolean {
  return v.status === STATUS.editado && !!v.data_programada && v.data_programada <= agora;
}

export function SeloStatus({ status, video, className }: { status: StatusVideo; video?: Video; className?: string }) {
  const ehLancado = video ? lancado(video) : false;
  const e = ehLancado ? { icone: Rocket, fundo: "bg-tm-success-soft", cor: "text-tm-success" } : ESTILO[status];
  const Icone = e.icone;
  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-tm-text", e.fundo, className)}>
      <Icone aria-hidden className={clsx("size-3.5", e.cor)} />
      {ehLancado ? "Lançado" : ROTULO_STATUS[status]}
    </span>
  );
}
