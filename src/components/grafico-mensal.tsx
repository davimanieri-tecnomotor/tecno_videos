import { clsx } from "clsx";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { mesAnoInicio } from "@/lib/formato";

interface Ponto {
  mes: Date;
  total: number;
}

/** Listras a 61° (as da logo) para o mês que ainda está em aberto. Cores derivadas dos tokens. */
const LISTRAS = "repeating-linear-gradient(119deg, var(--tm-graphite) 0 5px, color-mix(in srgb, var(--tm-graphite) 55%, var(--tm-white)) 5px 9px)";

/** Topo da barra no formato dos botões: canto esquerdo arredondado, direito cortado a 61°. */
const TOPO = "polygon(0 0, calc(100% - min(7px, 50%)) 0, 100% min(13px, 100%), 100% 100%, 0 100%)";

const mesCurto = (d: Date) => format(d, "MMM", { locale: ptBR });

/**
 * Vídeos por mês, em barras desenhadas em CSS (sem biblioteca de gráfico).
 * Série única no azul; o mês atual, ainda em aberto, em grafite listrado; o valor escrito em cima
 * de cada barra; a linha tracejada da meta, quando houver; e a tabela equivalente para quem não lê o gráfico.
 */
export function GraficoMensal({ pontos, altura = 170, meta }: { pontos: Ponto[]; altura?: number; meta?: number }) {
  const temMeta = !!meta && meta > 0;
  const maximo = Math.max(1, temMeta ? meta : 0, ...pontos.map((p) => p.total));
  const espaco = altura - 26; // sobra para o número em cima da barra mais alta
  const px = (n: number) => Math.round((n / maximo) * espaco);
  const colunas = { gridTemplateColumns: `repeat(${pontos.length}, minmax(0, 1fr))` };
  const total = pontos.reduce((s, p) => s + p.total, 0);
  const atual = pontos[pontos.length - 1];
  const descricao = pontos.map((p) => `${mesAnoInicio(p.mes)}: ${p.total}`).join("; ");

  return (
    <div>
      <div
        role="img"
        aria-label={`Vídeos por mês${temMeta ? `, meta de ${meta}` : ""}. ${descricao}. O último mês ainda está em aberto.`}
        className="relative mt-4"
        style={{ height: altura }}
      >
        {temMeta && (
          <div aria-hidden className="absolute inset-x-0 z-10 border-t-2 border-dashed border-tm-text" style={{ bottom: px(meta) + 2 }}>
            <span className="absolute -top-[9px] right-0 bg-white pl-2 font-cond text-xs leading-none font-bold tracking-[0.08em] text-tm-text uppercase">
              Meta {meta}
            </span>
          </div>
        )}
        <div className="grid h-full items-end gap-x-2 border-b-2 border-tm-black" style={colunas}>
          {pontos.map((p, i) => {
            const ehAtual = i === pontos.length - 1;
            return (
              <div key={p.mes.toISOString()} title={`${mesAnoInicio(p.mes)}: ${p.total}`} className="group flex h-full flex-col items-center justify-end">
                <span
                  className={clsx(
                    "mb-1.5 font-cond leading-none font-bold tabular-nums",
                    p.total ? "text-[15px] text-tm-black" : "text-[13px] text-tm-neutral",
                  )}
                >
                  {p.total}
                </span>
                {p.total > 0 ? (
                  <i
                    className={clsx("block w-[58%] max-w-10 min-w-2.5 rounded-tl-p transition-colors", !ehAtual && "bg-tm-primary group-hover:bg-tm-navy")}
                    style={{ height: Math.max(4, px(p.total)), clipPath: TOPO, ...(ehAtual ? { background: LISTRAS } : null) }}
                  />
                ) : (
                  <i className="block h-0.5 w-[58%] max-w-10 min-w-2.5 bg-tm-surface-variant" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div aria-hidden className="mt-2 grid gap-x-2" style={colunas}>
        {pontos.map((p, i) => {
          const ehAtual = i === pontos.length - 1;
          // Ano embaixo do primeiro mês e de cada janeiro, para não confundir dez/2025 com dez/2026.
          const mostraAno = i === 0 || p.mes.getMonth() === 0;
          return (
            <span key={p.mes.toISOString()} className="text-center font-cond leading-none">
              <span className={clsx("block text-[11px] font-semibold tracking-[0.06em] uppercase", ehAtual ? "text-tm-black" : "text-tm-text-secondary")}>
                {mesCurto(p.mes)}
              </span>
              {mostraAno && <span className="mt-1 block text-[10px] font-semibold tracking-[0.04em] text-tm-neutral">{p.mes.getFullYear()}</span>}
            </span>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px] text-tm-text-secondary">
        <span>
          <b className="font-cond text-[15px] font-bold text-tm-black">{total}</b> {total === 1 ? "vídeo" : "vídeos"} em {pontos.length} meses
        </span>
        <span className="flex items-center gap-2">
          <i aria-hidden className="block h-3 w-4 rounded-tl-p" style={{ background: LISTRAS, clipPath: TOPO }} />
          {mesAnoInicio(atual.mes).split(" de ")[0]} ainda em aberto
        </span>
      </div>

      <details className="mt-3 text-[13px] text-tm-text-secondary">
        <summary className="cursor-pointer font-cond font-semibold tracking-[0.05em] text-tm-primary uppercase">Ver em tabela</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b-2 border-tm-black">
              <th className="rotulo py-2 text-tm-text-secondary">Mês</th>
              <th className="rotulo py-2 text-right text-tm-text-secondary">Vídeos</th>
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.mes.toISOString()} className="border-b border-tm-surface-variant">
                <td className="py-1.5 text-tm-text">{mesAnoInicio(p.mes)}</td>
                <td className="py-1.5 text-right font-cond font-bold text-tm-black tabular-nums">{p.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
