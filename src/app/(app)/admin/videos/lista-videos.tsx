"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Film, Search } from "lucide-react";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { SeloStatus } from "@/components/selo-status";
import { Aviso } from "@/components/ui/aviso";
import { Abas, Botao, CabecalhoPagina, Carregando, Cartao, classeBotao, Entrada, Vazio } from "@/components/ui/base";
import { usuariosPorId } from "@/lib/agrupar";
import { useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { baixarArquivo, gerarCsvVideos } from "@/lib/csv";
import { contem, data, nomeExibicao } from "@/lib/formato";
import { STATUS, type StatusVideo } from "@/lib/status";

type Aba = "todos" | StatusVideo;
const POR_PAGINA = 30;

/** F9: todos os status em abas (corrige B-W3), busca na hora por tema ou parceiro e exportação do que está filtrado. */
export function ListaVideos() {
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [aba, setAba] = useState<Aba>(STATUS.pendente);
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_PAGINA);

  const porId = usuariosPorId(usuarios.dados);
  const dono = (id?: string) => (id ? (porId.get(id) ?? null) : null);

  const abas: { id: Aba; rotulo: string }[] = [
    { id: STATUS.pendente, rotulo: "Pendentes" },
    { id: STATUS.aceito, rotulo: "Aceitos" },
    { id: STATUS.editando, rotulo: "Em edição" },
    { id: STATUS.editado, rotulo: "Editados" },
    { id: STATUS.recusado, rotulo: "Recusados" },
    { id: "todos", rotulo: "Todos" },
  ];
  if (videos.dados.some((v) => v.status === "Desconhecido")) abas.push({ id: "Desconhecido", rotulo: "Status inválido" });

  const filtrados = videos.dados.filter(
    (v) =>
      (aba === "todos" || v.status === aba) &&
      (!busca.trim() || contem(v.tema, busca) || contem(nomeExibicao(dono(v.user?.id)), busca) || contem(dono(v.user?.id)?.email ?? "", busca)),
  );

  const aberto = videos.dados.find((v) => v.id === params.get("video")) ?? null;
  const abrir = (id: string | null) => router.replace(id ? `${pathname}?video=${id}` : pathname, { scroll: false });

  function exportar() {
    baixarArquivo(gerarCsvVideos(filtrados, usuarios.dados), `Tecnomotor_videos_${new Date().toISOString().slice(0, 10)}.csv`);
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Vídeos"
        subtitulo="Todos os envios dos parceiros, por etapa."
        acoes={
          <Botao variante="secundario" icone={<Download className="size-4" />} onClick={exportar} disabled={filtrados.length === 0}>
            Exportar CSV ({filtrados.length})
          </Botao>
        }
      />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os vídeos" className="mb-6" />}

      <Cartao>
        <div className="relative mb-4">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tm-neutral" />
          <Entrada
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
        <Abas
          abas={abas.map((a) => ({ ...a, contador: a.id === "todos" ? videos.dados.length : videos.dados.filter((v) => v.status === a.id).length }))}
          ativa={aba}
          aoMudar={(a) => {
            setAba(a);
            setLimite(POR_PAGINA);
          }}
        />
        {videos.carregando ? (
          <Carregando />
        ) : filtrados.length === 0 ? (
          <Vazio icone={<Film className="size-8" />} titulo="Nenhum vídeo encontrado" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-tm-surface-variant text-xs text-tm-text-secondary">
                    <th className="py-2 pr-3 font-medium">Tema</th>
                    {/* No celular parceiro, data e status vão embaixo do tema. */}
                    <th className="hidden py-2 pr-3 font-medium sm:table-cell">Parceiro</th>
                    <th className="hidden py-2 pr-3 font-medium sm:table-cell">Enviado em</th>
                    <th className="hidden py-2 pr-3 font-medium sm:table-cell">Status</th>
                    <th className="py-2 font-medium">
                      <span className="sr-only">Ação</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.slice(0, limite).map((v) => (
                    <tr key={v.id} className="border-b border-tm-background-gray hover:bg-tm-background-gray">
                      <td className="py-2 pr-3">
                        <span className="font-medium">{v.tema || "Sem tema"}</span>
                        <span className="block text-xs text-tm-text-secondary sm:hidden">
                          {nomeExibicao(dono(v.user?.id))} · {data(v.data_envio)}
                        </span>
                        <span className="mt-1 block sm:hidden">
                          <SeloStatus status={v.status} video={v} />
                        </span>
                      </td>
                      <td className="hidden py-2 pr-3 sm:table-cell">{nomeExibicao(dono(v.user?.id))}</td>
                      <td className="hidden py-2 pr-3 whitespace-nowrap sm:table-cell">{data(v.data_envio)}</td>
                      <td className="hidden py-2 pr-3 sm:table-cell">
                        <SeloStatus status={v.status} video={v} />
                      </td>
                      <td className="py-2 text-right">
                        <button type="button" onClick={() => abrir(v.id)} className={classeBotao("secundario", "p")}>
                          {v.status === STATUS.pendente ? "Analisar" : "Abrir"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtrados.length > limite && (
              <div className="mt-4 flex justify-center">
                <Botao variante="secundario" onClick={() => setLimite((l) => l + POR_PAGINA)}>
                  Mostrar mais ({filtrados.length - limite} restantes)
                </Botao>
              </div>
            )}
          </>
        )}
      </Cartao>

      <DialogoVideoAdmin video={aberto} dono={dono(aberto?.user?.id)} aoFechar={() => abrir(null)} />
    </>
  );
}
