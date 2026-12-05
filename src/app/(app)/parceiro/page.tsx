"use client";

import { useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { ArrowRight, Lightbulb, Rocket, Ticket as IconeTicket, Upload, Video as IconeVideo } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { CartaoCupom, situacaoCupom } from "@/components/cupons";
import { GraficoMensal } from "@/components/grafico-mensal";
import { MetaMensal } from "@/components/meta-mensal";
import { SeloEtapa } from "@/components/etapas";
import { lancado } from "@/lib/etapas";
import { linkFinal } from "@/components/detalhe-video";
import { Aviso } from "@/components/ui/aviso";
import { CabecalhoPagina, Carregando, Cartao, classeBotao, TituloCartao, Vazio } from "@/components/ui/base";
import { useToast } from "@/components/ui/toast";
import { marcarSugestao } from "@/lib/acoes";
import { useProdutosTicket, useSugestoesDoUsuario, useTicketsDoUsuario, useVideosDoUsuario } from "@/lib/consultas";
import { data, dataHora, nomeExibicao, saudacao } from "@/lib/formato";
import { enviadosPorMes, temMeta } from "@/lib/metas";
import type { Sugestao } from "@/lib/tipos";

function ItemSugestao({ s }: { s: Sugestao }) {
  const toast = useToast();
  const [gravando, setGravando] = useState(false);
  async function alternar() {
    setGravando(true);
    try {
      await marcarSugestao(s.ref, !s.feito);
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }
  return (
    <li className="flex items-start gap-3 rounded-lg border border-tm-surface-variant p-3">
      <input
        type="checkbox"
        checked={s.feito}
        disabled={gravando}
        onChange={alternar}
        aria-label={s.feito ? `Desmarcar "${s.titulo}" como gravada` : `Marcar "${s.titulo}" como gravada`}
        className="mt-1 size-4 accent-tm-primary"
      />
      <div className="min-w-0 flex-1">
        <p className={clsx("text-sm font-medium", s.feito && "text-tm-text-secondary line-through")}>{s.titulo || "Sem título"}</p>
        {s.descricao && <p className="text-xs whitespace-pre-line text-tm-text-secondary">{s.descricao}</p>}
      </div>
      {!s.feito && (
        <Link href={`/parceiro/enviar?sugestao=${s.id}`} className="shrink-0 text-xs font-medium text-tm-primary hover:underline">
          Gravar esta
        </Link>
      )}
    </li>
  );
}

export default function InicioParceiro() {
  const u = useUsuario();
  const videos = useVideosDoUsuario(u.id);
  const sugestoes = useSugestoesDoUsuario(u.id);
  const tickets = useTicketsDoUsuario(u.id);
  const produtosTicket = useProdutosTicket();

  const ultimoLancado = videos.dados.filter((v) => lancado(v)).sort((a, b) => b.data_programada!.getTime() - a.data_programada!.getTime())[0];
  const pendentesSug = sugestoes.dados.filter((s) => !s.feito);
  const feitasSug = sugestoes.dados.filter((s) => s.feito);
  const metaPorId = new Map(produtosTicket.dados.map((p) => [p.id_custom, p]));
  const cuponsOrdenados = [...tickets.dados].sort(
    (a, b) => Number(situacaoCupom(a, metaPorId.get(a.id_produto_custom)?.qtd) === "vencido") - Number(situacaoCupom(b, metaPorId.get(b.id_produto_custom)?.qtd) === "vencido"),
  );

  return (
    <>
      <CabecalhoPagina
        titulo={`${saudacao()}, ${nomeExibicao(u).split(" ")[0]}`}
        subtitulo="Acompanhe sua meta, as pautas sugeridas e seus envios."
        acoes={
          <Link href="/parceiro/enviar" className={classeBotao()}>
            <Upload aria-hidden className="size-4" />
            Enviar vídeo
          </Link>
        }
      />

      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar seus vídeos" className="mb-6" />}

      {ultimoLancado && (
        <div className="tm-gradiente relative mb-6 overflow-hidden rounded-xl p-5 text-white">
          <span aria-hidden className="tm-faixa absolute -top-6 right-16 h-40 w-10 bg-tm-accent/30" />
          <p className="flex items-center gap-2 text-sm text-tm-accent-light">
            <Rocket aria-hidden className="size-4" /> Seu vídeo foi lançado!
          </p>
          <p className="mt-1 text-lg font-medium">{ultimoLancado.tema}</p>
          <p className="text-sm text-tm-on-dark">
            {ultimoLancado.rede || "Rede"} · {dataHora(ultimoLancado.data_programada)}
          </p>
          {linkFinal(ultimoLancado) && (
            <a href={linkFinal(ultimoLancado)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-white underline">
              Ver publicação <ArrowRight aria-hidden className="size-4" />
            </a>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {videos.carregando ? (
          <Cartao className="lg:col-span-1">
            <Carregando />
          </Cartao>
        ) : (
          <MetaMensal usuario={u} videos={videos.dados} />
        )}

        <Cartao className="lg:col-span-2">
          <TituloCartao>Vídeos que contam para a meta</TituloCartao>
          {videos.carregando ? (
            <Carregando />
          ) : (
            <GraficoMensal pontos={enviadosPorMes(videos.dados, 6, { soQueContam: true })} meta={temMeta(u) ? u.meta : undefined} />
          )}
        </Cartao>

        <Cartao className="lg:col-span-2">
          <TituloCartao icone={<Lightbulb aria-hidden className="size-5 text-tm-primary" />}>Sugestões para gravação</TituloCartao>
          {sugestoes.carregando ? (
            <Carregando />
          ) : sugestoes.dados.length === 0 ? (
            <Vazio titulo="Nenhuma sugestão no momento">A equipe Tecnomotor manda pautas por aqui.</Vazio>
          ) : (
            <div className="flex flex-col gap-4">
              {pendentesSug.length > 0 && <ul className="flex flex-col gap-2">{pendentesSug.map((s) => <ItemSugestao key={s.id} s={s} />)}</ul>}
              {feitasSug.length > 0 && (
                <details>
                  <summary className="cursor-pointer text-sm text-tm-text-secondary">Já gravadas ({feitasSug.length})</summary>
                  <ul className="mt-2 flex flex-col gap-2">{feitasSug.map((s) => <ItemSugestao key={s.id} s={s} />)}</ul>
                </details>
              )}
            </div>
          )}
        </Cartao>

        <Cartao>
          <TituloCartao
            icone={<IconeVideo aria-hidden className="size-5 text-tm-primary" />}
            acao={
              <Link href="/parceiro/historico" className="text-sm text-tm-primary hover:underline">
                Ver todos
              </Link>
            }
          >
            Últimos envios
          </TituloCartao>
          {videos.carregando ? (
            <Carregando />
          ) : videos.dados.length === 0 ? (
            <Vazio titulo="Você ainda não enviou vídeos" />
          ) : (
            <ul className="flex flex-col divide-y divide-tm-background-gray">
              {videos.dados.slice(0, 5).map((v) => (
                <li key={v.id}>
                  <Link href={`/parceiro/historico?video=${v.id}`} className="flex items-center justify-between gap-3 py-2 hover:bg-tm-background-gray">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{v.tema || "Sem tema"}</p>
                      <p className="text-xs text-tm-text-secondary">{data(v.data_envio)}</p>
                    </div>
                    <SeloEtapa video={v} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Cartao>

        {tickets.dados.length > 0 && (
          <Cartao className="lg:col-span-3">
            <TituloCartao icone={<IconeTicket aria-hidden className="size-5 text-tm-primary" />}>Cupons de indicação</TituloCartao>
            <ul className="flex flex-col gap-2">
              {cuponsOrdenados.map((t) => (
                <CartaoCupom key={t.id} ticket={t} produto={metaPorId.get(t.id_produto_custom)} />
              ))}
            </ul>
          </Cartao>
        )}
      </div>
    </>
  );
}
