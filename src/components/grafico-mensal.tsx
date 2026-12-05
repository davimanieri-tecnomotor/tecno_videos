import { clsx } from "clsx";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { mesAnoInicio } from "@/lib/formato";

interface Ponto {
  mes: Date;
  total: number;
  /** Meta daquele mês (0 ou ausente = sem meta). A linha acompanha a meta de cada mês (spec 001). */
  meta?: number;
}

/** Trechos seguidos com a mesma meta, para a linha em degrau, os rótulos e a descrição. */
function trechosDaMeta(pontos: Ponto[]) {
  const trechos: { meta: number; de: number; ate: number }[] = [];
  pontos.forEach((p, i) => {
    const meta = p.meta && p.meta > 0 ? p.meta : 0;
    const ultimo = trechos[trechos.length - 1];
    if (ultimo && ultimo.meta === meta && ultimo.ate === i - 1) ultimo.ate = i;
    else trechos.push({ meta, de: i, ate: i });
  });
  return trechos.filter((t) => t.meta > 0);
}

/** Listras a 61° (as da logo) para o mês que ainda está em aberto. Cores derivadas dos tokens. */
const LISTRAS = "repeating-linear-gradient(119deg, var(--tm-graphite) 0 5px, color-mix(in srgb, var(--tm-graphite) 55%, var(--tm-white)) 5px 9px)";

/** Topo da barra no formato dos botões: canto esquerdo arredondado, direito cortado a 61°. */
const TOPO = "polygon(0 0, calc(100% - min(7px, 50%)) 0, 100% min(13px, 100%), 100% 100%, 0 100%)";

const mesCurto = (d: Date) => format(d, "MMM", { locale: ptBR });
const mesComAno = (d: Date) => format(d, "MMM/yyyy", { locale: ptBR });

/**
 * Vídeos por mês, em barras desenhadas em CSS (sem biblioteca de gráfico).
 * Série única no azul; o mês atual, ainda em aberto, em grafite listrado; o valor escrito em cima
 * de cada barra; a linha tracejada da meta de cada mês, em degrau quando ela mudou; e a tabela equivalente
 * para quem não lê o gráfico.
 */
export function GraficoMensal({ pontos, altura = 170 }: { pontos: Ponto[]; altura?: number }) {
  const trechos = trechosDaMeta(pontos);
  const temMeta = trechos.length > 0;
  const metaDe = (i: number) => (pontos[i]?.meta && pontos[i].meta! > 0 ? pontos[i].meta! : 0);
  const maximo = Math.max(1, ...pontos.map((p) => Math.max(p.total, p.meta ?? 0)));
  const espaco = altura - 26; // sobra para o número em cima da barra mais alta
  const px = (n: number) => Math.round((n / maximo) * espaco);
  const colunas = { gridTemplateColumns: `repeat(${pontos.length}, minmax(0, 1fr))` };
  const total = pontos.reduce((s, p) => s + p.total, 0);
  const atual = pontos[pontos.length - 1];
  const descricao = pontos.map((p) => `${mesAnoInicio(p.mes)}: ${p.total}`).join("; ");
  const descricaoMeta =
    trechos.length === 1 && trechos[0].de === 0 && trechos[0].ate === pontos.length - 1
      ? `, meta de ${trechos[0].meta}`
      : trechos.map((t) => `, meta de ${t.meta} de ${mesAnoInicio(pontos[t.de].mes)} a ${mesAnoInicio(pontos[t.ate].mes)}`).join("");

  return (
    <div>
      <div
        role="img"
        aria-label={`Vídeos por mês${descricaoMeta}. ${descricao}. O último mês ainda está em aberto.`}
        className="relative mt-4"
        style={{ height: altura }}
      >
        {temMeta && (
          // Mesma grade das barras; cada trecho avança meio vão (4 px) para os lados e encosta no vizinho.
          <div aria-hidden className="pointer-events-none absolute inset-0 z-10 grid gap-x-2" style={colunas}>
            {pontos.map((p, i) => {
              const meta = metaDe(i);
              const anterior = i > 0 ? metaDe(i - 1) : 0;
              // Rótulo só na ponta direita, na meta do mês corrente; os outros trechos ficam na legenda embaixo.
              const rotulo = meta > 0 && i === pontos.length - 1;
              return (
                <div key={p.mes.toISOString()} className="relative">
                  {meta > 0 && (
                    <i
                      className={clsx("absolute block border-t-2 border-dashed border-tm-text", i === 0 ? "left-0" : "-left-1", i === pontos.length - 1 ? "right-0" : "-right-1")}
                      style={{ bottom: px(meta) + 2 }}
                    />
                  )}
                  {meta > 0 && anterior > 0 && anterior !== meta && (
                    <i
                      className="absolute -left-1 block border-l-2 border-dashed border-tm-text"
                      style={{ bottom: px(Math.min(meta, anterior)) + 2, height: Math.abs(px(meta) - px(anterior)) }}
                    />
                  )}
                  {rotulo && (
                    <span
                      className="absolute right-0 bg-white pl-1.5 font-cond text-xs leading-none font-bold tracking-[0.08em] whitespace-nowrap text-tm-text uppercase"
                      style={{ bottom: px(meta) - 3 }}
                    >
                      Meta {meta}
                    </span>
                  )}
                </div>
              );
            })}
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

      {trechos.length > 1 && (
        <p className="mt-2 text-[13px] text-tm-text-secondary">
          <span className="font-cond font-semibold tracking-[0.05em] text-tm-text uppercase">Meta mês a mês:</span>{" "}
          {trechos
            .map((t, n) => {
              const de = mesComAno(pontos[t.de].mes);
              const ate = mesComAno(pontos[t.ate].mes);
              if (t.ate === pontos.length - 1) return `${t.meta} desde ${de}`;
              if (n === 0) return `${t.meta} até ${ate}`;
              return t.de === t.ate ? `${t.meta} em ${de}` : `${t.meta} de ${de} a ${ate}`;
            })
            .join(" · ")}
        </p>
      )}

      <details className="mt-3 text-[13px] text-tm-text-secondary">
        <summary className="cursor-pointer font-cond font-semibold tracking-[0.05em] text-tm-primary uppercase">Ver em tabela</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b-2 border-tm-black">
              <th className="rotulo py-2 text-tm-text-secondary">Mês</th>
              <th className="rotulo py-2 text-right text-tm-text-secondary">Vídeos</th>
              {temMeta && <th className="rotulo py-2 text-right text-tm-text-secondary">Meta</th>}
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.mes.toISOString()} className="border-b border-tm-surface-variant">
                <td className="py-1.5 text-tm-text">{mesAnoInicio(p.mes)}</td>
                <td className="py-1.5 text-right font-cond font-bold text-tm-black tabular-nums">{p.total}</td>
                {temMeta && <td className="py-1.5 text-right font-cond text-tm-text tabular-nums">{p.meta && p.meta > 0 ? p.meta : "—"}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
