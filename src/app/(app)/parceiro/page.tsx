"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { endOfMonth } from "date-fns";
import { ArrowRight, ChevronRight, CircleX, Lightbulb, RotateCcw, TriangleAlert, Upload, Video as IconeVideo } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { ItemVideo, LegendaEtapas } from "@/components/etapas";
import { Tracos } from "@/components/marca";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Carregando, classeBotao, classeLink, Secao, Segmentos, Vazio } from "@/components/ui/base";
import { Tag } from "@/components/ui/tag";
import { useToast } from "@/components/ui/toast";
import { marcarSugestao } from "@/lib/acoes";
import { useSugestoesDoUsuario, useVideosDoUsuario } from "@/lib/consultas";
import { dataCurta, diasDesde, mesAno } from "@/lib/formato";
import { mesesAbaixoDaMeta, progressoDoMes, temMeta } from "@/lib/metas";
import { STATUS } from "@/lib/status";
import type { Sugestao, Usuario, Video } from "@/lib/tipos";

/** Recusado some de "Precisa de você" depois disso (continua em Vídeos, com o Reenviar). */
const DIAS_RECUSADO_PENDENTE = 60;

const nomeMes = (d: Date) => mesAno(d).split(" de ")[0];

/** Bloco grafite do alto: a meta do mês em número grande, em segmentos e numa frase. Emenda na barra da casca. */
function BlocoMeta({ usuario, videos, carregando }: { usuario: Usuario; videos: Video[]; carregando: boolean }) {
  const p = progressoDoMes(usuario, videos);
  const comMeta = temMeta(usuario);
  const faltam = Math.max(0, p.meta - p.enviados);

  return (
    <section aria-label="Meta do mês" className="corte-canto-g relative -mx-5 -mt-6 overflow-hidden bg-tm-graphite px-5 pt-4 pb-[52px] text-white">
      <Tracos className="-top-1 -right-10" />
      <p className="rotulo relative text-tm-accent-light">{comMeta ? `Sua meta de ${nomeMes(p.mes)}` : `Seus vídeos em ${nomeMes(p.mes)}`}</p>
      {carregando ? (
        <p className="relative mt-4 text-tm-on-dark">Carregando…</p>
      ) : (
        <>
          <p className="relative mt-3.5 mb-[18px] flex items-baseline gap-2">
            <span className="font-cond text-[76px] leading-[0.9] font-bold text-white tabular-nums">{p.enviados}</span>
            {comMeta && <span className="font-cond text-[34px] leading-none font-bold text-tm-neutral">/ {p.meta}</span>}
            <span className="ml-1 text-[15px] leading-tight font-medium text-tm-on-dark">
              {p.enviados === 1 ? "vídeo" : "vídeos"}
              <br />
              {p.enviados === 1 ? "enviado" : "enviados"}
            </span>
          </p>
          {comMeta && <Segmentos escuro total={p.meta} cheios={p.enviados} rotulo={`${p.enviados} de ${p.meta} vídeos`} className="relative" />}
          <p className="relative mt-3.5 text-base leading-[1.45] text-tm-on-dark">
            {!comMeta ? (
              "A equipe Tecnomotor ainda não definiu uma meta mensal para você."
            ) : p.atingida ? (
              <>
                <b className="font-medium text-white">Meta de {nomeMes(p.mes)} cumprida.</b> Pode continuar enviando.
              </>
            ) : (
              <>
                {faltam === 1 ? "Falta " : "Faltam "}
                <b className="font-medium text-white">
                  {faltam === 1 ? "1 vídeo" : `${faltam} vídeos`} até {dataCurta(endOfMonth(p.mes))}
                </b>
                . Vídeo recusado não conta.
              </>
            )}
          </p>
        </>
      )}
    </section>
  );
}

/** Faixa âmbar quando algum mês fechado ficou abaixo da meta. Leva ao histórico mês a mês, em Vídeos. */
function FaixaAtraso({ usuario, videos }: { usuario: Usuario; videos: Video[] }) {
  const abaixo = mesesAbaixoDaMeta(usuario, videos);
  if (abaixo.length === 0) return null;
  const ultimo = abaixo[0];
  return (
    <Link
      href="/parceiro/historico#meta"
      className="corte-canto mt-4 flex items-center gap-2.5 rounded-l-m bg-tm-warning py-3 pr-8 pl-3.5 text-tm-black focus-visible:outline-offset-2"
    >
      <TriangleAlert aria-hidden className="size-5 shrink-0" />
      <span className="flex-1 text-[15px] leading-snug">
        <b className="font-bold">Abaixo da meta em {abaixo.length === 1 ? "1 mês" : `${abaixo.length} meses`}.</b> Em {nomeMes(ultimo.mes)} foram {ultimo.enviados} de{" "}
        {ultimo.meta}.
      </span>
      <span className="flex items-center gap-0.5 font-cond text-[13px] font-semibold tracking-[0.05em] uppercase">
        Ver <ChevronRight aria-hidden className="size-4" />
      </span>
    </Link>
  );
}

function ItemRecusado({ v }: { v: Video }) {
  return (
    <li className="border-b border-tm-surface-variant py-4 last:border-b-0">
      <Tag tom="vermelho" icone={CircleX}>
        Recusado
      </Tag>
      <h3 className="mt-2.5 text-[17px] leading-snug font-medium text-tm-black">{v.tema || "Sem tema"}</h3>
      <p className="mt-1 text-[15px] leading-snug text-tm-text">
        <b className="font-medium">Por quê:</b> {v.motivo_recusa || "a Tecnomotor não informou o motivo."}
      </p>
      <Link href={`/parceiro/enviar?reenvio=${v.id}`} className={clsx(classeBotao(), "mt-3")}>
        <RotateCcw aria-hidden />
        Reenviar vídeo
      </Link>
    </li>
  );
}

function ItemPauta({ s }: { s: Sugestao }) {
  const toast = useToast();
  const [gravando, setGravando] = useState(false);
  async function jaGravei() {
    setGravando(true);
    try {
      await marcarSugestao(s.ref, true);
      toast.sucesso(`"${s.titulo}" foi para as pautas já gravadas.`);
    } catch (e) {
      toast.erro(e);
      setGravando(false);
    }
  }
  return (
    <li className="border-b border-tm-surface-variant py-4 last:border-b-0">
      <p className="rotulo mb-2 flex items-center gap-1.5 text-tm-text-secondary">
        <Lightbulb aria-hidden className="size-3.5" />
        Pauta sugerida pela Tecnomotor
      </p>
      <h3 className="text-[17px] leading-snug font-medium text-tm-black">{s.titulo || "Sem título"}</h3>
      {s.descricao && <p className="mt-1 text-[15px] leading-snug whitespace-pre-line text-tm-text">{s.descricao}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={`/parceiro/enviar?sugestao=${s.id}`} className={classeBotao()}>
          <IconeVideo aria-hidden />
          Gravar esta pauta
        </Link>
        <Botao variante="fantasma" carregando={gravando} onClick={jaGravei}>
          Já gravei
        </Botao>
      </div>
    </li>
  );
}

function PautasGravadas({ lista }: { lista: Sugestao[] }) {
  const toast = useToast();
  if (lista.length === 0) return null;
  return (
    <details className="mt-2">
      <summary className="cursor-pointer py-2 font-cond text-[13px] font-semibold tracking-[0.05em] text-tm-primary uppercase">
        Pautas já gravadas ({lista.length})
      </summary>
      <ul className="flex flex-col">
        {lista.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 border-b border-tm-surface-variant py-2.5 last:border-b-0">
            <span className="text-[15px] text-tm-text-secondary line-through">{s.titulo || "Sem título"}</span>
            <Botao variante="fantasma" tamanho="p" onClick={() => marcarSugestao(s.ref, false).catch((e) => toast.erro(e))}>
              Desmarcar
            </Botao>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function InicioParceiro() {
  const u = useUsuario();
  const videos = useVideosDoUsuario(u.id);
  const sugestoes = useSugestoesDoUsuario(u.id);

  // Recusado recente que ainda não ganhou reenvio: é a vez do parceiro.
  const recusados = videos.dados.filter(
    (v) =>
      v.status === STATUS.recusado &&
      !videos.dados.some((x) => x.reenvio_de === v.id) &&
      (diasDesde(v.data_aprovacao ?? v.data_envio) ?? 0) <= DIAS_RECUSADO_PENDENTE,
  );
  const pautas = sugestoes.dados.filter((s) => !s.feito);
  const gravadas = sugestoes.dados.filter((s) => s.feito);
  const pendencias = recusados.length + pautas.length;
  const carregandoPendencias = videos.carregando || sugestoes.carregando;

  return (
    <>
      <h1 className="sr-only">Início</h1>
      <BlocoMeta usuario={u} videos={videos.dados} carregando={videos.carregando} />
      {!videos.carregando && <FaixaAtraso usuario={u} videos={videos.dados} />}
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar seus vídeos" className="mt-4" />}

      <div className="mt-[30px] flex flex-col gap-[34px]">
        <Secao titulo="Precisa de você" conta={carregandoPendencias ? undefined : pendencias}>
          {carregandoPendencias ? (
            <Carregando />
          ) : (
            <>
              {pendencias === 0 ? (
                <Vazio titulo="Nada pendente com você agora.">Quando a Tecnomotor sugerir uma pauta ou recusar um vídeo, aparece aqui.</Vazio>
              ) : (
                <ul className="flex flex-col">
                  {recusados.map((v) => (
                    <ItemRecusado key={v.id} v={v} />
                  ))}
                  {pautas.map((s) => (
                    <ItemPauta key={s.id} s={s} />
                  ))}
                </ul>
              )}
              <PautasGravadas lista={gravadas} />
            </>
          )}
        </Secao>

        <Secao
          titulo="Seus vídeos"
          acao={
            videos.dados.length > 0 && (
              <Link href="/parceiro/historico" className={classeLink}>
                Ver todos <ArrowRight aria-hidden />
              </Link>
            )
          }
        >
          <div className="mt-4 border-b-2 border-tm-black pb-4">
            <p className="mb-3 text-sm text-tm-text">Todo vídeo passa por estas 5 etapas:</p>
            <LegendaEtapas />
          </div>
          {videos.carregando ? (
            <Carregando />
          ) : videos.dados.length === 0 ? (
            <Vazio titulo="Você ainda não enviou vídeos.">
              <Link href="/parceiro/enviar" className={clsx(classeBotao(), "mt-3")}>
                <Upload aria-hidden />
                Enviar o primeiro vídeo
              </Link>
            </Vazio>
          ) : (
            <ul className="flex flex-col">
              {videos.dados.slice(0, 5).map((v) => (
                <ItemVideo key={v.id} video={v} href={`/parceiro/historico?video=${v.id}`} />
              ))}
            </ul>
          )}
        </Secao>
      </div>
    </>
  );
}
