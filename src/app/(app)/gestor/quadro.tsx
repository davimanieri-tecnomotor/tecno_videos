"use client";

import { useState } from "react";
import { addYears, format } from "date-fns";
import { CheckCheck, Download, Play, X } from "lucide-react";
import { clsx } from "clsx";
import { useUsuario } from "@/components/auth-provider";
import { DetalheVideo } from "@/components/detalhe-video";
import { DialogoRecusa } from "@/components/dialogo-recusa";
import { SeloStatus } from "@/components/selo-status";
import { Aviso } from "@/components/ui/aviso";
import { Botao, CabecalhoPagina, Campo, Carregando, Chips, Entrada, Selecao } from "@/components/ui/base";
import { Dialogo, useConfirmar } from "@/components/ui/dialogo";
import { useToast } from "@/components/ui/toast";
import { finalizarEdicao, iniciarEdicao, recusarVideo } from "@/lib/acoes";
import { usuariosPorId } from "@/lib/agrupar";
import { useCatalogo, useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { baixarArquivo, gerarCsvVideos } from "@/lib/csv";
import { COL } from "@/lib/db";
import { data, nomeExibicao } from "@/lib/formato";
import { STATUS } from "@/lib/status";
import { REDES, type Usuario, type Video } from "@/lib/tipos";

const ENTREGUES_VISIVEIS = 15;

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

  async function entregar() {
    setTentou(true);
    if (!linkValido || !dataValida) return;
    setGravando(true);
    try {
      await finalizarEdicao(video, eu.id, { link, rede, dataProgramada: new Date(quando), categorias: cats });
      toast.sucesso(`"${video.tema}" entregue. O parceiro já vê a data de lançamento.`);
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
          <Botao variante="sucesso" onClick={entregar} carregando={gravando} icone={<CheckCheck className="size-4" />}>
            Entregar vídeo
          </Botao>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm">
          <strong>{video.tema}</strong>
        </p>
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
          <Campo rotulo="Publicação programada para" obrigatorio erro={erroData}>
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
      toast.sucesso("Edição iniciada.");
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  async function recusar(motivo: string) {
    try {
      await recusarVideo(v, eu.id, motivo, "gestor");
      toast.sucesso(`"${v.tema}" recusado. O parceiro vê o motivo.`);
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
      <Dialogo aberto aoFechar={aoFechar} titulo="Vídeo para edição" largura="xl" bloqueado={gravando}>
        <DetalheVideo
          video={v}
          dono={dono}
          mostrarDono
          acoes={
            podeAgir && (
              <>
                <Botao variante="perigo" icone={<X className="size-4" />} onClick={() => setRecusando(true)} disabled={gravando}>
                  Recusar
                </Botao>
                {v.status === STATUS.aceito ? (
                  <Botao icone={<Play className="size-4" />} onClick={comecar} carregando={gravando}>
                    Começar edição
                  </Botao>
                ) : (
                  <Botao variante="sucesso" icone={<CheckCheck className="size-4" />} onClick={() => setEntregando(true)}>
                    Finalizar edição
                  </Botao>
                )}
              </>
            )
          }
        />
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

function Coluna({
  titulo,
  quantidade,
  destaque,
  children,
}: {
  titulo: string;
  quantidade: number;
  destaque: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-xl bg-white p-3">
      <h2 className="mb-3 flex items-center justify-between px-1">
        <span className="flex items-center gap-2 text-sm font-medium text-tm-navy">
          <span aria-hidden className={clsx("tm-faixa h-4 w-1.5", destaque)} />
          {titulo}
        </span>
        <span className="rounded-full bg-tm-background-gray px-2 text-xs">{quantidade}</span>
      </h2>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

/** F5: quadro de edição em tempo real, com as datas certas em cada cartão (corrige B-W5). */
export function QuadroEdicao() {
  const videos = useTodosVideos();
  const usuarios = useTodosUsuarios();
  const [aberto, setAberto] = useState<string | null>(null);
  const [verTodosEntregues, setVerTodosEntregues] = useState(false);
  const porId = usuariosPorId(usuarios.dados);
  const dono = (v: Video) => (v.user ? (porId.get(v.user.id) ?? null) : null);
  const asc = (d: (v: Video) => Date | null) => (a: Video, b: Video) => (d(a)?.getTime() ?? 0) - (d(b)?.getTime() ?? 0);

  const fila = videos.dados.filter((v) => v.status === STATUS.aceito).sort(asc((v) => v.data_aprovacao ?? v.data_envio));
  const editando = videos.dados.filter((v) => v.status === STATUS.editando).sort(asc((v) => v.data_edicao));
  const entregues = videos.dados.filter((v) => v.status === STATUS.editado).sort((a, b) => (b.data_entrega?.getTime() ?? 0) - (a.data_entrega?.getTime() ?? 0));
  const video = videos.dados.find((v) => v.id === aberto) ?? null;

  const cartao = (v: Video, dataRotulo: string, quando: Date | null) => (
    <button
      key={v.id}
      type="button"
      onClick={() => setAberto(v.id)}
      className="flex flex-col gap-1 rounded-lg border border-tm-surface-variant p-3 text-left hover:border-tm-primary hover:bg-tm-primary-soft"
    >
      {/* span, não p: dentro de <button> só cabe conteúdo de frase. */}
      <span className="text-sm font-medium">{v.tema || "Sem tema"}</span>
      <span className="text-xs text-tm-text-secondary">{nomeExibicao(dono(v))}</span>
      <span className="text-xs text-tm-text-secondary">
        {dataRotulo} {data(quando)}
      </span>
      {v.observacoes && <span className="line-clamp-2 text-xs">{v.observacoes}</span>}
      {v.status === STATUS.editado && <SeloStatus status={v.status} video={v} className="mt-1 self-start" />}
    </button>
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Quadro de edição"
        subtitulo="Vídeos aceitos pelo administrador, da fila até a entrega."
        acoes={
          <Botao
            variante="secundario"
            icone={<Download className="size-4" />}
            disabled={videos.carregando}
            onClick={() => baixarArquivo(gerarCsvVideos(videos.dados, usuarios.dados), `Tecnomotor_${new Date().toISOString().slice(0, 10)}.csv`)}
          >
            Relatório de atividades (CSV)
          </Botao>
        }
      />
      {videos.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os vídeos" className="mb-6" />}
      {videos.carregando ? (
        <Carregando />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Coluna titulo="Aguardando edição" quantidade={fila.length} destaque="bg-tm-primary">
            {fila.length === 0 ? <p className="p-2 text-sm text-tm-text-secondary">Fila vazia.</p> : fila.map((v) => cartao(v, "Aceito em", v.data_aprovacao))}
          </Coluna>
          <Coluna titulo="Em edição" quantidade={editando.length} destaque="bg-tm-navy">
            {editando.length === 0 ? (
              <p className="p-2 text-sm text-tm-text-secondary">Nada em edição.</p>
            ) : (
              editando.map((v) => cartao(v, "Edição iniciada em", v.data_edicao))
            )}
          </Coluna>
          <Coluna titulo="Entregues" quantidade={entregues.length} destaque="bg-tm-success">
            {entregues.length === 0 ? (
              <p className="p-2 text-sm text-tm-text-secondary">Nenhum entregue.</p>
            ) : (
              <>
                {(verTodosEntregues ? entregues : entregues.slice(0, ENTREGUES_VISIVEIS)).map((v) => cartao(v, "Entregue em", v.data_entrega))}
                {entregues.length > ENTREGUES_VISIVEIS && !verTodosEntregues && (
                  <Botao variante="fantasma" onClick={() => setVerTodosEntregues(true)}>
                    Ver todos ({entregues.length})
                  </Botao>
                )}
              </>
            )}
          </Coluna>
        </div>
      )}
      <DialogoVideoGestor video={video} dono={video ? dono(video) : null} aoFechar={() => setAberto(null)} />
    </>
  );
}
