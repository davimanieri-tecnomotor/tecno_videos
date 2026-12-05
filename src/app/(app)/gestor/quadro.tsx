"use client";

import { useState } from "react";
import { addYears, format } from "date-fns";
import { CheckCheck, Download, Play, TriangleAlert, X } from "lucide-react";
import { clsx } from "clsx";
import { useUsuario } from "@/components/auth-provider";
import { DetalheVideo } from "@/components/detalhe-video";
import { DialogoRecusa } from "@/components/dialogo-recusa";
import { DiasNaEtapa } from "@/components/etapas";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Campo, Carregando, Chips, classeLink, Entrada, Selecao, TituloPagina } from "@/components/ui/base";
import { Dialogo, useConfirmar } from "@/components/ui/dialogo";
import { Tag } from "@/components/ui/tag";
import { useToast } from "@/components/ui/toast";
import { finalizarEdicao, iniciarEdicao, recusarVideo } from "@/lib/acoes";
import { usuariosPorId } from "@/lib/agrupar";
import { useCatalogo, useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { baixarArquivo, gerarCsvVideos } from "@/lib/csv";
import { COL } from "@/lib/db";
import { ETAPA, chaveEtapa, desdeQuando } from "@/lib/etapas";
import { dataCurta, nomeExibicao } from "@/lib/formato";
import { STATUS } from "@/lib/status";
import { REDES, type Usuario, type Video } from "@/lib/tipos";

const PUBLICADOS_VISIVEIS = 15;

function FormularioEntrega({ video, aoFechar, aoEntregar }: { video: Video; aoFechar: () => void; aoEntregar: () => void }) {
  const eu = useUsuario();
  const toast = useToast();
  const categorias = useCatalogo(COL.categoriaVideo);
  const [link, setLink] = useState("");
  const [rede, setRede] = useState<string>(REDES[0]);
  const [quando, setQuando] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [tentou, setTentou] = useState(false);
  const [gravando, setGravando] = useState(false);

  const maximo = format(addYears(new Date(), 1), "yyyy-MM-dd'T'HH:mm");
  const linkValido = /^https?:\/\/\S+\.\S+/i.test(link.trim());
  const dataValida = !!quando && quando <= maximo;
  const erroLink = tentou && !linkValido ? "Cole o link completo, começando com https://" : null;
  const erroData = tentou && !dataValida ? "Informe a data e a hora da publicação (até 1 ano a partir de hoje)." : null;
  const jaPassou = !!quando && new Date(quando) <= new Date();

  async function entregar() {
    setTentou(true);
    if (!linkValido || !dataValida) return;
    setGravando(true);
    try {
      const dataProgramada = new Date(quando);
      await finalizarEdicao(video, eu.id, { link, rede, dataProgramada, categorias: cats });
      toast.sucesso(
        dataProgramada <= new Date()
          ? `"${video.tema}" finalizado e já aparece como Publicado.`
          : `"${video.tema}" finalizado. Fica como Pronto até ${dataCurta(dataProgramada)}, quando passa a Publicado.`,
      );
      aoEntregar();
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  return (
    <Dialogo
      aberto
      aoFechar={aoFechar}
      titulo="Finalizar edição"
      largura="lg"
      bloqueado={gravando}
      rodape={
        <>
          <Botao variante="secundario" onClick={aoFechar} disabled={gravando}>
            Cancelar
          </Botao>
          <Botao variante="sucesso" onClick={entregar} carregando={gravando} icone={<CheckCheck />}>
            Finalizar
          </Botao>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="text-lg leading-snug font-medium text-tm-black">{video.tema || "Sem tema"}</p>
        <Campo rotulo="Link do vídeo pronto" obrigatorio erro={erroLink}>
          {(id, desc) => (
            <Entrada id={id} aria-describedby={desc} aria-invalid={!!erroLink} type="url" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
          )}
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Rede social" obrigatorio>
            {(id) => (
              <Selecao id={id} value={rede} onChange={(e) => setRede(e.target.value)}>
                {REDES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Selecao>
            )}
          </Campo>
          <Campo
            rotulo="Data de publicação"
            obrigatorio
            erro={erroData}
            ajuda={jaPassou ? "A data já passou: o vídeo aparece como Publicado." : "Até a data, o vídeo aparece como Pronto; depois, como Publicado."}
          >
            {(id, desc) => (
              <Entrada id={id} aria-describedby={desc} aria-invalid={!!erroData} type="datetime-local" max={maximo} value={quando} onChange={(e) => setQuando(e.target.value)} />
            )}
          </Campo>
        </div>
        {categorias.carregando ? (
          <Carregando />
        ) : (
          <Chips rotulo="Categorias" opcoes={categorias.dados.map((c) => c.nome)} valor={cats} aoMudar={setCats} />
        )}
        <Aviso tipo="info" titulo="Os arquivos brutos continuam guardados">
          Eles seguem registrados no vídeo e podem ser apagados depois pelo administrador.
        </Aviso>
      </div>
    </Dialogo>
  );
}

function DialogoVideoGestor({ video, dono, aoFechar }: { video: Video | null; dono: Usuario | null; aoFechar: () => void }) {
  const eu = useUsuario();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [recusando, setRecusando] = useState(false);
  const [entregando, setEntregando] = useState(false);
  const [gravando, setGravando] = useState(false);
  if (!video) return null;
  const v = video;

  async function comecar() {
    if (!(await confirmar({ titulo: "Começar edição", texto: `Começar a editar "${v.tema}"? O parceiro passa a ver o vídeo como Em edição.`, botao: "Começar" }))) return;
    setGravando(true);
    try {
      await iniciarEdicao(v, eu.id);
      toast.sucesso(`"${v.tema}" agora está Em edição.`);
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  async function recusar(motivo: string) {
    try {
      await recusarVideo(v, eu.id, motivo, "gestor");
      toast.sucesso(`"${v.tema}" recusado. O parceiro vê o motivo na aba Vídeos.`);
      aoFechar();
      return true;
    } catch (e) {
      toast.erro(e);
      return false;
    }
  }

  const podeAgir = v.status === STATUS.aceito || v.status === STATUS.editando;
  return (
    <>
      <Dialogo
        aberto
        aoFechar={aoFechar}
        titulo={podeAgir ? "Vídeo para edição" : "Vídeo"}
        largura="xl"
        bloqueado={gravando}
        rodape={
          podeAgir ? (
            <>
              <Botao variante="perigo" icone={<X />} onClick={() => setRecusando(true)} disabled={gravando}>
                Recusar
              </Botao>
              {v.status === STATUS.aceito ? (
                <Botao icone={<Play />} onClick={comecar} carregando={gravando}>
                  Começar edição
                </Botao>
              ) : (
                <Botao variante="sucesso" icone={<CheckCheck />} onClick={() => setEntregando(true)}>
                  Finalizar edição
                </Botao>
              )}
            </>
          ) : (
            <Botao variante="secundario" onClick={aoFechar}>
              Fechar
            </Botao>
          )
        }
      >
        <DetalheVideo video={v} dono={dono} mostrarDono />
      </Dialogo>
      <DialogoRecusa aberto={recusando} tema={v.tema} aoFechar={() => setRecusando(false)} aoConfirmar={recusar} />
      {entregando && (
        <FormularioEntrega
          video={v}
          aoFechar={() => setEntregando(false)}
          aoEntregar={() => {
            setEntregando(false);
            aoFechar();
          }}
        />
      )}
    </>
  );
}

type ChaveColuna = "aprovado" | "edicao" | "pronto" | "publicado";

/** Coluna do quadro: cabeçalho como a faixa do painel do admin (número inclinado, nome, quantidade) e cartões planos. */
function Coluna({ chave, quem, quantidade, children }: { chave: ChaveColuna; quem: string; quantidade: number; children: React.ReactNode }) {
  const e = ETAPA[chave];
  return (
    <section aria-label={`${e.n} · ${e.rotulo}: ${quantidade}`} className="flex min-w-0 flex-col">
      <header className={clsx("border-t-[3px] pt-3.5 pb-3", chave === "edicao" ? "border-t-tm-primary" : "border-t-tm-black")}>
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={clsx(
              "inclinado inline-flex size-[22px] items-center justify-center rounded-[2px] font-cond text-[13px] leading-none font-bold text-white",
              chave === "edicao" ? "bg-tm-primary" : "bg-tm-black",
            )}
          >
            <b className="desinclinado">{e.n}</b>
          </span>
          <h2 className="rotulo flex-1 text-tm-black">{e.rotulo}</h2>
          <span className="font-cond text-[28px] leading-none font-bold text-tm-black tabular-nums">{quantidade}</span>
        </div>
        <p className={clsx("mt-1.5 text-sm font-medium", chave === "edicao" ? "text-tm-primary" : "text-tm-text-secondary")}>{quem}</p>
      </header>
      <ul className="flex flex-col border-t border-tm-surface-variant">{children}</ul>
    </section>
  );
}

function Vaga({ children }: { children: React.ReactNode }) {
  return <li className="py-4 text-sm text-tm-text-secondary">{children}</li>;
}

/** Um vídeo no quadro: tema, parceiro, a situação na etapa e, na fila e na edição, as observações do admin. */
function CartaoQuadro({ video, dono, aoAbrir, children }: { video: Video; dono: Usuario | null; aoAbrir: () => void; children: React.ReactNode }) {
  const comObs = video.observacoes && (video.status === STATUS.aceito || video.status === STATUS.editando);
  return (
    <li className="border-b border-tm-surface-variant">
      <button type="button" onClick={aoAbrir} className="flex w-full flex-col items-start gap-1 px-1 py-3.5 text-left hover:bg-tm-background-gray focus-visible:-outline-offset-2">
        <span className="line-clamp-2 text-[15px] leading-snug font-medium text-tm-black">{video.tema || "Sem tema"}</span>
        <span className="text-[13px] text-tm-text-secondary">{nomeExibicao(dono)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-tm-text">{children}</span>
        {comObs && <span className="mt-1 line-clamp-2 border-l-2 border-tm-surface-variant pl-2 text-[13px] text-tm-text-secondary">{video.observacoes}</span>}
      </button>
    </li>
  );
}

const hora = (d: Date | null) => d?.getTime() ?? 0;

/** F5: quadro de edição em tempo real, com as etapas 2 a 5 e as datas certas em cada cartão (corrige B-W5). */
export function QuadroEdicao() {
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const [aberto, setAberto] = useState<string | null>(null);
  const [verTodosPublicados, setVerTodosPublicados] = useState(false);
  const porId = usuariosPorId(usuarios.dados);
  const dono = (v: Video) => (v.user ? (porId.get(v.user.id) ?? null) : null);
  const naEtapa = (k: string) => videos.dados.filter((v) => chaveEtapa(v) === k);

  const emAnalise = naEtapa("analise").length;
  const fila = naEtapa("aprovado").sort((a, b) => hora(desdeQuando(a)) - hora(desdeQuando(b)));
  const editando = naEtapa("edicao").sort((a, b) => hora(desdeQuando(a)) - hora(desdeQuando(b)));
  // Pronto: a publicação mais próxima primeiro; sem data no fim.
  const prontos = naEtapa("pronto").sort((a, b) => (hora(a.data_programada) || Infinity) - (hora(b.data_programada) || Infinity));
  const publicados = naEtapa("publicado").sort((a, b) => hora(b.data_programada) - hora(a.data_programada));
  const video = videos.dados.find((v) => v.id === aberto) ?? null;

  const cartao = (v: Video, situacao: React.ReactNode) => (
    <CartaoQuadro key={v.id} video={v} dono={dono(v)} aoAbrir={() => setAberto(v.id)}>
      {situacao}
    </CartaoQuadro>
  );
  const rede = (v: Video) => (v.rede ? ` no ${v.rede}` : "");

  return (
    <>
      <TituloPagina
        titulo="Quadro de edição"
        acoes={
          <Botao
            variante="secundario"
            icone={<Download />}
            disabled={videos.carregando}
            onClick={() => baixarArquivo(gerarCsvVideos(videos.dados, usuarios.dados), `Tecnomotor_${new Date().toISOString().slice(0, 10)}.csv`)}
          >
            Relatório (CSV)
          </Botao>
        }
      />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os vídeos" className="mb-6" />}
      {videos.carregando ? (
        <Carregando />
      ) : (
        <>
          <p className="mb-6 flex items-center gap-3 bg-tm-background-gray px-4 py-3 text-sm text-tm-text">
            <span
              aria-hidden
              className="inclinado inline-flex size-[22px] shrink-0 items-center justify-center rounded-[2px] bg-tm-neutral font-cond text-[13px] leading-none font-bold text-white"
            >
              <b className="desinclinado">1</b>
            </span>
            <span>
              <b className="rotulo mr-2 text-tm-black">{ETAPA.analise.rotulo}</b>
              {emAnalise === 0 ? "Nenhum vídeo com o administrador agora." : `${emAnalise === 1 ? "1 vídeo" : `${emAnalise} vídeos`} com o administrador. Aparecem em Aprovado quando ele aprovar.`}
            </span>
          </p>

          <div className="grid grid-cols-4 gap-8">
            <Coluna chave="aprovado" quem="Fila: comece pelo mais antigo" quantidade={fila.length}>
              {fila.length === 0 ? (
                <Vaga>Fila vazia.</Vaga>
              ) : (
                fila.map((v) =>
                  cartao(
                    v,
                    <>
                      Aprovado em {dataCurta(desdeQuando(v))} <DiasNaEtapa video={v} curto />
                    </>,
                  ),
                )
              )}
            </Coluna>
            <Coluna chave="edicao" quem="Com você" quantidade={editando.length}>
              {editando.length === 0 ? (
                <Vaga>Nada em edição.</Vaga>
              ) : (
                editando.map((v) =>
                  cartao(
                    v,
                    <>
                      Editando desde {dataCurta(desdeQuando(v))} <DiasNaEtapa video={v} curto />
                    </>,
                  ),
                )
              )}
            </Coluna>
            <Coluna chave="pronto" quem="Esperando a data de publicação" quantidade={prontos.length}>
              {prontos.length === 0 ? (
                <Vaga>Nenhum vídeo pronto.</Vaga>
              ) : (
                prontos.map((v) =>
                  cartao(
                    v,
                    v.data_programada ? (
                      `Publica em ${dataCurta(v.data_programada)}${rede(v)}`
                    ) : (
                      <Tag tom="alerta" icone={TriangleAlert}>
                        Sem data
                      </Tag>
                    ),
                  ),
                )
              )}
            </Coluna>
            <Coluna chave="publicado" quem="No ar" quantidade={publicados.length}>
              {publicados.length === 0 ? (
                <Vaga>Nenhum vídeo publicado.</Vaga>
              ) : (
                <>
                  {(verTodosPublicados ? publicados : publicados.slice(0, PUBLICADOS_VISIVEIS)).map((v) =>
                    cartao(v, `No ar desde ${dataCurta(v.data_programada)}${rede(v)}`),
                  )}
                  {publicados.length > PUBLICADOS_VISIVEIS && !verTodosPublicados && (
                    <li className="pt-3">
                      <button type="button" className={classeLink} onClick={() => setVerTodosPublicados(true)}>
                        Ver todos ({publicados.length})
                      </button>
                    </li>
                  )}
                </>
              )}
            </Coluna>
          </div>
        </>
      )}
      <DialogoVideoGestor video={video} dono={video ? dono(video) : null} aoFechar={() => setAberto(null)} />
    </>
  );
}
