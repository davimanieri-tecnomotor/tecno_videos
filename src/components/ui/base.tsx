"use client";

import { forwardRef, useId, useState } from "react";
import { clsx } from "clsx";
import { Check, LoaderCircle } from "lucide-react";
import { iniciais } from "@/lib/formato";

// ---------------------------------------------------------------- botão

type VarianteBotao = "primario" | "secundario" | "perigo" | "fantasma" | "sucesso";

const VARIANTE: Record<VarianteBotao, string> = {
  primario: "bg-tm-primary text-white hover:bg-tm-navy",
  secundario: "border border-tm-surface-variant bg-white text-tm-text hover:bg-tm-background-gray",
  perigo: "bg-tm-red text-white hover:bg-tm-navy",
  sucesso: "bg-tm-success text-white hover:bg-tm-navy",
  fantasma: "text-tm-primary hover:bg-tm-primary-soft",
};

/** Classes do botão, para usar também em <Link> com cara de botão. */
export function classeBotao(variante: VarianteBotao = "primario", tamanho: "p" | "m" = "m") {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    tamanho === "p" ? "h-8 px-3 text-sm" : "h-10 px-4 text-sm",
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
      {carregando ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : icone}
      {children}
    </button>
  );
});

// ---------------------------------------------------------------- cartão e cabeçalho

export function Cartao({ className, children, ...resto }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <section className={clsx("rounded-xl border border-tm-surface-variant bg-white p-4 sm:p-5", className)} {...resto}>
      {children}
    </section>
  );
}

export function TituloCartao({ children, acao, icone }: { children: React.ReactNode; acao?: React.ReactNode; icone?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-medium text-tm-navy">
        {icone}
        {children}
      </h2>
      {acao}
    </div>
  );
}

/** Cabeçalho de página com a faixa diagonal da marca. */
export function CabecalhoPagina({ titulo, subtitulo, acoes }: { titulo: string; subtitulo?: React.ReactNode; acoes?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-stretch gap-3">
        {/* No celular o subtítulo quebra em várias linhas e a faixa inclinada, esticada nessa altura,
            invadiria o título; ali ela acompanha só o título. */}
        <span aria-hidden className="tm-faixa mt-0.5 h-7 w-1.5 shrink-0 self-start rounded-sm bg-tm-primary sm:mt-0 sm:h-auto sm:self-stretch" />
        <div>
          <h1 className="text-2xl font-medium text-tm-navy">{titulo}</h1>
          {subtitulo && <p className="mt-1 text-sm text-tm-text-secondary">{subtitulo}</p>}
        </div>
      </div>
      {acoes && <div className="flex flex-wrap gap-2">{acoes}</div>}
    </header>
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
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
        {obrigatorio && <span className="text-tm-red"> *</span>}
      </label>
      {children(id, idDesc)}
      {erro ? (
        <p id={idDesc} className="flex items-center gap-1 text-xs text-tm-red">
          {erro}
        </p>
      ) : ajuda ? (
        <p id={idDesc} className="text-xs text-tm-text-secondary">
          {ajuda}
        </p>
      ) : null}
    </div>
  );
}

// text-base no celular: abaixo de 16px o Safari do iPhone dá zoom na tela ao tocar no campo.
const CLASSE_ENTRADA =
  "w-full rounded-md border border-tm-surface-variant bg-white px-3 py-2 text-base text-tm-text placeholder:text-tm-neutral sm:text-sm focus:border-tm-primary focus:outline-none aria-[invalid=true]:border-tm-red disabled:bg-tm-background-gray";

export const Entrada = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Entrada(
  { className, ...resto },
  ref,
) {
  return <input ref={ref} className={clsx(CLASSE_ENTRADA, "h-10", className)} {...resto} />;
});

export function AreaTexto({ className, ...resto }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx(CLASSE_ENTRADA, "min-h-24", className)} {...resto} />;
}

export function Selecao({ className, children, ...resto }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={clsx(CLASSE_ENTRADA, "h-10", className)} {...resto}>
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
      <legend className="mb-1 text-sm font-medium">{rotulo}</legend>
      {todas.length === 0 ? (
        <p className="text-xs text-tm-text-secondary">Nenhuma opção cadastrada.</p>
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
                  "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs",
                  marcado ? "border-tm-primary bg-tm-primary-soft text-tm-navy" : "border-tm-surface-variant bg-white text-tm-text-secondary",
                  orfao && "border-dashed",
                )}
              >
                {marcado && <Check aria-hidden className="size-3" />}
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

export function Vazio({ icone, titulo, children }: { icone?: React.ReactNode; titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-tm-surface-variant p-6 text-center">
      {icone && <div className="text-tm-neutral">{icone}</div>}
      <p className="text-sm font-medium">{titulo}</p>
      {children && <div className="text-sm text-tm-text-secondary">{children}</div>}
    </div>
  );
}

export function Avatar({ url, nome, tamanho = 40 }: { url?: string; nome: string; tamanho?: number }) {
  const [falhou, setFalhou] = useState(false);
  const estilo = { width: tamanho, height: tamanho };
  if (url && !falhou) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- URL do Storage, sem otimização do next/image
      <img src={url} alt="" style={estilo} onError={() => setFalhou(true)} className="shrink-0 rounded-full border border-tm-surface-variant object-cover" />
    );
  }
  return (
    <span
      aria-hidden
      style={{ ...estilo, fontSize: tamanho * 0.38 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-tm-primary font-medium text-white"
    >
      {iniciais(nome)}
    </span>
  );
}

export function Abas<T extends string>({
  abas,
  ativa,
  aoMudar,
}: {
  abas: { id: T; rotulo: string; contador?: number }[];
  ativa: T;
  aoMudar: (id: T) => void;
}) {
  return (
    <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-tm-surface-variant">
      {abas.map((a) => (
        <button
          key={a.id}
          role="tab"
          type="button"
          aria-selected={a.id === ativa}
          onClick={() => aoMudar(a.id)}
          className={clsx(
            "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm",
            a.id === ativa ? "border-tm-primary font-medium text-tm-primary" : "border-transparent text-tm-text-secondary hover:text-tm-text",
          )}
        >
          {a.rotulo}
          {a.contador !== undefined && (
            <span className="rounded-full bg-tm-background-gray px-2 text-xs text-tm-text">{a.contador}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Kpi({ titulo, valor, icone, nota }: { titulo: string; valor: React.ReactNode; icone: React.ReactNode; nota?: React.ReactNode }) {
  return (
    <Cartao className="flex items-start gap-4">
      <div className="rounded-lg bg-tm-primary-soft p-2.5 text-tm-primary">{icone}</div>
      <div className="min-w-0">
        <p className="text-sm text-tm-text-secondary">{titulo}</p>
        <p className="text-2xl font-medium text-tm-navy">{valor}</p>
        {nota && <p className="mt-0.5 text-xs text-tm-text-secondary">{nota}</p>}
      </div>
    </Cartao>
  );
}

/** Barra de progresso com texto sempre visível; verde só com a meta inteira cumprida. */
export function BarraProgresso({ fracao, rotulo, atingida }: { fracao: number; rotulo: string; atingida?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, fracao)) * 100);
  return (
    <div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={rotulo}
        className="h-3 overflow-hidden rounded-full bg-tm-background-gray"
      >
        <div className={clsx("h-full rounded-full", atingida ? "bg-tm-success" : "bg-tm-primary")} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-tm-text-secondary">{rotulo}</p>
    </div>
  );
}
