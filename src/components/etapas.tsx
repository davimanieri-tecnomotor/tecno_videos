import Link from "next/link";
import { clsx } from "clsx";
import { ChevronRight, CircleCheck, CircleHelp, CirclePlay, CircleX, Clock, ExternalLink, Scissors, ThumbsUp, type LucideIcon } from "lucide-react";
import { ETAPA, ETAPAS, chaveEtapa, frase, linkFinal, type ChaveEtapa } from "@/lib/etapas";
import type { Video } from "@/lib/tipos";
import { classeLink } from "./ui/base";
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

/**
 * Um vídeo numa lista: tema, etapa com número, a frase do que acontece agora e a trilha.
 * A linha inteira abre o detalhe (link ou botão esticado sobre a linha); "Ver publicação"
 * fica por cima, clicável à parte.
 */
export function ItemVideo({
  video,
  href,
  aoAbrir,
  perspectiva = "parceiro",
  extra,
}: {
  video: Video;
  href?: string;
  aoAbrir?: () => void;
  perspectiva?: "parceiro" | "equipe";
  /** Linha a mais embaixo da frase (ex.: "Já reenviado em 03/12"). */
  extra?: React.ReactNode;
}) {
  const publicado = chaveEtapa(video) === "publicado" ? linkFinal(video) : "";
  const esticado = "text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4";
  const tema = video.tema || "Sem tema";
  return (
    <li className="relative border-b border-tm-surface-variant py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <h3 className="text-base leading-snug font-medium text-tm-black">
            {href ? (
              <Link href={href} className={esticado}>
                {tema}
              </Link>
            ) : (
              <button type="button" onClick={aoAbrir} className={esticado}>
                {tema}
              </button>
            )}
          </h3>
          <SeloEtapa video={video} numero />
          <p className="text-sm leading-snug text-tm-text">{frase(video, perspectiva)}</p>
          {extra && <p className="text-[13px] text-tm-text-secondary">{extra}</p>}
        </div>
        <ChevronRight aria-hidden className="mt-0.5 size-5 shrink-0 text-tm-neutral" />
      </div>
      <Trilha video={video} className="mt-3 mr-8" />
      {publicado && (
        <a href={publicado} target="_blank" rel="noreferrer" className={clsx(classeLink, "relative z-10 mt-3 py-1")}>
          Ver publicação <ExternalLink aria-hidden />
        </a>
      )}
    </li>
  );
}
