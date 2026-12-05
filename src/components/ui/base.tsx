"use client";

import { forwardRef, useId, useRef, useState } from "react";
import { clsx } from "clsx";
import { Check, LoaderCircle } from "lucide-react";
import { iniciais } from "@/lib/formato";

// ---------------------------------------------------------------- botão

/**
 * Botões híbridos como a logo: canto esquerdo arredondado, direito cortado a 61°,
 * rótulo condensado itálico em caixa alta (Style Guide). O recorte (clip-path) esconderia
 * o contorno de foco, por isso o foco é um anel por dentro (inset-ring).
 */
type VarianteBotao = "primario" | "secundario" | "escuro" | "destaque" | "perigo" | "sucesso" | "fantasma";

const VARIANTE: Record<VarianteBotao, string> = {
  primario: "bg-tm-primary text-white hover:bg-tm-navy focus-visible:inset-ring-tm-accent-light",
  secundario: "bg-tm-background-gray text-tm-black hover:bg-tm-surface-variant focus-visible:inset-ring-tm-primary",
  escuro: "bg-tm-graphite text-white hover:bg-tm-black focus-visible:inset-ring-tm-accent-light",
  destaque: "bg-tm-accent text-tm-black hover:bg-tm-accent-light focus-visible:inset-ring-tm-graphite",
  perigo: "bg-tm-red text-white hover:brightness-90 focus-visible:inset-ring-tm-accent-light",
  sucesso: "bg-tm-success text-white hover:brightness-90 focus-visible:inset-ring-tm-accent-light",
  fantasma: "text-tm-primary hover:underline",
};

/** Classes do botão, para usar também em <Link> com cara de botão. */
export function classeBotao(variante: VarianteBotao = "primario", tamanho: "p" | "m" = "m") {
  const forma =
    variante === "fantasma"
      ? clsx("px-1", tamanho === "p" ? "h-8 text-[13px]" : "h-11 text-[15px]")
      : clsx(
          "focus-visible:outline-none focus-visible:inset-ring-[3px]",
          tamanho === "p" ? "corte-61-p h-8 rounded-l-p pr-6 pl-3 text-[13px]" : "corte-61 h-11 rounded-l-m pr-[30px] pl-[18px] text-[15px]",
        );
  return clsx(
    "inline-flex shrink-0 items-center justify-center gap-2 font-cond leading-none font-semibold tracking-[0.04em] whitespace-nowrap uppercase italic transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-[18px] [&_svg]:shrink-0",
    forma,
    VARIANTE[variante],
  );
}

export interface PropsBotao extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao;
  tamanho?: "p" | "m";
  carregando?: boolean;
  icone?: React.ReactNode;
}

export const Botao = forwardRef<HTMLButtonElement, PropsBotao>(function Botao(
  { variante = "primario", tamanho = "m", carregando, icone, className, children, disabled, type = "button", ...resto },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      className={clsx(classeBotao(variante, tamanho), className)}
      {...resto}
    >
      {carregando ? <LoaderCircle aria-hidden className="animate-spin" /> : icone}
      {children}
    </button>
  );
});

/** Link de texto condensado ("Ver todos →"), para cabeçalhos de seção e ações secundárias. */
export const classeLink =
  "inline-flex items-center gap-1 font-cond text-[13px] leading-none font-semibold tracking-[0.05em] whitespace-nowrap text-tm-primary uppercase hover:underline [&_svg]:size-3.5";

// ---------------------------------------------------------------- títulos e seções

/** Título da página, grande e condensado, sem subtítulo explicando a tela. */
export function TituloPagina({ titulo, rotulo, acoes, className }: { titulo: string; rotulo?: React.ReactNode; acoes?: React.ReactNode; className?: string }) {
  return (
    <header className={clsx("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
      <h1 className="font-cond text-[32px] leading-none font-bold tracking-[-0.01em] text-tm-black">{titulo}</h1>
      {rotulo && <p className="rotulo text-tm-text-secondary">{rotulo}</p>}
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </header>
  );
}

/**
 * Seção sem cartão: título condensado, régua até a borda e, à direita, contagem ou ação.
 * Lembra um desenho técnico; o conteúdo fica solto no fundo branco.
 */
export function Secao({
  titulo,
  conta,
  acao,
  children,
  className,
  id,
  nivel = 2,
}: {
  titulo: string;
  conta?: React.ReactNode;
  acao?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  id?: string;
  /** 3 dentro de diálogos, onde o h2 é o título do diálogo. */
  nivel?: 2 | 3;
}) {
  const H = nivel === 3 ? "h3" : "h2";
  return (
    <section id={id} className={clsx("scroll-mt-6", className)} aria-label={titulo}>
      <div className="mb-1 flex items-center gap-3">
        <H className="font-cond text-sm leading-none font-bold tracking-[0.08em] whitespace-nowrap text-tm-black uppercase">{titulo}</H>
        <span aria-hidden className="h-px flex-1 bg-tm-surface-variant" />
        {conta !== undefined && <span className="font-cond text-sm leading-none font-bold text-tm-text-secondary">{conta}</span>}
        {acao}
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- linhas de lista

/** Lista de linhas com divisória (produtos, valores, compromissos, cadastros). */
export function Linhas({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={clsx("flex flex-col", className)}>{children}</ul>;
}

/**
 * Uma linha: título e detalhe à esquerda; valor e/ou ação à direita. Sem cartão, só a divisória.
 * O valor sai em número condensado (dinheiro, quantidade).
 */
export function Linha({
  titulo,
  detalhe,
  valor,
  acao,
  densa,
  className,
}: {
  titulo: React.ReactNode;
  detalhe?: React.ReactNode;
  valor?: React.ReactNode;
  acao?: React.ReactNode;
  /** Listas longas de cadastro: menos respiro entre as linhas. */
  densa?: boolean;
  className?: string;
}) {
  return (
    <li className={clsx("flex items-center justify-between gap-3 border-b border-tm-surface-variant last:border-b-0", densa ? "py-2" : "py-3.5", className)}>
      <div className="min-w-0 flex-1">
        <p className="text-base leading-snug font-medium whitespace-pre-line text-tm-black">{titulo}</p>
        {detalhe && <p className="mt-0.5 text-[13px] text-tm-text-secondary">{detalhe}</p>}
      </div>
      {valor !== undefined && <span className="shrink-0 font-cond text-[17px] leading-none font-bold whitespace-nowrap text-tm-black tabular-nums">{valor}</span>}
      {acao}
    </li>
  );
}

/** Total embaixo de uma lista de valores, com a régua preta em cima. */
export function Total({ rotulo = "Total", valor }: { rotulo?: string; valor: React.ReactNode }) {
  return (
    <p className="flex items-center justify-between border-t-2 border-tm-black pt-3">
      <span className="font-cond text-[13px] leading-none font-bold tracking-[0.08em] text-tm-black uppercase">{rotulo}</span>
      <span className="font-cond text-[17px] leading-none font-bold text-tm-black tabular-nums">{valor}</span>
    </p>
  );
}

/** Botão só com ícone (excluir, editar), com área de toque de 40 px. */
export function BotaoIcone({
  rotulo,
  perigo,
  className,
  children,
  ...resto
}: { rotulo: string; perigo?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      title={rotulo}
      className={clsx(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-p disabled:opacity-40 [&_svg]:size-[18px]",
        perigo ? "text-tm-red hover:bg-tm-background-gray" : "text-tm-text-secondary hover:bg-tm-background-gray hover:text-tm-black",
        className,
      )}
      {...resto}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------- meta em segmentos

/**
 * Progresso em paralelogramos, como os 3 traços da logo: um segmento por vídeo (ou venda).
 * Acima de 20 o número de segmentos fica fixo em 20 e o preenchimento é proporcional.
 */
export function Segmentos({
  total,
  cheios,
  escuro,
  mini,
  rotulo,
  className,
}: {
  total: number;
  cheios: number;
  escuro?: boolean;
  mini?: boolean;
  rotulo: string;
  className?: string;
}) {
  const n = Math.max(1, Math.min(total, 20));
  const feitos = total > 20 ? Math.round((Math.min(cheios, total) / total) * 20) : Math.min(cheios, n);
  return (
    <div role="img" aria-label={rotulo} className={clsx("flex", mini ? "gap-[3px] px-[3px]" : "gap-[7px] px-1.5", className)}>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          className={clsx(
            "inclinado block flex-1",
            mini ? "h-2 border-[1.5px]" : "h-4 border-2",
            i < feitos
              ? escuro
                ? "border-tm-accent bg-tm-accent"
                : "border-tm-primary bg-tm-primary"
              : escuro
                ? "border-tm-neutral"
                : "border-tm-surface-variant",
          )}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- campos

export function Campo({
  rotulo,
  erro,
  ajuda,
  children,
  obrigatorio,
}: {
  rotulo: string;
  erro?: string | null;
  ajuda?: React.ReactNode;
  obrigatorio?: boolean;
  children: (id: string, descricao: string | undefined) => React.ReactNode;
}) {
  const id = useId();
  const idDesc = erro || ajuda ? `${id}-desc` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-cond text-[13px] leading-none font-semibold tracking-[0.06em] text-tm-black uppercase">
        {rotulo}
        {obrigatorio && <span className="text-tm-red"> *</span>}
      </label>
      {children(id, idDesc)}
      {erro ? (
        <p id={idDesc} className="text-[13px] text-tm-red">
          {erro}
        </p>
      ) : ajuda ? (
        <p id={idDesc} className="text-[13px] text-tm-text-secondary">
          {ajuda}
        </p>
      ) : null}
    </div>
  );
}

// text-base no celular: abaixo de 16px o Safari do iPhone dá zoom na tela ao tocar no campo.
// Borda no cinza azulado (#8A959C): o cinza claro some no branco (contraste abaixo de 3:1).
const CLASSE_ENTRADA =
  "w-full rounded-p border border-tm-neutral bg-white px-3 py-2 text-base text-tm-black placeholder:text-tm-neutral sm:text-[15px] focus:border-tm-primary focus:inset-ring-1 focus:inset-ring-tm-primary focus:outline-none aria-[invalid=true]:border-tm-red disabled:border-tm-surface-variant disabled:bg-tm-background-gray disabled:text-tm-text-secondary";

export const Entrada = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Entrada(
  { className, ...resto },
  ref,
) {
  return <input ref={ref} className={clsx(CLASSE_ENTRADA, "h-11", className)} {...resto} />;
});

export function AreaTexto({ className, ...resto }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx(CLASSE_ENTRADA, "min-h-24", className)} {...resto} />;
}

export function Selecao({ className, children, ...resto }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={clsx(CLASSE_ENTRADA, "h-11", className)} {...resto}>
      {children}
    </select>
  );
}

/** Seleção múltipla em chips. Valores fora das opções (ex.: apagados do catálogo) continuam visíveis. */
export function Chips({
  opcoes,
  valor,
  aoMudar,
  rotulo,
}: {
  opcoes: string[];
  valor: string[];
  aoMudar: (v: string[]) => void;
  rotulo: string;
}) {
  const todas = [...new Set([...opcoes, ...valor])];
  return (
    <fieldset>
      <legend className="mb-2 font-cond text-[13px] leading-none font-semibold tracking-[0.06em] text-tm-black uppercase">{rotulo}</legend>
      {todas.length === 0 ? (
        <p className="text-[13px] text-tm-text-secondary">Nenhuma opção cadastrada.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {todas.map((o) => {
            const marcado = valor.includes(o);
            const orfao = !opcoes.includes(o);
            return (
              <button
                key={o}
                type="button"
                aria-pressed={marcado}
                onClick={() => aoMudar(marcado ? valor.filter((v) => v !== o) : [...valor, o])}
                title={orfao ? "Este item não existe mais no cadastro" : undefined}
                className={clsx(
                  "inline-flex h-8 items-center gap-1.5 rounded-l-p pl-3 font-cond text-[13px] font-semibold tracking-[0.04em] uppercase focus-visible:outline-none",
                  marcado
                    ? "corte-61-p bg-tm-primary pr-6 text-white focus-visible:inset-ring-[3px] focus-visible:inset-ring-tm-accent-light"
                    : "rounded-r-p bg-white pr-3 text-tm-text inset-ring-1 inset-ring-tm-neutral hover:bg-tm-background-gray focus-visible:inset-ring-2 focus-visible:inset-ring-tm-primary",
                  orfao && "italic",
                )}
              >
                {marcado && <Check aria-hidden className="size-3.5" />}
                {o}
                {orfao && " (removido)"}
              </button>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

// ---------------------------------------------------------------- estados

export function Carregando({ texto = "Carregando…", className }: { texto?: string; className?: string }) {
  return (
    <div role="status" className={clsx("flex items-center justify-center gap-2 p-6 text-sm text-tm-text-secondary", className)}>
      <LoaderCircle aria-hidden className="size-5 animate-spin text-tm-primary" />
      {texto}
    </div>
  );
}

/** Estado vazio: uma frase e, se houver, o que fazer. Sem ícone decorativo. */
export function Vazio({ titulo, children, className }: { icone?: React.ReactNode; titulo: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("py-5", className)}>
      <p className="text-[15px] font-medium text-tm-black">{titulo}</p>
      {children && <div className="mt-1 text-sm text-tm-text-secondary">{children}</div>}
    </div>
  );
}

const TOM_AVATAR = {
  grafite: "bg-tm-graphite text-white",
  azul: "bg-tm-primary text-white", // sobre a barra grafite
  claro: "bg-tm-surface-variant text-tm-black", // em listas longas, para não pesar
};

export function Avatar({
  url,
  nome,
  tamanho = 40,
  tom = "grafite",
  className,
}: {
  url?: string;
  nome: string;
  tamanho?: number;
  tom?: keyof typeof TOM_AVATAR;
  className?: string;
}) {
  const [falhou, setFalhou] = useState(false);
  const estilo = { width: tamanho, height: tamanho };
  if (url && !falhou) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL do Storage, sem otimização do next/image
      <img src={url} alt="" style={estilo} onError={() => setFalhou(true)} className={clsx("shrink-0 rounded-full object-cover", className)} />
    );
  }
  return (
    <span
      aria-hidden
      style={{ ...estilo, fontSize: Math.max(11, tamanho * 0.4) }}
      className={clsx("inline-flex shrink-0 items-center justify-center rounded-full font-cond font-bold tracking-[0.04em]", TOM_AVATAR[tom], className)}
    >
      {iniciais(nome)}
    </span>
  );
}

/** Abas com teclado: setas, Home e End trocam de aba (padrão WAI-ARIA de tabs com ativação automática). */
export function Abas<T extends string>({
  abas,
  ativa,
  aoMudar,
  className,
}: {
  abas: { id: T; rotulo: string; contador?: number }[];
  ativa: T;
  aoMudar: (id: T) => void;
  className?: string;
}) {
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);

  function tecla(e: React.KeyboardEvent, i: number) {
    const n = abas.length;
    const destino = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    botoes.current[destino]?.focus();
    aoMudar(abas[destino].id);
  }

  return (
    <div role="tablist" className={clsx("mb-5 flex gap-1 overflow-x-auto border-b border-tm-surface-variant", className)}>
      {abas.map((a, i) => {
        const atual = a.id === ativa;
        return (
          <button
            key={a.id}
            ref={(el) => {
              botoes.current[i] = el;
            }}
            role="tab"
            type="button"
            aria-selected={atual}
            tabIndex={atual ? 0 : -1}
            onClick={() => aoMudar(a.id)}
            onKeyDown={(e) => tecla(e, i)}
            className={clsx(
              "relative flex h-11 shrink-0 items-center gap-2 px-4 font-cond text-sm font-semibold tracking-[0.08em] uppercase focus-visible:-outline-offset-2",
              atual
                ? "text-tm-black after:absolute after:inset-x-3 after:bottom-0 after:h-1 after:-skew-x-[29deg] after:bg-tm-primary"
                : "text-tm-text-secondary hover:text-tm-black",
            )}
          >
            {a.rotulo}
            {a.contador !== undefined && <span className={clsx("font-bold", atual ? "text-tm-primary" : "text-tm-neutral")}>{a.contador}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- legado (sai quando as telas forem migradas)

/** @deprecated Use Secao. Mantido só até a migração das telas. */
export function Cartao({ className, children, ...resto }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <section className={clsx("rounded-l-m border border-tm-surface-variant bg-white p-4 sm:p-5", className)} {...resto}>
      {children}
    </section>
  );
}

/** @deprecated Use Secao. O ícone não é mais desenhado: título de seção não leva ícone. */
export function TituloCartao({ children, acao }: { children: React.ReactNode; acao?: React.ReactNode; icone?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="font-cond text-sm leading-none font-bold tracking-[0.08em] text-tm-black uppercase">{children}</h2>
      {acao}
    </div>
  );
}

/** @deprecated Use TituloPagina. */
export function CabecalhoPagina({ titulo, subtitulo, acoes }: { titulo: string; subtitulo?: React.ReactNode; acoes?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-cond text-[32px] leading-none font-bold tracking-[-0.01em] text-tm-black">{titulo}</h1>
        {subtitulo && <p className="mt-2 text-sm text-tm-text-secondary">{subtitulo}</p>}
      </div>
      {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
    </header>
  );
}

/** @deprecated Some na migração do painel. */
export function Kpi({ titulo, valor, nota }: { titulo: string; valor: React.ReactNode; icone?: React.ReactNode; nota?: React.ReactNode }) {
  return (
    <div className="border-t-[3px] border-tm-black bg-white pt-3">
      <p className="rotulo text-tm-text-secondary">{titulo}</p>
      <p className="mt-2 font-cond text-[40px] leading-none font-bold text-tm-black tabular-nums">{valor}</p>
      {nota && <p className="mt-1.5 text-[13px] text-tm-text-secondary">{nota}</p>}
    </div>
  );
}

/** @deprecated Use Segmentos. */
export function BarraProgresso({ fracao, rotulo, atingida }: { fracao: number; rotulo: string; atingida?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, fracao)) * 100);
  return (
    <div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={rotulo} className="h-2 overflow-hidden bg-tm-background-gray">
        <div className={clsx("h-full", atingida ? "bg-tm-success" : "bg-tm-primary")} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-[13px] text-tm-text-secondary">{rotulo}</p>
    </div>
  );
}
