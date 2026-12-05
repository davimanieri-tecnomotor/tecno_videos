"use client";

import { clsx } from "clsx";
import { Carregando, Vazio } from "./base";

export interface Coluna<T> {
  id: string;
  cabecalho: string;
  celula: (linha: T) => React.ReactNode;
  alinhar?: "esquerda" | "direita";
  /** Classe de largura do Tailwind (ex.: "w-[40%]"). Com `truncar`, o texto longo vira reticências. */
  largura?: string;
  truncar?: boolean;
  /** Cabeçalho só para leitor de tela (coluna de ação). */
  srOnly?: boolean;
  /** Texto principal da linha (tema, nome): peso médio e cor preta. */
  destaque?: boolean;
}

/**
 * Tabela das áreas de desktop (admin e gestor): cabeçalho condensado sobre a régua preta,
 * linhas de 52 px com divisória e fundo cinza no hover. Sem cartão em volta.
 * `aoClicar` deixa a linha toda clicável com o mouse; o teclado usa o botão ou link da própria linha.
 */
export function Tabela<T>({
  colunas,
  linhas,
  chave,
  aoClicar,
  carregando,
  vazio = "Nada por aqui.",
  densa,
  rotulo,
  className,
}: {
  colunas: Coluna<T>[];
  linhas: T[];
  chave: (linha: T) => string;
  aoClicar?: (linha: T) => void;
  carregando?: boolean;
  vazio?: React.ReactNode;
  densa?: boolean;
  /** Legenda para leitor de tela. */
  rotulo?: string;
  className?: string;
}) {
  if (carregando) return <Carregando />;
  if (linhas.length === 0) return typeof vazio === "string" ? <Vazio titulo={vazio} /> : <>{vazio}</>;

  return (
    <table className={clsx("w-full border-collapse", className)}>
      {rotulo && <caption className="sr-only">{rotulo}</caption>}
      <thead>
        <tr>
          {colunas.map((c) => (
            <th
              key={c.id}
              scope="col"
              className={clsx(
                "border-b-2 border-tm-black pt-3.5 pb-2.5 font-cond text-xs leading-none font-semibold tracking-[0.09em] whitespace-nowrap text-tm-text-secondary uppercase last:pr-0",
                c.alinhar === "direita" ? "pl-3 text-right" : "pr-3 text-left",
                c.largura,
              )}
            >
              {c.srOnly ? <span className="sr-only">{c.cabecalho}</span> : c.cabecalho}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {linhas.map((l) => (
          <tr
            key={chave(l)}
            onClick={
              aoClicar
                ? (e) => {
                    // O botão ou link da linha já faz a ação dele; o clique não pode valer duas vezes.
                    if ((e.target as HTMLElement).closest("a, button, input, select, textarea")) return;
                    aoClicar(l);
                  }
                : undefined
            }
            className={clsx("hover:bg-tm-background-gray", aoClicar && "cursor-pointer")}
          >
            {colunas.map((c) => (
              <td
                key={c.id}
                className={clsx(
                  "border-b border-tm-surface-variant whitespace-nowrap last:pr-0",
                  densa ? "h-11 text-sm" : "h-[52px] text-[15px]",
                  c.alinhar === "direita" ? "pl-3 text-right" : "pr-3",
                  c.destaque ? "font-medium text-tm-black" : "text-tm-text",
                  c.truncar && "max-w-0 truncate",
                  c.largura,
                )}
              >
                {c.celula(l)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
