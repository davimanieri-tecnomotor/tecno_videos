"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Film, RotateCcw, Upload } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { DetalheVideo } from "@/components/detalhe-video";
import { MetaMensal } from "@/components/meta-mensal";
import { SeloStatus } from "@/components/selo-status";
import { Aviso } from "@/components/ui/aviso";
import { Abas, Botao, CabecalhoPagina, Carregando, Cartao, classeBotao, Kpi, Vazio } from "@/components/ui/base";
import { Dialogo } from "@/components/ui/dialogo";
import { useVideosDoUsuario } from "@/lib/consultas";
import { data } from "@/lib/formato";
import { STATUS, type StatusVideo } from "@/lib/status";

type Aba = "todos" | StatusVideo;

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: STATUS.pendente, rotulo: "Pendentes" },
  { id: STATUS.aceito, rotulo: "Aceitos" },
  { id: STATUS.editando, rotulo: "Em edição" },
  { id: STATUS.editado, rotulo: "Editados" },
  { id: STATUS.recusado, rotulo: "Recusados" },
];

/** F6: todos os status aparecem, inclusive "em edição" (corrige B-W3), e o recusado pode ser reenviado. */
export function ListaHistorico() {
  const u = useUsuario();
  const videos = useVideosDoUsuario(u.id);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [aba, setAba] = useState<Aba>("todos");

  const aberto = videos.dados.find((v) => v.id === params.get("video")) ?? null;
  // Recusado que já ganhou um reenvio não oferece outro: o parceiro vai direto ao reenvio.
  const reenvioDe = (id: string) => videos.dados.find((v) => v.reenvio_de === id) ?? null;
  const reenvioDoAberto = aberto ? reenvioDe(aberto.id) : null;
  const abrir = (id: string | null) => router.replace(id ? `${pathname}?video=${id}` : pathname, { scroll: false });

  const filtrados = aba === "todos" ? videos.dados : videos.dados.filter((v) => v.status === aba);
  const conta = (s: Aba) => (s === "todos" ? videos.dados.length : videos.dados.filter((v) => v.status === s).length);

  return (
    <>
      <CabecalhoPagina
        titulo="Meus vídeos"
        subtitulo="Todos os seus envios e em que etapa cada um está."
        acoes={
          <Link href="/parceiro/enviar" className={classeBotao()}>
            <Upload aria-hidden className="size-4" />
            Enviar vídeo
          </Link>
        }
      />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar seus vídeos" className="mb-6" />}

      <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Kpi titulo="Total enviado" valor={videos.dados.length} icone={<Film className="size-5" />} nota="Desde o primeiro envio" />
        {!videos.carregando && <MetaMensal usuario={u} videos={videos.dados} mostrarPendencias={false} />}
      </div>

      <Cartao>
        <Abas abas={ABAS.map((a) => ({ ...a, contador: conta(a.id) }))} ativa={aba} aoMudar={setAba} />
        {videos.carregando ? (
          <Carregando />
        ) : filtrados.length === 0 ? (
          <Vazio icone={<Film className="size-8" />} titulo="Nenhum vídeo aqui" />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtrados.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => abrir(v.id)}
                  className="flex h-full w-full flex-col gap-2 rounded-lg border border-tm-surface-variant p-4 text-left hover:border-tm-primary hover:bg-tm-primary-soft"
                >
                  {/* span, não p: dentro de <button> só cabe conteúdo de frase. */}
                  <SeloStatus status={v.status} video={v} />
                  <span className="font-medium">{v.tema || "Sem tema"}</span>
                  <span className="text-xs text-tm-text-secondary">Enviado em {data(v.data_envio)}</span>
                  {v.status === STATUS.recusado && v.motivo_recusa && (
                    <span className="line-clamp-2 text-xs text-tm-text">Motivo: {v.motivo_recusa}</span>
                  )}
                  {v.status === STATUS.recusado && reenvioDe(v.id) && (
                    <span className="text-xs text-tm-text-secondary">Já reenviado em {data(reenvioDe(v.id)!.data_envio)}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Dialogo aberto={!!aberto} aoFechar={() => abrir(null)} titulo="Detalhes do vídeo" largura="xl">
        {aberto && (
          <DetalheVideo
            video={aberto}
            acoes={
              aberto.status !== STATUS.recusado ? undefined : reenvioDoAberto ? (
                <Botao variante="secundario" onClick={() => abrir(reenvioDoAberto.id)}>
                  Ver o reenvio
                </Botao>
              ) : (
                <Link href={`/parceiro/enviar?reenvio=${aberto.id}`} className={classeBotao()}>
                  <RotateCcw aria-hidden className="size-4" />
                  Enviar novamente
                </Link>
              )
            }
          />
        )}
      </Dialogo>
    </>
  );
}
