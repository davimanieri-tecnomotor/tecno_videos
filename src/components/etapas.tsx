import Link from "next/link";
import { clsx } from "clsx";
import { ChevronRight, CircleCheck, CircleHelp, CirclePlay, CircleX, Clock, ExternalLink, Scissors, ThumbsUp, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { ETAPA, ETAPAS, chaveEtapa, espera, frase, linkFinal, type ChaveEtapa } from "@/lib/etapas";
import { dias } from "@/lib/formato";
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

/**
 * Há quantos dias o vídeo está na etapa. Acima do limite combinado (LIMITE_DIAS) vira tag âmbar
 * com o triângulo; abaixo, texto simples. `curto` some com o texto quando está no prazo (só a data aparece).
 */
export function DiasNaEtapa({ video, curto }: { video: Video; curto?: boolean }) {
  const e = espera(video);
  if (!e) return null;
  if (e.atrasado) {
    return (
      <Tag tom="alerta" icone={TriangleAlert}>
        {dias(e.dias)}
      </Tag>
    );
  }
  return (
    <span className={clsx(curto ? "text-[13px] text-tm-text-secondary" : "font-cond text-sm font-semibold tracking-[0.03em] text-tm-text")}>
      {e.dias === 0 ? "hoje" : dias(e.dias)}
    </span>
  );
}

export interface ItemFluxo {
  chave: ChaveEtapa;
  quantidade: number;
  /** Quem está com o vídeo nessa etapa ("Na fila do gestor"). */
  quem: string;
  nota?: React.ReactNode;
  /** A nota é um alerta (prazo estourado): ganha o triângulo laranja. */
  alerta?: boolean;
  href: string;
  /** A etapa que depende de quem está olhando ("Sua vez"). */
  suaVez?: boolean;
}

/**
 * Faixa do painel do admin: as 5 etapas em sequência, com a quantidade de vídeos em cada uma,
 * setas entre elas e Recusados à parte. Cada célula abre a lista de vídeos já filtrada.
 */
export function FluxoEtapas({ itens, className }: { itens: ItemFluxo[]; className?: string }) {
  const sequencia = itens.filter((i) => ETAPA[i.chave].n !== null);
  const fora = itens.filter((i) => ETAPA[i.chave].n === null);
  return (
    <nav aria-label="Vídeos por etapa" className={clsx("grid grid-cols-[repeat(5,minmax(0,1fr))_24px_minmax(0,0.85fr)]", className)}>
      {sequencia.map((i, idx) => (
        <CelulaFluxo key={i.chave} item={i} seta={idx < sequencia.length - 1} ultima={idx === sequencia.length - 1} />
      ))}
      <span aria-hidden />
      {fora.map((i) => (
        <CelulaFluxo key={i.chave} item={i} ultima />
      ))}
    </nav>
  );
}

function CelulaFluxo({ item, seta, ultima }: { item: ItemFluxo; seta?: boolean; ultima?: boolean }) {
  const e = ETAPA[item.chave];
  const recusado = e.n === null;
  return (
    <Link
      href={item.href}
      className={clsx(
        "relative block border-t-[3px] border-b border-b-tm-surface-variant px-5 pt-4 pb-[18px] focus-visible:-outline-offset-2",
        !ultima && "border-r border-r-tm-surface-variant",
        item.suaVez ? "border-t-tm-primary bg-tm-background-gray hover:bg-tm-surface-variant" : recusado ? "border-t-tm-neutral hover:bg-tm-background-gray" : "border-t-tm-black hover:bg-tm-background-gray",
      )}
    >
      <span className="flex items-center gap-2">
        <span
          aria-hidden
          className={clsx(
            "inclinado inline-flex size-[22px] items-center justify-center rounded-[2px] font-cond text-[13px] leading-none font-bold text-white",
            item.suaVez ? "bg-tm-primary" : recusado ? "bg-tm-neutral" : "bg-tm-black",
          )}
        >
          <b className="desinclinado">{e.n ?? <X className="size-3" strokeWidth={3} />}</b>
        </span>
        <span className="rotulo text-tm-black">{recusado ? "Recusados" : e.rotulo}</span>
      </span>
      <span className="mt-3.5 mb-2.5 block font-cond text-5xl leading-none font-bold text-tm-black tabular-nums">
        {item.quantidade}
        <span className="sr-only">{item.quantidade === 1 ? " vídeo" : " vídeos"}</span>
      </span>
      <span className={clsx("block text-sm font-medium", item.suaVez ? "text-tm-primary" : "text-tm-black")}>{item.quem}</span>
      {item.nota && (
        <span className="mt-1 flex items-center gap-1.5 text-[13px] text-tm-text-secondary">
          {item.alerta && <TriangleAlert aria-hidden className="size-[15px] shrink-0 text-tm-orange" />}
          {item.nota}
        </span>
      )}
      {seta && (
        <span
          aria-hidden
          className="absolute top-1/2 -right-[13px] z-[1] -mt-[13px] flex size-[26px] items-center justify-center rounded-full border border-tm-surface-variant bg-white text-tm-black"
        >
          <ChevronRight className="size-[15px]" />
        </span>
      )}
    </Link>
  );
}
