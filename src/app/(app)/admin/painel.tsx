"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Clapperboard, Clock, MessageCircle, Scissors, UserRound } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { GraficoMensal } from "@/components/grafico-mensal";
import { Aviso, IconeSeveridade } from "@/components/ui/aviso";
import { Avatar, CabecalhoPagina, Carregando, Cartao, classeBotao, Kpi, TituloCartao, Vazio } from "@/components/ui/base";
import { Dialogo } from "@/components/ui/dialogo";
import { usuariosPorId, videosPorUsuario } from "@/lib/agrupar";
import { useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { data, linkWhatsApp, mesAnoInicio, nomeExibicao, saudacao } from "@/lib/formato";
import { enviadosPorMes, estaAtrasado, mesesAbaixoDaMeta } from "@/lib/metas";
import { papel } from "@/lib/papeis";
import { STATUS } from "@/lib/status";
import type { Usuario, Video } from "@/lib/tipos";
import { rotaFicha } from "@/lib/caminho";

/** F8: painel do administrador, em tempo real (corrige B-C6). */
export function Painel() {
  const eu = useUsuario();
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const [videoAberto, setVideoAberto] = useState<string | null>(null);
  const [atrasadoAberto, setAtrasadoAberto] = useState<Usuario | null>(null);

  const porUsuario = videosPorUsuario(videos.dados);
  const porId = usuariosPorId(usuarios.dados);
  const conta = (s: string) => videos.dados.filter((v) => v.status === s).length;
  const pendentes = videos.dados.filter((v) => v.status === STATUS.pendente).sort((a, b) => (a.data_envio?.getTime() ?? 0) - (b.data_envio?.getTime() ?? 0));

  const atrasados = usuarios.dados
    .filter((u) => u.status && papel(u) === "Usuário")
    .map((u) => ({ u, p: estaAtrasado(u, porUsuario.get(u.id) ?? []) }))
    .filter((x) => x.p !== null);

  const video = videos.dados.find((v) => v.id === videoAberto) ?? null;
  const carregando = videos.carregando || usuarios.carregando;

  return (
    <>
      <CabecalhoPagina titulo={`${saudacao()}, ${nomeExibicao(eu).split(" ")[0]}`} subtitulo="Visão geral dos envios, da edição e das metas dos parceiros." />
      {(videos.erro || usuarios.erro) && (
        <Aviso tipo="erro" titulo="Não foi possível carregar os dados do painel" className="mb-6">
          Confira se as regras do Firestore permitem ao administrador ler User e Video.
        </Aviso>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi titulo="Vídeos enviados" valor={videos.dados.length} icone={<Clapperboard className="size-5" />} nota={`${conta(STATUS.recusado)} ${conta(STATUS.recusado) === 1 ? "recusado" : "recusados"}`} />
        <Kpi titulo="Aguardando aprovação" valor={conta(STATUS.pendente)} icone={<Clock className="size-5" />} />
        <Kpi titulo="Em edição" valor={conta(STATUS.aceito) + conta(STATUS.editando)} icone={<Scissors className="size-5" />} nota={`${conta(STATUS.aceito)} na fila, ${conta(STATUS.editando)} editando`} />
        <Kpi titulo="Entregues" valor={conta(STATUS.editado)} icone={<CircleCheck className="size-5" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Cartao className="xl:col-span-2">
          <TituloCartao>Vídeos enviados por mês</TituloCartao>
          {carregando ? <Carregando /> : <GraficoMensal pontos={enviadosPorMes(videos.dados, 12)} />}
        </Cartao>

        <Cartao>
          <TituloCartao icone={<IconeSeveridade tipo="alerta" className="size-5" />}>Metas atrasadas ({atrasados.length})</TituloCartao>
          <p className="mb-3 text-xs text-tm-text-secondary">Parceiros ativos que fecharam o mês passado abaixo da meta.</p>
          {carregando ? (
            <Carregando />
          ) : atrasados.length === 0 ? (
            <Vazio titulo="Nenhum parceiro atrasado" />
          ) : (
            <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
              {atrasados.map(({ u, p }) => (
                <li key={u.id}>
                  <button type="button" onClick={() => setAtrasadoAberto(u)} className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-tm-background-gray">
                    <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={32} />
                    <span className="min-w-0 flex-1 truncate text-sm">{nomeExibicao(u)}</span>
                    <span className="text-xs text-tm-text-secondary">
                      {p!.enviados}/{p!.meta}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Cartao>

        <Cartao className="xl:col-span-3">
          <TituloCartao
            acao={
              <Link href="/admin/videos" className="text-sm text-tm-primary hover:underline">
                Todos os vídeos
              </Link>
            }
          >
            Aguardando aprovação ({pendentes.length})
          </TituloCartao>
          {carregando ? (
            <Carregando />
          ) : pendentes.length === 0 ? (
            <Vazio titulo="Nada pendente" icone={<CircleCheck className="size-8" />}>
              Todos os envios já foram analisados.
            </Vazio>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-tm-surface-variant text-xs text-tm-text-secondary">
                    <th className="py-2 pr-3 font-medium">Tema</th>
                    {/* No celular parceiro e data vão embaixo do tema. */}
                    <th className="hidden py-2 pr-3 font-medium sm:table-cell">Parceiro</th>
                    <th className="hidden py-2 pr-3 font-medium sm:table-cell">Enviado em</th>
                    <th className="py-2 font-medium">
                      <span className="sr-only">Ação</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pendentes.map((v) => (
                    <tr key={v.id} className="border-b border-tm-background-gray">
                      <td className="py-2 pr-3">
                        <span className="font-medium">{v.tema || "Sem tema"}</span>
                        <span className="block text-xs text-tm-text-secondary sm:hidden">
                          {nomeExibicao(v.user ? porId.get(v.user.id) : null)} · {data(v.data_envio)}
                        </span>
                      </td>
                      <td className="hidden py-2 pr-3 sm:table-cell">{nomeExibicao(v.user ? porId.get(v.user.id) : null)}</td>
                      <td className="hidden py-2 pr-3 whitespace-nowrap sm:table-cell">{data(v.data_envio)}</td>
                      <td className="py-2 text-right">
                        <button type="button" onClick={() => setVideoAberto(v.id)} className={classeBotao("secundario", "p")}>
                          Analisar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Cartao>
      </div>

      <DialogoVideoAdmin video={video} dono={video?.user ? (porId.get(video.user.id) ?? null) : null} aoFechar={() => setVideoAberto(null)} />

      <Dialogo aberto={!!atrasadoAberto} aoFechar={() => setAtrasadoAberto(null)} titulo="Meses abaixo da meta">
        {atrasadoAberto && <DetalheAtraso u={atrasadoAberto} videos={porUsuario.get(atrasadoAberto.id) ?? []} />}
      </Dialogo>
    </>
  );
}

function DetalheAtraso({ u, videos }: { u: Usuario; videos: Video[] }) {
  const meses = mesesAbaixoDaMeta(u, videos);
  const whats = linkWhatsApp(u.phone_number, `Olá, ${nomeExibicao(u).split(" ")[0]}, tudo bem? Passando para falar sobre a sua meta de vídeos na Tecnomotor.`);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar url={u.photo_url} nome={nomeExibicao(u)} />
        <div>
          <p className="font-medium">{nomeExibicao(u)}</p>
          <p className="text-sm text-tm-text-secondary">Meta: {u.meta} vídeos por mês</p>
        </div>
      </div>
      <p className="text-xs text-tm-text-secondary">Últimos 6 meses fechados. Recusados não contam.</p>
      <ul className="flex flex-col gap-1 text-sm">
        {meses.map((m) => (
          <li key={m.mes.toISOString()} className="flex justify-between rounded bg-tm-warning-soft px-3 py-2">
            <span>{mesAnoInicio(m.mes)}</span>
            <span>
              {m.enviados} de {m.meta}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-end gap-2">
        <Link href={rotaFicha(u.id)} className={classeBotao("secundario")}>
          <UserRound aria-hidden className="size-4" /> Ver ficha
        </Link>
        {whats ? (
          <a href={whats} target="_blank" rel="noreferrer" className={classeBotao("secundario")}>
            <MessageCircle aria-hidden className="size-4" /> Falar no WhatsApp
          </a>
        ) : (
          <span className="self-center text-xs text-tm-text-secondary">Sem telefone válido para WhatsApp</span>
        )}
      </div>
    </div>
  );
}
