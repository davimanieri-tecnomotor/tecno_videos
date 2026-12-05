"use client";

import { useState } from "react";
import Link from "next/link";
import { format, subDays, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowRight, ChevronRight, MessageCircle, UserRound } from "lucide-react";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { DiasNaEtapa, FluxoEtapas, SeloEtapa, type ItemFluxo } from "@/components/etapas";
import { GraficoMensal } from "@/components/grafico-mensal";
import { Aviso } from "@/components/ui/aviso";
import { Avatar, Botao, Carregando, classeBotao, classeLink, Linha, Linhas, Secao, Segmentos, TituloPagina, Vazio } from "@/components/ui/base";
import { Dialogo } from "@/components/ui/dialogo";
import { Tabela } from "@/components/ui/tabela";
import { usuariosPorId, videosPorUsuario } from "@/lib/agrupar";
import { useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { chaveEtapa, desdeQuando, espera, type ChaveEtapa } from "@/lib/etapas";
import { dataCurta, dias, linkWhatsApp, mesAnoInicio, nomeExibicao } from "@/lib/formato";
import { enviadosPorMes, estaAtrasado, mesesAbaixoDaMeta } from "@/lib/metas";
import { papel } from "@/lib/papeis";
import type { Usuario, Video } from "@/lib/tipos";
import { rotaFicha } from "@/lib/caminho";

const hora = (d: Date | null) => d?.getTime() ?? 0;
/** Mais antigo primeiro: quem espera há mais tempo fica no topo. */
const porEspera = (a: Video, b: Video) => hora(desdeQuando(a)) - hora(desdeQuando(b));

/** F8: painel do administrador, em tempo real (corrige B-C6). As 5 etapas, o que é sua vez e as metas. */
export function Painel() {
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const [videoAberto, setVideoAberto] = useState<string | null>(null);
  const [atrasadoAberto, setAtrasadoAberto] = useState<Usuario | null>(null);

  const agora = new Date();
  const porUsuario = videosPorUsuario(videos.dados);
  const porId = usuariosPorId(usuarios.dados);
  const dono = (v: Video) => (v.user ? (porId.get(v.user.id) ?? null) : null);
  const naEtapa = (k: ChaveEtapa) => videos.dados.filter((v) => chaveEtapa(v, agora) === k);

  const analise = naEtapa("analise").sort(porEspera);
  const aprovados = naEtapa("aprovado").sort(porEspera);
  const edicao = naEtapa("edicao").sort(porEspera);
  const prontos = naEtapa("pronto");
  const publicados = naEtapa("publicado");
  const recusados = naEtapa("recusado");
  const comEdicao = [...aprovados, ...edicao].sort(porEspera);

  const ultimos30 = subDays(agora, 30);
  const mesPassado = subMonths(agora, 1);
  const atrasados = usuarios.dados
    .filter((u) => u.status && papel(u) === "Usuário")
    .map((u) => ({ u, p: estaAtrasado(u, porUsuario.get(u.id) ?? []) }))
    .filter((x): x is { u: Usuario; p: NonNullable<typeof x.p> } => x.p !== null)
    .sort((a, b) => a.p.enviados / a.p.meta - b.p.enviados / b.p.meta);

  const fluxo: ItemFluxo[] = [
    {
      chave: "analise",
      quantidade: analise.length,
      quem: "Sua vez: aprovar ou recusar",
      suaVez: true,
      ...notaEspera(analise[0], "O mais antigo: há", "Nada esperando"),
      href: "/admin/videos?etapa=analise",
    },
    {
      chave: "aprovado",
      quantidade: aprovados.length,
      quem: "Na fila do gestor",
      ...notaEspera(aprovados[0], "Parado há", "Esperando a edição começar", true),
      href: "/admin/videos?etapa=aprovado",
    },
    {
      chave: "edicao",
      quantidade: edicao.length,
      quem: "Com o gestor",
      ...notaEspera(edicao[0], "Parado há", "Sendo editados", true),
      href: "/admin/videos?etapa=edicao",
    },
    {
      chave: "pronto",
      quantidade: prontos.length,
      quem: "Esperando a data",
      nota: semData(prontos.filter((v) => !v.data_programada).length),
      href: "/admin/videos?etapa=pronto",
    },
    {
      chave: "publicado",
      quantidade: publicados.length,
      quem: "No ar",
      nota: `${publicados.filter((v) => v.data_programada && v.data_programada >= ultimos30).length} nos últimos 30 dias`,
      href: "/admin/videos?etapa=publicado",
    },
    {
      chave: "recusado",
      quantidade: recusados.length,
      quem: "O parceiro pode reenviar",
      nota: `${recusados.filter((v) => v.data_aprovacao && v.data_aprovacao >= ultimos30).length} nos últimos 30 dias`,
      href: "/admin/videos?etapa=recusado",
    },
  ];

  const video = videos.dados.find((v) => v.id === videoAberto) ?? null;
  const carregando = videos.carregando || usuarios.carregando;
  const abrir = (v: Video) => setVideoAberto(v.id);

  return (
    <>
      <TituloPagina titulo="Painel" rotulo={format(agora, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })} className="mb-0" />
      {(videos.erro || usuarios.erro) && (
        <Aviso tipo="erro" titulo="Não foi possível carregar os dados do painel" className="mt-6">
          Confira se as regras do Firestore permitem ao administrador ler User e Video.
        </Aviso>
      )}

      {carregando ? (
        <Carregando className="mt-6" />
      ) : (
        <>
          <FluxoEtapas itens={fluxo} className="mt-6" />

          <div className="mt-9 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-14">
            <div className="flex flex-col gap-9">
              <Secao
                titulo="Precisa de você · etapa 1"
                conta={analise.length}
                acao={
                  <Link href="/admin/videos?etapa=analise" className={classeLink}>
                    Todos os vídeos <ArrowRight aria-hidden />
                  </Link>
                }
              >
                <Tabela
                  rotulo="Vídeos esperando aprovação, do mais antigo para o mais novo"
                  linhas={analise}
                  chave={(v) => v.id}
                  aoClicar={abrir}
                  vazio="Nada esperando aprovação. Todos os envios já foram analisados."
                  colunas={[
                    { id: "tema", cabecalho: "Tema", celula: (v) => v.tema || "Sem tema", destaque: true, truncar: true, largura: "w-[40%]" },
                    { id: "parceiro", cabecalho: "Parceiro", celula: (v) => nomeExibicao(dono(v)), truncar: true, largura: "w-[22%]" },
                    { id: "enviado", cabecalho: "Enviado", celula: (v) => dataCurta(v.data_envio) },
                    { id: "espera", cabecalho: "Esperando", celula: (v) => <DiasNaEtapa video={v} /> },
                    {
                      id: "acao",
                      cabecalho: "Ação",
                      srOnly: true,
                      alinhar: "direita",
                      celula: (v) => (
                        <Botao tamanho="p" onClick={() => abrir(v)} aria-label={`Analisar ${v.tema || "vídeo sem tema"}`}>
                          Analisar
                        </Botao>
                      ),
                    },
                  ]}
                />
              </Secao>

              <Secao titulo="Com a edição · etapas 2 e 3" conta={comEdicao.length}>
                <Tabela
                  rotulo="Vídeos aprovados e em edição, do que espera há mais tempo para o mais novo"
                  linhas={comEdicao}
                  chave={(v) => v.id}
                  aoClicar={abrir}
                  vazio="Nenhum vídeo com a edição agora."
                  colunas={[
                    {
                      id: "tema",
                      cabecalho: "Tema",
                      destaque: true,
                      truncar: true,
                      largura: "w-[40%]",
                      celula: (v) => (
                        <button type="button" onClick={() => abrir(v)} className="max-w-full truncate text-left hover:underline">
                          {v.tema || "Sem tema"}
                        </button>
                      ),
                    },
                    { id: "parceiro", cabecalho: "Parceiro", celula: (v) => nomeExibicao(dono(v)), truncar: true, largura: "w-[22%]" },
                    {
                      id: "desde",
                      cabecalho: "Desde",
                      celula: (v) => (
                        <span className="inline-flex items-center gap-2">
                          {dataCurta(desdeQuando(v))}
                          <DiasNaEtapa video={v} curto />
                        </span>
                      ),
                    },
                    { id: "etapa", cabecalho: "Etapa", celula: (v) => <SeloEtapa video={v} numero /> },
                  ]}
                />
              </Secao>
            </div>

            <div className="flex flex-col gap-9">
              <Secao titulo={`Abaixo da meta em ${format(mesPassado, "MMMM", { locale: ptBR })}`} conta={atrasados.length}>
                {atrasados.length === 0 ? (
                  <Vazio titulo="Todos os parceiros ativos bateram a meta." />
                ) : (
                  <ul>
                    {atrasados.map(({ u, p }) => (
                      <li key={u.id}>
                        <button
                          type="button"
                          onClick={() => setAtrasadoAberto(u)}
                          className="grid h-[60px] w-full grid-cols-[auto_minmax(0,1fr)_96px_52px_16px] items-center gap-3.5 border-b border-tm-surface-variant text-left hover:bg-tm-background-gray focus-visible:-outline-offset-2"
                        >
                          <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={34} tom="claro" />
                          <span className="truncate text-[15px] font-medium text-tm-black">{nomeExibicao(u)}</span>
                          <Segmentos mini total={p.meta} cheios={p.enviados} rotulo={`${p.enviados} de ${p.meta} vídeos`} />
                          <span className="text-right font-cond text-base leading-none font-bold text-tm-black tabular-nums">
                            {p.enviados} <span className="font-medium text-tm-text-secondary">de {p.meta}</span>
                          </span>
                          <ChevronRight aria-hidden className="size-4 text-tm-neutral" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Secao>

              <Secao titulo="Envios por mês">
                <GraficoMensal pontos={enviadosPorMes(videos.dados, 12)} altura={160} />
              </Secao>
            </div>
          </div>
        </>
      )}

      <DialogoVideoAdmin video={video} dono={video ? dono(video) : null} aoFechar={() => setVideoAberto(null)} />
      {atrasadoAberto && <DialogoAtraso u={atrasadoAberto} videos={porUsuario.get(atrasadoAberto.id) ?? []} aoFechar={() => setAtrasadoAberto(null)} />}
    </>
  );
}

/** Nota da etapa: há quanto tempo o mais antigo espera; acima do limite combinado vira alerta. */
function notaEspera(maisAntigo: Video | undefined, prefixo: string, padrao: string, soAlerta = false): { nota: string; alerta?: boolean } {
  const e = maisAntigo ? espera(maisAntigo) : null;
  if (!e) return { nota: padrao };
  if (e.atrasado) return { nota: `${prefixo} ${dias(e.dias)}`, alerta: true };
  if (soAlerta) return { nota: padrao };
  return { nota: e.dias === 0 ? "O mais antigo chegou hoje" : `${prefixo} ${dias(e.dias)}` };
}

function semData(n: number): string {
  if (n === 0) return "Todos com data marcada";
  return n === 1 ? "1 sem data de publicação" : `${n} sem data de publicação`;
}

/** Meses fechados abaixo da meta de um parceiro, com atalhos para a ficha e o WhatsApp. */
function DialogoAtraso({ u, videos, aoFechar }: { u: Usuario; videos: Video[]; aoFechar: () => void }) {
  const meses = mesesAbaixoDaMeta(u, videos);
  const whats = linkWhatsApp(u.phone_number, `Olá, ${nomeExibicao(u).split(" ")[0]}, tudo bem? Passando para falar sobre a sua meta de vídeos na Tecnomotor.`);
  return (
    <Dialogo
      aberto
      aoFechar={aoFechar}
      titulo="Meses abaixo da meta"
      rodape={
        <>
          <Link href={rotaFicha(u.id)} className={classeBotao("secundario")}>
            <UserRound aria-hidden /> Ver ficha
          </Link>
          {whats && (
            <a href={whats} target="_blank" rel="noreferrer" className={classeBotao("primario")}>
              <MessageCircle aria-hidden /> Falar no WhatsApp
            </a>
          )}
        </>
      }
    >
      <div className="flex items-center gap-3">
        <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={44} />
        <div>
          <p className="text-base font-medium text-tm-black">{nomeExibicao(u)}</p>
          <p className="text-[13px] text-tm-text-secondary">Meta de {u.meta === 1 ? "1 vídeo" : `${u.meta} vídeos`} por mês</p>
        </div>
      </div>
      <Linhas className="mt-4">
        {meses.map((m) => (
          <Linha
            key={m.mes.toISOString()}
            titulo={mesAnoInicio(m.mes)}
            detalhe={m.meta - m.enviados === 1 ? "Faltou 1 vídeo" : `Faltaram ${m.meta - m.enviados} vídeos`}
            valor={`${m.enviados} de ${m.meta}`}
          />
        ))}
      </Linhas>
      <p className="mt-3 text-[13px] text-tm-text-secondary">
        Últimos 6 meses fechados. Recusados não contam.
        {!whats && " Sem telefone válido para WhatsApp."}
      </p>
    </Dialogo>
  );
}
