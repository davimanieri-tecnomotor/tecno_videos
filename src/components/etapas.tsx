import { clsx } from "clsx";
import { CircleCheck, CircleHelp, CirclePlay, CircleX, Clock, Scissors, ThumbsUp, type LucideIcon } from "lucide-react";
import { ETAPA, ETAPAS, chaveEtapa, type ChaveEtapa } from "@/lib/etapas";
import type { Video } from "@/lib/tipos";
import { Tag, type TomTag } from "./ui/tag";

/** Cada etapa tem ícone de formato próprio, cor e nome sempre visível. */
export const VISUAL_ETAPA: Record<ChaveEtapa, { icone: LucideIcon; tom: TomTag }> = {
  analise: { icone: Clock, tom: "neutro" },
  aprovado: { icone: ThumbsUp, tom: "azul" },
  edicao: { icone: Scissors, tom: "grafite" },
  pronto: { icone: CircleCheck, tom: "verde" },
  publicado: { icone: CirclePlay, tom: "verde" },
  recusado: { icone: CircleX, tom: "vermelho" },
  desconhecido: { icone: CircleHelp, tom: "alerta" },
};

/** Selo da etapa do vídeo. Com `numero`, mostra a posição: "2 · Aprovado". */
export function SeloEtapa({
  video,
  chave,
  numero,
  className,
}: {
  video?: Pick<Video, "status" | "data_programada">;
  chave?: ChaveEtapa;
  numero?: boolean;
  className?: string;
}) {
  const k = chave ?? (video ? chaveEtapa(video) : "desconhecido");
  const e = ETAPA[k];
  const v = VISUAL_ETAPA[k];
  return (
    <Tag tom={v.tom} icone={v.icone} className={className}>
      {numero && e.n ? `${e.n} · ${e.rotulo}` : e.rotulo}
    </Tag>
  );
}

/**
 * Onde o vídeo está nas 5 etapas, em barrinhas inclinadas. Azul até a etapa atual;
 * publicado fica todo verde. Recusado não tem trilha (está fora da sequência).
 */
export function Trilha({ video, className }: { video: Pick<Video, "status" | "data_programada">; className?: string }) {
  const n = ETAPA[chaveEtapa(video)].n;
  if (!n) return null;
  return (
    <div aria-hidden className={clsx("grid grid-cols-5 gap-1.5 px-1", className)}>
      {ETAPAS.map((e) => (
        <i key={e.chave} className={clsx("inclinado block h-1.5", n === 5 ? "bg-tm-success" : (e.n ?? 0) <= n ? "bg-tm-primary" : "bg-tm-surface-variant")} />
      ))}
    </div>
  );
}

/** Legenda das 5 etapas, com número e nome, para quem ainda não conhece o caminho do vídeo. */
export function LegendaEtapas({ className }: { className?: string }) {
  return (
    <ol aria-label="Etapas do vídeo" className={clsx("grid grid-cols-5 gap-1.5 px-1", className)}>
      {ETAPAS.map((e) => (
        <li key={e.chave} className="flex flex-col gap-[7px]">
          <i aria-hidden className="inclinado block h-2 bg-tm-neutral" />
          <span className="font-cond text-[11px] leading-[1.15] font-semibold tracking-[0.02em] text-tm-black uppercase">
            <b className="block font-bold text-tm-text-secondary">{e.n}</b>
            {e.rotulo}
          </span>
        </li>
      ))}
    </ol>
  );
}
