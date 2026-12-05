"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Search } from "lucide-react";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { DiasNaEtapa, SeloEtapa } from "@/components/etapas";
import { Aviso } from "@/components/ui/aviso";
import { Abas, Botao, Entrada, TituloPagina } from "@/components/ui/base";
import { Tabela } from "@/components/ui/tabela";
import { usuariosPorId } from "@/lib/agrupar";
import { useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { baixarArquivo, gerarCsvVideos } from "@/lib/csv";
import { ETAPAS, chaveEtapa, desdeQuando, type ChaveEtapa } from "@/lib/etapas";
import { contem, dataCurta, nomeExibicao } from "@/lib/formato";
import type { Video } from "@/lib/tipos";

type Aba = "todos" | ChaveEtapa;
const POR_PAGINA = 30;

const ABAS: { id: Aba; rotulo: string }[] = [
  ...ETAPAS.map((e) => ({ id: e.chave, rotulo: `${e.n} · ${e.rotulo}` })),
  { id: "recusado", rotulo: "Recusados" },
  { id: "todos", rotulo: "Todos" },
];
const VALIDAS = new Set<string>([...ABAS.map((a) => a.id), "desconhecido"]);

/** Etapas que são fila: o mais antigo primeiro. Nas outras, o mais recente primeiro. */
const FILA = new Set<Aba>(["analise", "aprovado", "edicao"]);
const hora = (d: Date | null) => d?.getTime() ?? 0;

/**
 * F9: as 5 etapas e os recusados em abas (corrige B-W3), com a aba no endereço (?etapa=) para o
 * painel abrir a lista já filtrada; busca na hora por tema ou parceiro e exportação do que está filtrado.
 */
export function ListaVideos() {
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_PAGINA);

  const daUrl = params.get("etapa") ?? "";
  const aba: Aba = VALIDAS.has(daUrl) ? (daUrl as Aba) : "analise";

  const porId = usuariosPorId(usuarios.dados);
  const dono = (id?: string) => (id ? (porId.get(id) ?? null) : null);

  function navegar(mudar: { etapa?: Aba; video?: string | null }) {
    const q = new URLSearchParams(params.toString());
    if (mudar.etapa) q.set("etapa", mudar.etapa);
    if (mudar.video !== undefined) {
      if (mudar.video) q.set("video", mudar.video);
      else q.delete("video");
    }
    router.replace(`${pathname}?${q}`, { scroll: false });
  }

  const abas = [...ABAS];
  if (videos.dados.some((v) => chaveEtapa(v) === "desconhecido")) abas.push({ id: "desconhecido", rotulo: "Status inválido" });
  const conta = (a: Aba) => (a === "todos" ? videos.dados.length : videos.dados.filter((v) => chaveEtapa(v) === a).length);

  const filtrados = videos.dados
    .filter(
      (v) =>
        (aba === "todos" || chaveEtapa(v) === aba) &&
        (!busca.trim() || contem(v.tema, busca) || contem(nomeExibicao(dono(v.user?.id)), busca) || contem(dono(v.user?.id)?.email ?? "", busca)),
    )
    .sort((a, b) => {
      if (aba === "todos") return hora(b.data_envio) - hora(a.data_envio);
      const d = hora(desdeQuando(a) ?? a.data_envio) - hora(desdeQuando(b) ?? b.data_envio);
      return FILA.has(aba) ? d : -d;
    });

  const aberto = videos.dados.find((v) => v.id === params.get("video")) ?? null;
  const abrir = (v: Video) => navegar({ video: v.id });

  function exportar() {
    baixarArquivo(gerarCsvVideos(filtrados, usuarios.dados), `Tecnomotor_videos_${new Date().toISOString().slice(0, 10)}.csv`);
  }

  return (
    <>
      <TituloPagina
        titulo="Vídeos"
        acoes={
          <Botao variante="secundario" icone={<Download />} onClick={exportar} disabled={filtrados.length === 0}>
            Exportar CSV ({filtrados.length})
          </Botao>
        }
      />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os vídeos" className="mb-6" />}

      <Abas
        abas={abas.map((a) => ({ ...a, contador: conta(a.id) }))}
        ativa={aba}
        aoMudar={(a) => {
          navegar({ etapa: a });
          setLimite(POR_PAGINA);
        }}
      />

      <div className="mb-1 flex items-center gap-4">
        <div className="relative w-full max-w-md">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tm-neutral" />
          <Entrada
            type="search"
            aria-label="Buscar por tema, parceiro ou e-mail"
            placeholder="Buscar por tema, parceiro ou e-mail"
            className="pl-9"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setLimite(POR_PAGINA);
            }}
          />
        </div>
        {FILA.has(aba) && <p className="ml-auto text-[13px] text-tm-text-secondary">Do que espera há mais tempo para o mais novo.</p>}
      </div>

      <Tabela
        rotulo="Vídeos"
        carregando={videos.carregando}
        linhas={filtrados.slice(0, limite)}
        chave={(v) => v.id}
        aoClicar={abrir}
        vazio={busca.trim() ? "Nenhum vídeo encontrado com essa busca." : "Nenhum vídeo nesta etapa."}
        colunas={[
          { id: "tema", cabecalho: "Tema", celula: (v) => v.tema || "Sem tema", destaque: true, truncar: true, largura: "w-[34%]" },
          { id: "parceiro", cabecalho: "Parceiro", celula: (v) => nomeExibicao(dono(v.user?.id)), truncar: true, largura: "w-[18%]" },
          { id: "enviado", cabecalho: "Enviado", celula: (v) => dataCurta(v.data_envio) },
          { id: "etapa", cabecalho: "Etapa", celula: (v) => <SeloEtapa video={v} numero /> },
          {
            id: "desde",
            cabecalho: "Na etapa desde",
            celula: (v) => (
              <span className="inline-flex items-center gap-2">
                {dataCurta(desdeQuando(v))}
                <DiasNaEtapa video={v} curto />
              </span>
            ),
          },
          {
            id: "acao",
            cabecalho: "Ação",
            srOnly: true,
            alinhar: "direita",
            celula: (v) => {
              const analisar = chaveEtapa(v) === "analise";
              return (
                <Botao tamanho="p" variante={analisar ? "primario" : "secundario"} onClick={() => abrir(v)} aria-label={`${analisar ? "Analisar" : "Abrir"} ${v.tema || "vídeo sem tema"}`}>
                  {analisar ? "Analisar" : "Abrir"}
                </Botao>
              );
            },
          },
        ]}
      />
      {filtrados.length > limite && (
        <div className="mt-6 flex justify-center">
          <Botao variante="secundario" onClick={() => setLimite((l) => l + POR_PAGINA)}>
            Mostrar mais ({filtrados.length - limite} restantes)
          </Botao>
        </div>
      )}

      <DialogoVideoAdmin video={aberto} dono={dono(aberto?.user?.id)} aoFechar={() => navegar({ video: null })} />
    </>
  );
}
