"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink, FileVideo, Film, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import { data, dataHora, nomeExibicao, tamanhoArquivo } from "@/lib/formato";
import { ROTULO_STATUS, STATUS, normalizarStatus } from "@/lib/status";
import type { Usuario, Video } from "@/lib/tipos";
import { frase, lancado, linkFinal } from "@/lib/etapas";
import { SeloEtapa } from "./etapas";
import { Aviso } from "./ui/aviso";
import { Avatar, BotaoIcone, classeLink, Secao } from "./ui/base";

export { linkFinal };

interface Passo {
  rotulo: string;
  quando: Date | null;
  feito: boolean;
  recusa?: boolean;
}

/** As etapas por onde o vídeo passou (ou vai passar), com a data de cada uma. */
function passos(v: Video): Passo[] {
  const recusado = v.status === STATUS.recusado;
  const lista: Passo[] = [{ rotulo: "1 · Em análise", quando: v.data_envio, feito: true }];
  if (recusado && !v.data_edicao) {
    lista.push({ rotulo: "Recusado", quando: v.data_aprovacao, feito: true, recusa: true });
    return lista;
  }
  lista.push({ rotulo: "2 · Aprovado", quando: v.data_aprovacao, feito: v.status !== STATUS.pendente });
  lista.push({ rotulo: "3 · Em edição", quando: v.data_edicao, feito: !!v.data_edicao || v.status === STATUS.editado });
  if (recusado) {
    lista.push({ rotulo: "Recusado na edição", quando: null, feito: true, recusa: true });
    return lista;
  }
  lista.push({ rotulo: "4 · Pronto", quando: v.data_entrega, feito: v.status === STATUS.editado });
  lista.push({ rotulo: lancado(v) ? "5 · Publicado" : "5 · Publicação marcada", quando: v.data_programada, feito: lancado(v) });
  return lista;
}

/** Etapas em lista vertical: marcador inclinado (azul feito, verde publicado, vermelho recusa), nome e data. */
function ListaEtapas({ video }: { video: Video }) {
  const lista = passos(video);
  const publicado = lancado(video);
  const atual = lista.findLastIndex((p) => p.feito);
  return (
    <ol className="flex flex-col">
      {lista.map((p, i) => (
        <li key={p.rotulo} className="flex items-center gap-3 border-b border-tm-surface-variant py-2.5 last:border-b-0">
          <i
            aria-hidden
            className={clsx(
              "inclinado ml-1.5 block h-[18px] w-3 shrink-0",
              p.recusa ? "bg-tm-red" : p.feito ? (publicado ? "bg-tm-success" : "bg-tm-primary") : "border-2 border-tm-surface-variant",
            )}
          />
          <span
            className={clsx(
              "flex-1 font-cond text-sm leading-none font-semibold tracking-[0.04em] uppercase",
              p.recusa ? "text-tm-red" : i === atual ? "text-tm-black" : p.feito ? "text-tm-text" : "text-tm-text-secondary",
            )}
          >
            {p.rotulo}
            {i === atual && !p.recusa && <span className="sr-only"> (etapa atual)</span>}
          </span>
          <span className="text-right text-[13px] text-tm-text-secondary tabular-nums">
            {p.quando ? dataHora(p.quando) : p.feito ? "sem data" : "aguardando"}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Arquivos brutos: o registro novo ou, em vídeo do Flutter ainda não entregue, as URLs de `link`. */
export function brutos(v: Video): { url: string; nome: string; tamanho?: number }[] {
  if (v.arquivos_brutos.length) return v.arquivos_brutos;
  if (v.status === STATUS.editado) return [];
  return v.link.map((url, i) => ({ url, nome: `Arquivo ${i + 1}` }));
}

function Arquivos({ video, aoRemoverArquivo, lado }: { video: Video; aoRemoverArquivo?: (url: string) => void; lado?: boolean }) {
  const arquivos = brutos(video);
  if (arquivos.length === 0) {
    return (
      <p className="py-2 text-sm text-tm-text-secondary">
        {video.status === STATUS.editado ? "Os brutos deste vídeo não ficaram registrados (entrega feita no app anterior)." : "Nenhum arquivo."}
      </p>
    );
  }
  return (
    <ul className={clsx("mt-2 grid gap-4", (lado || arquivos.length > 1) && "sm:grid-cols-2")}>
      {arquivos.map((a) => (
        <li key={a.url}>
          <video src={a.url} controls preload="metadata" className="aspect-video w-full rounded-l-m bg-tm-graphite" />
          <div className="flex items-center gap-2 pt-1.5 text-sm">
            <FileVideo aria-hidden className="size-4 shrink-0 text-tm-primary" />
            <span className="min-w-0 flex-1 truncate text-tm-text" title={a.nome}>
              {a.nome}
              {a.tamanho ? <span className="text-tm-text-secondary"> · {tamanhoArquivo(a.tamanho)}</span> : null}
            </span>
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Abrir ${a.nome}`}
              title={`Abrir ${a.nome}`}
              className="inline-flex size-10 items-center justify-center rounded-p text-tm-primary hover:bg-tm-background-gray"
            >
              <ExternalLink className="size-[18px]" />
            </a>
            {aoRemoverArquivo && (
              <BotaoIcone rotulo={`Excluir ${a.nome}`} perigo onClick={() => aoRemoverArquivo(a.url)}>
                <Trash2 />
              </BotaoIcone>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function DadoPublicacao({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="rotulo border-b border-tm-surface-variant py-2.5 pr-5 text-tm-text-secondary">{rotulo}</dt>
      <dd className="border-b border-tm-surface-variant py-2.5 text-tm-black">{children}</dd>
    </>
  );
}

const classeResumo = "cursor-pointer py-2 font-cond text-[13px] font-semibold tracking-[0.05em] text-tm-primary uppercase";

/**
 * Detalhe de um vídeo, igual nas três áreas: etapa e o que acontece agora, as etapas com data,
 * o motivo da recusa, observações, publicação e arquivos. A equipe (`mostrarDono`) vê em duas colunas:
 * vídeos e observações à esquerda; parceiro, etapas e publicação à direita. Para o parceiro, uma coluna
 * só, com arquivos e histórico recolhidos.
 */
export function DetalheVideo({
  video,
  dono,
  mostrarDono,
  linkDono,
  aoRemoverArquivo,
  acoes,
  extra,
  ocultarObservacoes,
}: {
  video: Video;
  dono?: Usuario | null;
  mostrarDono?: boolean;
  /** Endereço da ficha do parceiro (só o admin tem). */
  linkDono?: string;
  aoRemoverArquivo?: (url: string) => void;
  acoes?: React.ReactNode;
  /** Conteúdo depois das observações (ex.: campo de observações para a edição). */
  extra?: React.ReactNode;
  /** As observações já aparecem num campo editável (análise do admin): não repetir. */
  ocultarObservacoes?: boolean;
}) {
  const equipe = !!mostrarDono;
  const final = linkFinal(video);
  const qtdArquivos = brutos(video).length;
  const recusado = video.status === STATUS.recusado;

  const cabecalho = (
    <div className="flex flex-col items-start gap-2">
      <p className="text-lg leading-snug font-medium text-tm-black">{video.tema || "Sem tema"}</p>
      <SeloEtapa video={video} numero />
      {!recusado && <p className="text-[15px] leading-snug text-tm-text">{frase(video, equipe ? "equipe" : "parceiro")}</p>}
      {!equipe && <p className="text-[13px] text-tm-text-secondary">Enviado em {dataHora(video.data_envio)}</p>}
    </div>
  );

  const avisos = (
    <>
      {video.status === "Desconhecido" && (
        <Aviso tipo="alerta" titulo={`Status gravado não reconhecido: "${video.status_gravado || "vazio"}"`}>
          Este vídeo não entra em nenhuma etapa do fluxo até ter um status válido.
        </Aviso>
      )}
      {recusado && (
        <Aviso tipo="erro" titulo="Motivo da recusa">
          {video.motivo_recusa || "Nenhum motivo registrado (recusa feita no app anterior)."}
        </Aviso>
      )}
    </>
  );

  const etapas = (
    <Secao titulo="Etapas" nivel={3}>
      <ListaEtapas video={video} />
    </Secao>
  );

  const observacoes = video.observacoes && !ocultarObservacoes && (
    <Secao titulo="Observações do envio" nivel={3}>
      <p className="py-2 text-[15px] whitespace-pre-line text-tm-text">{video.observacoes}</p>
    </Secao>
  );

  const publicacao = final && (
    <Secao titulo="Publicação" nivel={3}>
      <dl className="grid grid-cols-[auto_1fr] items-baseline text-[15px]">
        <DadoPublicacao rotulo="Rede">{video.rede || "Não informada"}</DadoPublicacao>
        <DadoPublicacao rotulo="Data">{video.data_programada ? dataHora(video.data_programada) : "Sem data marcada"}</DadoPublicacao>
        <DadoPublicacao rotulo="Categoria">{video.categoria.length ? video.categoria.join(", ") : "Sem categoria"}</DadoPublicacao>
      </dl>
      <a href={final} target="_blank" rel="noreferrer" className={clsx(classeLink, "mt-2 py-1")}>
        {lancado(video) ? "Ver a publicação" : "Abrir o vídeo editado"} <ExternalLink aria-hidden />
      </a>
    </Secao>
  );

  const historico = video.historico_status.length > 0 && (
    <details className={equipe ? undefined : "-mt-4"}>
      <summary className={classeResumo}>Histórico de mudanças ({video.historico_status.length})</summary>
      <ul className="flex flex-col text-[13px]">
        {video.historico_status.map((e, i) => (
          <li key={i} className="flex flex-wrap gap-x-2 border-b border-tm-surface-variant py-2 last:border-b-0">
            <span className="text-tm-text-secondary tabular-nums">{data(e.em)}</span>
            <span className="text-tm-text">
              {e.de ? `${ROTULO_STATUS[normalizarStatus(e.de)]} → ` : ""}
              {ROTULO_STATUS[normalizarStatus(e.para)]}
            </span>
            {e.motivo && <span className="text-tm-text-secondary">· {e.motivo}</span>}
          </li>
        ))}
      </ul>
    </details>
  );

  const reenvio = video.reenvio_de && (
    <p className="flex items-center gap-2 text-[13px] text-tm-text-secondary">
      <Film aria-hidden className="size-3.5" /> Reenvio de um vídeo recusado.
    </p>
  );

  const rodape = acoes && <div className="flex flex-wrap justify-end gap-2 border-t border-tm-surface-variant pt-4">{acoes}</div>;

  if (equipe) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-6">
            {cabecalho}
            {avisos}
            <Secao titulo="Arquivos brutos" conta={qtdArquivos} nivel={3}>
              <Arquivos video={video} aoRemoverArquivo={aoRemoverArquivo} lado />
            </Secao>
            {observacoes}
            {extra}
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex items-start gap-3 rounded-l-m bg-tm-background-gray p-3">
              <Avatar url={dono?.photo_url} nome={nomeExibicao(dono)} tamanho={40} />
              <div className="min-w-0 text-sm">
                <p className="font-medium text-tm-black">{nomeExibicao(dono)}</p>
                <p className="truncate text-tm-text-secondary">{dono?.email ?? "Cadastro do parceiro não encontrado"}</p>
                {linkDono && dono && (
                  <Link href={linkDono} className={clsx(classeLink, "mt-2 py-0.5")}>
                    Ficha do parceiro <ArrowRight aria-hidden />
                  </Link>
                )}
              </div>
            </div>
            {etapas}
            {publicacao}
            {historico}
            {reenvio}
          </div>
        </div>
        {rodape}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {cabecalho}
      {avisos}
      {etapas}
      {observacoes}
      {publicacao}
      {qtdArquivos > 0 && (
        <details>
          <summary className={classeResumo}>Arquivos que você enviou ({qtdArquivos})</summary>
          <Arquivos video={video} />
        </details>
      )}
      {historico}
      {reenvio}
      {extra}
      {rodape}
    </div>
  );
}
