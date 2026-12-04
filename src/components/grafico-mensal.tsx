"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { mesAnoInicio, mesCurto } from "@/lib/formato";

interface Ponto {
  mes: Date;
  total: number;
}

function Dica({ active, payload }: { active?: boolean; payload?: { payload: Ponto }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-md border border-tm-surface-variant bg-white px-3 py-2 text-xs shadow">
      <p className="font-medium">{mesAnoInicio(p.mes)}</p>
      <p className="text-tm-text-secondary">
        {p.total} {p.total === 1 ? "vídeo enviado" : "vídeos enviados"}
      </p>
    </div>
  );
}

/**
 * Vídeos enviados por mês. Série única na cor primária, sem legenda (o título do cartão nomeia),
 * barras finas com topo arredondado, rótulo só no mês atual e tabela equivalente para leitura sem gráfico.
 */
export function GraficoMensal({ pontos, altura = 220 }: { pontos: Ponto[]; altura?: number }) {
  const dados = pontos.map((p, i) => ({ ...p, rotulo: mesCurto(p.mes), atual: i === pontos.length - 1 ? p.total : undefined }));
  return (
    <div>
      <div style={{ height: altura }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} margin={{ top: 20, right: 8, bottom: 0, left: -20 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} stroke="var(--tm-surface-variant)" strokeWidth={1} />
            <XAxis dataKey="rotulo" tickLine={false} axisLine={{ stroke: "var(--tm-surface-variant)" }} tick={{ fill: "var(--tm-text-secondary)", fontSize: 12 }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--tm-text-secondary)", fontSize: 12 }} />
            <Tooltip content={<Dica />} cursor={{ fill: "var(--tm-primary-soft)" }} />
            <Bar dataKey="total" fill="var(--tm-primary)" radius={[4, 4, 0, 0]} maxBarSize={24}>
              <LabelList dataKey="atual" position="top" fill="var(--tm-text)" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-2 text-xs text-tm-text-secondary">
        <summary className="cursor-pointer">Ver em tabela</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-tm-surface-variant">
              <th className="py-1 font-medium">Mês</th>
              <th className="py-1 text-right font-medium">Vídeos enviados</th>
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.mes.toISOString()} className="border-b border-tm-background-gray">
                <td className="py-1">{mesAnoInicio(p.mes)}</td>
                <td className="py-1 text-right text-tm-text">{p.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
