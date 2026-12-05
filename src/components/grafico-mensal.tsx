import { clsx } from "clsx";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { mesAnoInicio } from "@/lib/formato";

interface Ponto {
  mes: Date;
  total: number;
}

/**
 * Vídeos enviados por mês, em barras simples (sem biblioteca de gráfico): série única no azul,
 * o mês atual em grafite, o valor escrito em cima de cada barra e uma tabela equivalente
 * para quem não lê o gráfico.
 */
export function GraficoMensal({ pontos, altura = 150 }: { pontos: Ponto[]; altura?: number }) {
  const maximo = Math.max(1, ...pontos.map((p) => p.total));
  const espaco = altura - 22; // sobra para o número em cima da barra mais alta
  const descricao = pontos.map((p) => `${mesAnoInicio(p.mes)}: ${p.total}`).join("; ");
  const colunas = { gridTemplateColumns: `repeat(${pontos.length}, minmax(0, 1fr))` };
  return (
    <div>
      <div
        role="img"
        aria-label={`Vídeos enviados por mês. ${descricao}.`}
        className="mt-3 grid items-end gap-2 border-b-2 border-tm-black"
        style={{ ...colunas, height: altura }}
      >
        {pontos.map((p, i) => {
          const atual = i === pontos.length - 1;
          return (
            <div key={p.mes.toISOString()} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className={clsx("font-cond text-[13px] leading-none font-bold", p.total ? "text-tm-black" : "text-tm-neutral")}>{p.total}</span>
              <i className={clsx("block w-3.5 max-w-full", atual ? "bg-tm-graphite" : "bg-tm-primary")} style={{ height: Math.round((p.total / maximo) * espaco) }} />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-2 grid gap-2" style={colunas}>
        {pontos.map((p, i) => (
          <span
            key={p.mes.toISOString()}
            className={clsx(
              "text-center font-cond text-[11px] leading-none font-semibold tracking-[0.06em] uppercase",
              i === pontos.length - 1 ? "text-tm-black" : "text-tm-text-secondary",
            )}
          >
            {format(p.mes, "MMM", { locale: ptBR })}
          </span>
        ))}
      </div>
      <details className="mt-3 text-[13px] text-tm-text-secondary">
        <summary className="cursor-pointer font-cond font-semibold tracking-[0.05em] text-tm-primary uppercase">Ver em tabela</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b-2 border-tm-black">
              <th className="rotulo py-2 text-tm-text-secondary">Mês</th>
              <th className="rotulo py-2 text-right text-tm-text-secondary">Vídeos enviados</th>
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
