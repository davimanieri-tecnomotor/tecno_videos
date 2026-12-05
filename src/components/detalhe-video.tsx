"use client";

import { CalendarClock, Check, ExternalLink, FileVideo, Film, Share2, Tag, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import { data, dataHora, nomeExibicao, tamanhoArquivo } from "@/lib/formato";
import { ROTULO_STATUS, STATUS, normalizarStatus } from "@/lib/status";
import type { Usuario, Video } from "@/lib/tipos";
import { lancado } from "@/lib/etapas";
import { SeloEtapa } from "./etapas";
import { Aviso } from "./ui/aviso";
import { Avatar } from "./ui/base";

interface Etapa {
  rotulo: string;
  quando: Date | null;
  feito: boolean;
}

/** Linha do tempo do vídeo: envio, decisão, edição, entrega e lançamento. */
function etapas(v: Video): Etapa[] {
  const recusado = v.status === STATUS.recusado;
  const lista: Etapa[] = [{ rotulo: "1 · Em análise", quando: v.data_envio, feito: true }];
  if (recusado && !v.data_edicao) {
    lista.push({ rotulo: "Recusado", quando: v.data_aprovacao, feito: true });
    return lista;
  }
  lista.push({ rotulo: "2 · Aprovado", quando: v.data_aprovacao, feito: v.status !== STATUS.pendente });
  lista.push({ rotulo: "3 · Em edição", quando: v.data_edicao, feito: !!v.data_edicao || v.status === STATUS.editado });
  if (recusado) {
    lista.push({ rotulo: "Recusado na edição", quando: null, feito: true });
    return lista;
  }
  lista.push({ rotulo: "4 · Pronto", quando: v.data_entrega, feito: v.status === STATUS.editado });
  lista.push({ rotulo: lancado(v) ? "5 · Publicado" : "5 · Publicação marcada", quando: v.data_programada, feito: lancado(v) });
  return lista;
}

function LinhaDoTempo({ video }: { video: Video }) {
  const lista = etapas(video);
  return (
    <ol className="flex flex-col gap-0 sm:flex-row sm:gap-2">
      {lista.map((e, i) => {
        const recusa = e.rotulo.startsWith("Recusado");
        return (
          <li key={e.rotulo} className="flex flex-1 items-start gap-3 sm:flex-col sm:gap-2">
            <div className="flex items-center gap-2 sm:w-full">
              <span
                className={clsx(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-medium",
                  recusa
                    ? "border-tm-red bg-tm-red text-white"
                    : e.feito
                      ? "border-tm-primary bg-tm-primary text-white"
                      : "border-tm-surface-variant bg-white text-tm-text-secondary",
                )}
              >
                {e.feito ? recusa ? "✕" : <Check aria-hidden className="size-4" /> : i + 1}
              </span>
              {i < lista.length - 1 && <span aria-hidden className={clsx("hidden h-0.5 flex-1 sm:block", e.feito ? "bg-tm-primary" : "bg-tm-surface-variant")} />}
            </div>
            <div className="pb-3 sm:pb-0">
              <p className={clsx("text-sm", e.feito ? "font-medium" : "text-tm-text-secondary")}>{e.rotulo}</p>
              <p className="text-xs text-tm-text-secondary">{e.quando ? dataHora(e.quando) : e.feito ? "data não registrada" : "aguardando"}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-tm-surface-variant pt-4">
      <h3 className="mb-2 text-sm font-medium text-tm-navy">{titulo}</h3>
      {children}
    </section>
  );
}

/** Link publicado: o campo novo, ou, em vídeo entregue pelo Flutter, o único item de `link`. */
export function linkFinal(v: Video): string {
  return v.link_final || (v.status === STATUS.editado ? (v.link[0] ?? "") : "");
}

/** Arquivos brutos: o registro novo ou, em vídeo do Flutter ainda não entregue, as URLs de `link`. */
export function brutos(v: Video): { url: string; nome: string; tamanho?: number }[] {
  if (v.arquivos_brutos.length) return v.arquivos_brutos;
  if (v.status === STATUS.editado) return [];
  return v.link.map((url, i) => ({ url, nome: `Arquivo ${i + 1}` }));
}

export function DetalheVideo({
  video,
  dono,
  mostrarDono,
  aoRemoverArquivo,
  acoes,
  extra,
}: {
  video: Video;
  dono?: Usuario | null;
  mostrarDono?: boolean;
  aoRemoverArquivo?: (url: string) => void;
  acoes?: React.ReactNode;
  /** Conteúdo logo acima dos botões de ação (ex.: campo de observações). */
  extra?: React.ReactNode;
}) {
  const arquivos = brutos(video);
  const final = linkFinal(video);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-medium text-tm-navy">{video.tema || "Sem tema"}</p>
          <p className="text-xs text-tm-text-secondary">Enviado em {dataHora(video.data_envio)}</p>
        </div>
        <SeloEtapa video={video} numero />
      </div>

      {mostrarDono && (
        <div className="flex items-center gap-3 rounded-lg bg-tm-background-gray p-3">
          <Avatar url={dono?.photo_url} nome={nomeExibicao(dono)} tamanho={36} />
          <div className="min-w-0 text-sm">
            <p className="font-medium">{nomeExibicao(dono)}</p>
            <p className="truncate text-tm-text-secondary">{dono?.email ?? "Cadastro do parceiro não encontrado"}</p>
          </div>
        </div>
      )}

      {video.status === "Desconhecido" && (
        <Aviso tipo="alerta" titulo={`Status gravado não reconhecido: "${video.status_gravado || "vazio"}"`}>
          Este vídeo não entra em nenhuma etapa do fluxo até ter um status válido.
        </Aviso>
      )}

      <LinhaDoTempo video={video} />

      {video.status === STATUS.recusado && (
        <Aviso tipo="erro" titulo="Motivo da recusa">
          {video.motivo_recusa || "Nenhum motivo registrado (recusa feita no app anterior)."}
        </Aviso>
      )}

      {video.observacoes && (
        <Secao titulo="Observações do envio">
          <p className="text-sm whitespace-pre-line">{video.observacoes}</p>
        </Secao>
      )}

      {final && (
        <Secao titulo="Vídeo entregue">
          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Share2 aria-hidden className="size-4 text-tm-primary" />
              {video.rede || "Rede não informada"}
            </p>
            <p className="flex items-center gap-2">
              <CalendarClock aria-hidden className="size-4 text-tm-primary" />
              {video.data_programada ? dataHora(video.data_programada) : "Sem data programada"}
            </p>
            <p className="flex items-center gap-2">
              <Tag aria-hidden className="size-4 text-tm-primary" />
              {video.categoria.length ? video.categoria.join(", ") : "Sem categoria"}
            </p>
          </div>
          <a href={final} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium break-all text-tm-primary hover:underline">
            <ExternalLink aria-hidden className="size-4 shrink-0" />
            {final}
          </a>
        </Secao>
      )}

      <Secao titulo={`Arquivos brutos (${arquivos.length})`}>
        {arquivos.length === 0 ? (
          <p className="text-sm text-tm-text-secondary">
            {video.status === STATUS.editado ? "Os brutos deste vídeo não ficaram registrados (entrega feita no app anterior)." : "Nenhum arquivo."}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {arquivos.map((a) => (
              <li key={a.url} className="overflow-hidden rounded-lg border border-tm-surface-variant">
                <video src={a.url} controls preload="metadata" className="aspect-video w-full bg-tm-dark-ui" />
                <div className="flex items-center gap-2 p-2 text-sm">
                  <FileVideo aria-hidden className="size-4 shrink-0 text-tm-primary" />
                  <span className="min-w-0 flex-1 truncate" title={a.nome}>
                    {a.nome}
                    {a.tamanho ? <span className="text-tm-text-secondary"> · {tamanhoArquivo(a.tamanho)}</span> : null}
                  </span>
                  <a href={a.url} target="_blank" rel="noreferrer" className="rounded p-1 text-tm-primary hover:bg-tm-primary-soft" aria-label={`Abrir ${a.nome}`}>
                    <ExternalLink className="size-4" />
                  </a>
                  {aoRemoverArquivo && (
                    <button
                      type="button"
                      onClick={() => aoRemoverArquivo(a.url)}
                      className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                      aria-label={`Excluir ${a.nome}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Secao>

      {video.historico_status.length > 0 && (
        <Secao titulo="Histórico de status">
          <ul className="flex flex-col gap-1 text-xs text-tm-text-secondary">
            {video.historico_status.map((e, i) => (
              <li key={i} className="flex flex-wrap gap-x-2">
                <span>{data(e.em)}</span>
                <span className="text-tm-text">
                  {e.de ? `${ROTULO_STATUS[normalizarStatus(e.de)]} → ` : ""}
                  {ROTULO_STATUS[normalizarStatus(e.para)]}
                </span>
                {e.motivo && <span>· {e.motivo}</span>}
              </li>
            ))}
          </ul>
        </Secao>
      )}

      {video.reenvio_de && (
        <p className="flex items-center gap-2 text-xs text-tm-text-secondary">
          <Film aria-hidden className="size-3.5" /> Reenvio de um vídeo recusado.
        </p>
      )}

      {extra}
      {acoes && <div className="flex flex-wrap justify-end gap-2 border-t border-tm-surface-variant pt-4">{acoes}</div>}
    </div>
  );
}
