"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { UploadTask } from "firebase/storage";
import { CircleHelp, FileVideo, Send, Trash2, Upload, X } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { IconeSeveridade, Aviso } from "@/components/ui/aviso";
import { AreaTexto, Botao, CabecalhoPagina, Campo, Cartao, Entrada, Selecao, TituloCartao } from "@/components/ui/base";
import { Dialogo, useConfirmar } from "@/components/ui/dialogo";
import { useToast } from "@/components/ui/toast";
import { apagarArquivo, enviarVideo, marcarSugestao, subirArquivo, urlDoArquivo } from "@/lib/acoes";
import { useSugestoesDoUsuario, useVideosDoUsuario } from "@/lib/consultas";
import { mensagemDeErro } from "@/lib/erros";
import { tamanhoArquivo } from "@/lib/formato";
import { TEXTO_TERMO } from "@/lib/papeis";
import { STATUS } from "@/lib/status";
import type { ArquivoBruto } from "@/lib/tipos";

const MAX_ARQUIVOS = 5;
/** Limite por arquivo adotado no app novo; o original não tinha. */
const MAX_BYTES = 2 * 1024 * 1024 * 1024;
const TIPOS_ACEITOS = ".mp4,.mov,video/mp4,video/quicktime";

interface Envio {
  chave: string;
  nome: string;
  tamanho: number;
  progresso: number;
  estado: "enviando" | "pronto" | "erro";
  caminho: string;
  url?: string;
  erro?: string;
  tarefa?: UploadTask;
}

function ehVideoAceito(f: File) {
  return /\.(mp4|mov)$/i.test(f.name) || f.type === "video/mp4" || f.type === "video/quicktime";
}

/**
 * O formulário recomeça do zero depois de um envio concluído ou quando chega por outra origem
 * (reenvio ou sugestão diferente), mesmo sem sair desta página: só a query muda.
 */
export function FormularioEnvio() {
  const params = useSearchParams();
  const reenvioId = params.get("reenvio") ?? "";
  const sugestaoInicial = params.get("sugestao") ?? "";
  const [rodada, setRodada] = useState(0);
  return (
    <Formulario
      key={`${rodada}|${reenvioId}|${sugestaoInicial}`}
      reenvioId={reenvioId}
      sugestaoInicial={sugestaoInicial}
      aoEnviar={() => setRodada((r) => r + 1)}
    />
  );
}

function Formulario({ reenvioId, sugestaoInicial, aoEnviar }: { reenvioId: string; sugestaoInicial: string; aoEnviar: () => void }) {
  const u = useUsuario();
  const router = useRouter();
  const toast = useToast();
  const confirmar = useConfirmar();
  const entrada = useRef<HTMLInputElement>(null);

  const sugestoes = useSugestoesDoUsuario(u.id);
  const videos = useVideosDoUsuario(u.id);
  // Cada recusado tem um reenvio só; o link antigo de "Enviar novamente" vira um envio comum.
  const jaReenviado = !!reenvioId && videos.dados.some((v) => v.reenvio_de === reenvioId);
  const reenvio = jaReenviado ? undefined : videos.dados.find((v) => v.id === reenvioId && v.status === STATUS.recusado);

  const [tema, setTema] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [sugestaoId, setSugestaoId] = useState(sugestaoInicial);
  const [arquivos, setArquivos] = useState<Envio[]>([]);
  const [tentouEnviar, setTentouEnviar] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [vendoTermo, setVendoTermo] = useState(false);
  const [preenchidoReenvio, setPreenchidoReenvio] = useState(false);
  const enviado = useRef(false);

  // Reenvio: traz tema e observações do vídeo recusado, uma vez, quando ele carrega.
  if (reenvio && !preenchidoReenvio) {
    setPreenchidoReenvio(true);
    setTema(reenvio.tema);
    setObservacoes(reenvio.observacoes);
  }

  const sugestaoEscolhida = sugestoes.dados.find((s) => s.id === sugestaoId);
  if (sugestaoEscolhida && !tema && !preenchidoReenvio) {
    setPreenchidoReenvio(true);
    setTema(sugestaoEscolhida.titulo);
  }

  const prontos = arquivos.filter((a) => a.estado === "pronto");
  const enviando = arquivos.some((a) => a.estado === "enviando");
  const erroTema = tentouEnviar && !tema.trim() ? "Informe o tema do vídeo." : null;

  // Avisa antes de sair com arquivos já subidos e o vídeo ainda não enviado.
  useEffect(() => {
    if (arquivos.length === 0) return;
    const aviso = (e: BeforeUnloadEvent) => {
      if (!enviado.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [arquivos.length]);

  function atualizar(chave: string, mudanca: Partial<Envio>) {
    setArquivos((l) => l.map((a) => (a.chave === chave ? { ...a, ...mudanca } : a)));
  }

  function escolher(lista: FileList | null) {
    if (!lista) return;
    const livres = MAX_ARQUIVOS - arquivos.length;
    const escolhidos = Array.from(lista);
    if (escolhidos.length > livres) toast.alerta(`Cada vídeo aceita até ${MAX_ARQUIVOS} arquivos. Só os ${livres} primeiros foram adicionados.`);
    for (const f of escolhidos.slice(0, Math.max(0, livres))) {
      if (!ehVideoAceito(f)) {
        toast.alerta(`"${f.name}" não é MP4 nem MOV.`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        toast.alerta(`"${f.name}" tem ${tamanhoArquivo(f.size)}. O limite é ${tamanhoArquivo(MAX_BYTES)} por arquivo.`);
        continue;
      }
      const { tarefa, caminho } = subirArquivo(u.id, "uploads", f);
      const chave = caminho;
      setArquivos((l) => [...l, { chave, nome: f.name, tamanho: f.size, progresso: 0, estado: "enviando", caminho, tarefa }]);
      tarefa.on(
        "state_changed",
        (s) => atualizar(chave, { progresso: s.totalBytes ? s.bytesTransferred / s.totalBytes : 0 }),
        (e) => {
          if ((e as { code?: string }).code === "storage/canceled") {
            setArquivos((l) => l.filter((a) => a.chave !== chave));
          } else {
            atualizar(chave, { estado: "erro", erro: mensagemDeErro(e), tarefa: undefined });
          }
        },
        async () => {
          try {
            atualizar(chave, { estado: "pronto", progresso: 1, url: await urlDoArquivo(caminho), tarefa: undefined });
          } catch (e) {
            atualizar(chave, { estado: "erro", erro: mensagemDeErro(e), tarefa: undefined });
          }
        },
      );
    }
    if (entrada.current) entrada.current.value = "";
  }

  async function remover(a: Envio) {
    if (a.estado === "enviando") {
      a.tarefa?.cancel();
      return;
    }
    if (a.estado === "pronto") {
      const ok = await confirmar({ titulo: "Remover arquivo", texto: `Remover "${a.nome}" deste envio? O arquivo é apagado.`, botao: "Remover", perigo: true });
      if (!ok) return;
      try {
        await apagarArquivo(a.caminho);
      } catch (e) {
        toast.erro(e);
        return;
      }
    }
    setArquivos((l) => l.filter((x) => x.chave !== a.chave));
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setTentouEnviar(true);
    if (!tema.trim() || prontos.length === 0 || enviando) return;
    setGravando(true);
    try {
      const brutos: ArquivoBruto[] = prontos.map((a) => ({ url: a.url!, caminho: a.caminho, nome: a.nome, tamanho: a.tamanho }));
      const id = await enviarVideo({
        uid: u.id,
        tema,
        observacoes,
        arquivos: brutos,
        reenvioDe: reenvio?.id,
        sugestao: sugestaoEscolhida?.ref ?? null,
      });
      enviado.current = true;
      if (sugestaoEscolhida && !sugestaoEscolhida.feito) {
        await marcarSugestao(sugestaoEscolhida.ref, true).catch(() =>
          toast.alerta("O vídeo foi enviado, mas não deu para marcar a sugestão como gravada. Marque na página inicial."),
        );
      }
      toast.sucesso("Vídeo enviado. Ele aparece como Pendente até a aprovação.");
      aoEnviar();
      router.push(`/parceiro/historico?video=${id}`);
    } catch (err) {
      toast.erro(err);
      setGravando(false);
    }
  }

  return (
    <>
      <CabecalhoPagina titulo={reenvio ? "Reenviar vídeo" : "Enviar vídeo"} subtitulo="Os arquivos sobem assim que você escolhe. Depois, envie para aprovação." />

      <form onSubmit={enviar} className="grid gap-6 lg:grid-cols-[2fr_1fr]" noValidate>
        <div className="flex flex-col gap-6">
          {jaReenviado && (
            <Aviso tipo="alerta" titulo="Esse vídeo já foi reenviado">
              O reenvio está em <strong>Meus vídeos</strong>. Este formulário faz um envio novo.
            </Aviso>
          )}
          {reenvio && (
            <Aviso tipo="info" titulo={`Reenvio de "${reenvio.tema}"`}>
              <span className="block">Motivo da recusa: {reenvio.motivo_recusa || "não registrado"}</span>
              <span className="block">Ajuste o que for preciso e envie os arquivos novos.</span>
            </Aviso>
          )}
          <Cartao>
            <TituloCartao>Sobre o vídeo</TituloCartao>
            <div className="flex flex-col gap-4">
              {sugestoes.dados.some((s) => !s.feito || s.id === sugestaoId) && (
                <Campo rotulo="Pauta sugerida (opcional)" ajuda="Ligue o envio a uma sugestão da equipe Tecnomotor.">
                  {(id, desc) => (
                    <Selecao id={id} aria-describedby={desc} value={sugestaoId} onChange={(e) => setSugestaoId(e.target.value)}>
                      <option value="">Nenhuma</option>
                      {sugestoes.dados
                        .filter((s) => !s.feito || s.id === sugestaoId)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.titulo}
                          </option>
                        ))}
                    </Selecao>
                  )}
                </Campo>
              )}
              <Campo rotulo="Tema" obrigatorio erro={erroTema}>
                {(id, desc) => (
                  <Entrada
                    id={id}
                    aria-describedby={desc}
                    aria-invalid={!!erroTema}
                    value={tema}
                    onChange={(e) => setTema(e.target.value)}
                    maxLength={120}
                    placeholder="Ex.: Diagnóstico de bico injetor com o Rasther 4"
                  />
                )}
              </Campo>
              <Campo rotulo="Observações" ajuda="Conte o que a equipe de edição precisa saber.">
                {(id, desc) => <AreaTexto id={id} aria-describedby={desc} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} maxLength={2000} />}
              </Campo>
            </div>
          </Cartao>

          <Cartao>
            <TituloCartao
              acao={
                <span className="text-sm text-tm-text-secondary">
                  {arquivos.length} de {MAX_ARQUIVOS}
                </span>
              }
            >
              Arquivos do vídeo
            </TituloCartao>
            <button
              type="button"
              onClick={() => entrada.current?.click()}
              disabled={arquivos.length >= MAX_ARQUIVOS}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                escolher(e.dataTransfer.files);
              }}
              className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-tm-surface-variant p-6 text-center hover:border-tm-primary hover:bg-tm-primary-soft disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload aria-hidden className="size-8 text-tm-primary" />
              <span className="text-sm font-medium">Clique ou arraste os arquivos aqui</span>
              <span className="text-xs text-tm-text-secondary">MP4 ou MOV · até {MAX_ARQUIVOS} arquivos do mesmo vídeo · até {tamanhoArquivo(MAX_BYTES)} cada</span>
            </button>
            <input ref={entrada} type="file" accept={TIPOS_ACEITOS} multiple hidden onChange={(e) => escolher(e.target.files)} />

            {tentouEnviar && prontos.length === 0 && !enviando && (
              <p className="mt-2 text-xs text-tm-red">Adicione pelo menos um arquivo.</p>
            )}

            {arquivos.length > 0 && (
              <ul className="mt-4 flex flex-col gap-2">
                {arquivos.map((a) => (
                  <li key={a.chave} className="rounded-lg border border-tm-surface-variant p-3">
                    <div className="flex items-center gap-3">
                      {a.estado === "pronto" ? (
                        <IconeSeveridade tipo="sucesso" className="size-5 shrink-0" />
                      ) : a.estado === "erro" ? (
                        <IconeSeveridade tipo="erro" className="size-5 shrink-0" />
                      ) : (
                        <FileVideo aria-hidden className="size-5 shrink-0 text-tm-primary" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{a.nome}</p>
                        <p className="text-xs text-tm-text-secondary">
                          {tamanhoArquivo(a.tamanho)} ·{" "}
                          {a.estado === "pronto" ? "Pronto" : a.estado === "erro" ? `Falhou: ${a.erro}` : `Enviando ${Math.round(a.progresso * 100)}%`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remover(a)}
                        className="rounded p-1 text-tm-text-secondary hover:bg-tm-red-soft hover:text-tm-red"
                        aria-label={a.estado === "enviando" ? `Cancelar envio de ${a.nome}` : `Remover ${a.nome}`}
                      >
                        {a.estado === "enviando" ? <X className="size-4" /> : <Trash2 className="size-4" />}
                      </button>
                    </div>
                    {a.estado === "enviando" && (
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-tm-background-gray" aria-hidden>
                        <div className="h-full bg-tm-primary transition-all" style={{ width: `${Math.round(a.progresso * 100)}%` }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>

        <div className="flex flex-col gap-6">
          <Cartao className="lg:sticky lg:top-6">
            <TituloCartao>Enviar para aprovação</TituloCartao>
            <ul className="mb-4 flex flex-col gap-1 text-sm">
              <li>Tema: {tema.trim() ? "preenchido" : "falta preencher"}</li>
              <li>
                Arquivos prontos: {prontos.length}
                {enviando ? " (aguarde os que estão subindo)" : ""}
              </li>
            </ul>
            <Botao type="submit" className="w-full" carregando={gravando} disabled={enviando} icone={<Send className="size-4" />}>
              Enviar vídeo
            </Botao>
            <p className="mt-3 text-xs text-tm-text-secondary">
              Ao enviar, você confirma o{" "}
              <button type="button" className="text-tm-primary underline" onClick={() => setVendoTermo(true)}>
                termo de uso de imagem
              </button>{" "}
              que aceitou.
            </p>
          </Cartao>
          <Cartao>
            <TituloCartao icone={<CircleHelp aria-hidden className="size-5 text-tm-primary" />}>Dúvidas</TituloCartao>
            <ul className="flex list-inside list-disc flex-col gap-2 text-sm text-tm-text-secondary">
              <li>Mande até {MAX_ARQUIVOS} arquivos do mesmo vídeo (tomadas diferentes, por exemplo).</li>
              <li>Formatos aceitos: MP4 e MOV.</li>
              <li>Rede, categoria e data de publicação são definidas pela equipe de edição.</li>
              <li>Vídeos recusados podem ser reenviados pela página Meus vídeos.</li>
            </ul>
          </Cartao>
        </div>
      </form>

      <Dialogo aberto={vendoTermo} aoFechar={() => setVendoTermo(false)} titulo="Termo de autorização de uso de imagem" largura="lg">
        <p className="text-sm whitespace-pre-line">{TEXTO_TERMO}</p>
      </Dialogo>
    </>
  );
}
