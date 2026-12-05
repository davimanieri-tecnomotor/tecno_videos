"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { clsx } from "clsx";
import { RotateCcw, Upload } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { DetalheVideo } from "@/components/detalhe-video";
import { ItemVideo } from "@/components/etapas";
import { GraficoMensal } from "@/components/grafico-mensal";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Carregando, classeBotao, Linha, Linhas, Secao, TituloPagina, Vazio } from "@/components/ui/base";
import { Dialogo } from "@/components/ui/dialogo";
import { useVideosDoUsuario } from "@/lib/consultas";
import { ETAPA, ETAPAS, chaveEtapa, type ChaveEtapa } from "@/lib/etapas";
import { dataCurta, mesAnoInicio } from "@/lib/formato";
import { enviadosPorMes, mesesAbaixoDaMeta, metasDosMeses } from "@/lib/metas";
import { STATUS } from "@/lib/status";
import type { Usuario, Video } from "@/lib/tipos";

type Filtro = "todos" | ChaveEtapa;

const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  ...ETAPAS.map((e) => ({ id: e.chave, rotulo: `${e.n} · ${e.rotulo}` })),
  { id: "recusado", rotulo: ETAPA.recusado.rotulo },
];

/** Filtro por etapa em chips roláveis (no celular não cabem todos numa linha). */
function ChipsEtapa({ ativo, aoMudar, conta }: { ativo: Filtro; aoMudar: (f: Filtro) => void; conta: (f: Filtro) => number }) {
  return (
    <div role="group" aria-label="Filtrar por etapa" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
      {FILTROS.map((f) => {
        const marcado = f.id === ativo;
        const n = conta(f.id);
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={marcado}
            onClick={() => aoMudar(f.id)}
            className={clsx(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-l-p pl-3 font-cond text-[13px] font-semibold tracking-[0.04em] whitespace-nowrap uppercase focus-visible:outline-none",
              marcado
                ? "corte-61-p bg-tm-graphite pr-7 text-white focus-visible:inset-ring-[3px] focus-visible:inset-ring-tm-accent"
                : clsx(
                    "rounded-r-p bg-white pr-3 inset-ring-1 inset-ring-tm-neutral hover:bg-tm-background-gray focus-visible:inset-ring-2 focus-visible:inset-ring-tm-primary",
                    n === 0 ? "text-tm-text-secondary" : "text-tm-black",
                  ),
            )}
          >
            {f.rotulo}
            <span className={clsx("font-bold tabular-nums", marcado ? "text-tm-accent-light" : "text-tm-text-secondary")}>{n}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Gráfico com a linha da meta e os meses fechados abaixo dela. Alvo da faixa âmbar do Início.
 * 7 barras: os 6 meses fechados que a regra olha (lib/metas.ts) e o mês em aberto.
 */
function MetaMesAMes({ usuario, videos }: { usuario: Usuario; videos: Video[] }) {
  const pontos = metasDosMeses(usuario, enviadosPorMes(videos, 7, { soQueContam: true }));
  // Com meta em algum dos meses do gráfico (a meta pode ter mudado ou saído; spec 001).
  const comMeta = pontos.some((p) => p.meta > 0);
  const abaixo = mesesAbaixoDaMeta(usuario, videos);
  return (
    <Secao id="meta" titulo={comMeta ? "Sua meta mês a mês" : "Envios por mês"}>
      <GraficoMensal pontos={pontos} />
      {comMeta && (
        <div className="mt-6">
          <p className="rotulo mb-1 text-tm-text-secondary">Meses abaixo da meta</p>
          {abaixo.length === 0 ? (
            <p className="py-3 text-[15px] text-tm-text">Nenhum mês abaixo da meta nos últimos 6 meses.</p>
          ) : (
            <Linhas>
              {abaixo.map((m) => (
                <Linha
                  key={m.mes.toISOString()}
                  titulo={mesAnoInicio(m.mes)}
                  detalhe={m.meta - m.enviados === 1 ? "Faltou 1 vídeo" : `Faltaram ${m.meta - m.enviados} vídeos`}
                  valor={`${m.enviados} de ${m.meta}`}
                />
              ))}
            </Linhas>
          )}
          <p className="mt-3 text-[13px] text-tm-text-secondary">Conta o vídeo enviado no mês, menos os recusados. Cada mês vale com a meta que tinha. Um mês não compensa o outro.</p>
        </div>
      )}
    </Secao>
  );
}

/** F6: todas as etapas aparecem, inclusive "Em edição" (corrige B-W3), e o recusado pode ser reenviado. */
export function ListaHistorico() {
  const u = useUsuario();
  const videos = useVideosDoUsuario(u.id);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const aberto = videos.dados.find((v) => v.id === params.get("video")) ?? null;
  // Recusado que já ganhou um reenvio não oferece outro: o parceiro vai direto ao reenvio.
  const reenvioDe = (id: string) => videos.dados.find((v) => v.reenvio_de === id) ?? null;
  const reenvioDoAberto = aberto ? reenvioDe(aberto.id) : null;
  const abrir = (id: string | null) => router.replace(id ? `${pathname}?video=${id}` : pathname, { scroll: false });

  const filtrados = filtro === "todos" ? videos.dados : videos.dados.filter((v) => chaveEtapa(v) === filtro);
  const conta = (f: Filtro) => (f === "todos" ? videos.dados.length : videos.dados.filter((v) => chaveEtapa(v) === f).length);

  // Vindo da faixa âmbar do Início (#meta): a seção só existe depois que os vídeos carregam.
  const rolou = useRef(false);
  useEffect(() => {
    if (videos.carregando || rolou.current || window.location.hash !== "#meta") return;
    rolou.current = true;
    document.getElementById("meta")?.scrollIntoView();
  }, [videos.carregando]);

  return (
    <>
      <TituloPagina titulo="Seus vídeos" />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar seus vídeos" className="mb-6" />}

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
        <div className="flex flex-col gap-10">
          <section aria-label="Lista de vídeos">
            <ChipsEtapa ativo={filtro} aoMudar={setFiltro} conta={conta} />
            {filtrados.length === 0 ? (
              <Vazio titulo="Nenhum vídeo nesta etapa." />
            ) : (
              <ul className="mt-2 flex flex-col">
                {filtrados.map((v) => {
                  const reenvio = v.status === STATUS.recusado ? reenvioDe(v.id) : null;
                  return (
                    <ItemVideo key={v.id} video={v} aoAbrir={() => abrir(v.id)} extra={reenvio ? `Já reenviado em ${dataCurta(reenvio.data_envio)}.` : undefined} />
                  );
                })}
              </ul>
            )}
          </section>

          <MetaMesAMes usuario={u} videos={videos.dados} />
        </div>
      )}

      <Dialogo
        aberto={!!aberto}
        aoFechar={() => abrir(null)}
        titulo="Detalhes do vídeo"
        largura="xl"
        rodape={
          aberto?.status !== STATUS.recusado ? undefined : reenvioDoAberto ? (
            <Botao variante="secundario" onClick={() => abrir(reenvioDoAberto.id)}>
              Ver o reenvio
            </Botao>
          ) : (
            <Link href={`/parceiro/enviar?reenvio=${aberto.id}`} className={clsx(classeBotao(), "w-full sm:w-auto")}>
              <RotateCcw aria-hidden />
              Reenviar vídeo
            </Link>
          )
        }
      >
        {aberto && <DetalheVideo video={aberto} />}
      </Dialogo>
    </>
  );
}
