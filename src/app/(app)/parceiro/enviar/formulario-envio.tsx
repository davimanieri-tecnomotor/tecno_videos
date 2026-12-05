"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { UploadTask } from "firebase/storage";
import { clsx } from "clsx";
import { Circle, FileVideo, LoaderCircle, Send, Trash2, Upload, X } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { IconeSeveridade, Aviso } from "@/components/ui/aviso";
import { AreaTexto, Botao, BotaoIcone, Campo, Entrada, Selecao, TituloPagina } from "@/components/ui/base";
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
  const campoTema = useRef<HTMLInputElement>(null);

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
    // O botão fica fixo embaixo; leva a pessoa até o que falta.
    if (!tema.trim()) {
      campoTema.current?.focus();
      return;
    }
    if (prontos.length === 0) {
      document.getElementById("arquivos")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (enviando) return;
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
          toast.alerta("O vídeo foi enviado, mas não deu para marcar a sugestão como gravada. Marque como gravada no Início."),
        );
      }
      toast.sucesso("Vídeo enviado. Agora ele está Em análise.");
      aoEnviar();
      router.push(`/parceiro/historico?video=${id}`);
    } catch (err) {
      toast.erro(err);
      setGravando(false);
    }
  }

  const prontosTexto = prontos.length === 1 ? "1 arquivo pronto" : `${prontos.length} arquivos prontos`;

  return (
    <>
      <TituloPagina titulo={reenvio ? "Reenviar vídeo" : "Enviar vídeo"} />

      <form onSubmit={enviar} className="flex flex-col gap-9" noValidate>
        {jaReenviado && (
          <Aviso tipo="alerta" titulo="Esse vídeo já foi reenviado">
            O reenvio está na aba Vídeos. Este formulário faz um envio novo.
          </Aviso>
        )}
        {reenvio && (
          <Aviso tipo="erro" titulo={`"${reenvio.tema || "Sem tema"}" foi recusado`}>
            <span className="block">Por quê: {reenvio.motivo_recusa || "não registrado"}</span>
            <span className="mt-1 block">Ajuste o que for preciso e envie os arquivos novos.</span>
          </Aviso>
        )}

        <Passo n={1} titulo="Sobre o vídeo">
          <div className="flex flex-col gap-5">
            {sugestoes.dados.some((s) => !s.feito || s.id === sugestaoId) && (
              <Campo rotulo="Pauta sugerida (opcional)" ajuda="Ligue o envio a uma pauta da equipe Tecnomotor.">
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
                  ref={campoTema}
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
            <Campo rotulo="Observações" ajuda="O que a equipe de edição precisa saber.">
              {(id, desc) => <AreaTexto id={id} aria-describedby={desc} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} maxLength={2000} />}
            </Campo>
          </div>
        </Passo>

        <Passo
          n={2}
          titulo="Arquivos"
          id="arquivos"
          extra={
            <span className="font-cond text-sm leading-none font-bold text-tm-text-secondary tabular-nums">
              {arquivos.length} de {MAX_ARQUIVOS}
            </span>
          }
        >
          <button
            type="button"
            onClick={() => entrada.current?.click()}
            disabled={arquivos.length >= MAX_ARQUIVOS}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              escolher(e.dataTransfer.files);
            }}
            className={clsx(
              "flex w-full flex-col items-center gap-2 rounded-l-m border-2 border-dashed px-4 py-7 text-center hover:border-tm-primary hover:bg-tm-background-gray disabled:cursor-not-allowed disabled:opacity-50",
              tentouEnviar && prontos.length === 0 && !enviando ? "border-tm-red" : "border-tm-neutral",
            )}
          >
            <Upload aria-hidden className="size-7 text-tm-primary" />
            <span className="font-cond text-[15px] leading-none font-semibold tracking-[0.04em] text-tm-black uppercase">Escolher os arquivos do vídeo</span>
            <span className="text-[13px] text-tm-text-secondary">
              MP4 ou MOV · até {MAX_ARQUIVOS} arquivos · até {tamanhoArquivo(MAX_BYTES)} cada
              <span className="hidden pointer-fine:inline"> · ou arraste para cá</span>
            </span>
          </button>
          <input ref={entrada} type="file" accept={TIPOS_ACEITOS} multiple hidden onChange={(e) => escolher(e.target.files)} />

          {tentouEnviar && prontos.length === 0 && !enviando && <p className="mt-2 text-[13px] text-tm-red">Adicione pelo menos um arquivo.</p>}

          {arquivos.length > 0 && (
            <ul className="mt-3 flex flex-col">
              {arquivos.map((a) => (
                <li key={a.chave} className="border-b border-tm-surface-variant py-3 last:border-b-0">
                  <div className="flex items-center gap-3">
                    {a.estado === "pronto" ? (
                      <IconeSeveridade tipo="sucesso" className="size-5 shrink-0" />
                    ) : a.estado === "erro" ? (
                      <IconeSeveridade tipo="erro" className="size-5 shrink-0" />
                    ) : (
                      <FileVideo aria-hidden className="size-5 shrink-0 text-tm-primary" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-medium text-tm-black">{a.nome}</p>
                      <p className={clsx("text-[13px]", a.estado === "erro" ? "text-tm-red" : "text-tm-text-secondary")}>
                        {tamanhoArquivo(a.tamanho)} ·{" "}
                        {a.estado === "pronto" ? "Pronto" : a.estado === "erro" ? `Falhou: ${a.erro}` : `Subindo ${Math.round(a.progresso * 100)}%`}
                      </p>
                    </div>
                    <BotaoIcone
                      rotulo={a.estado === "enviando" ? `Cancelar envio de ${a.nome}` : `Remover ${a.nome}`}
                      perigo={a.estado !== "enviando"}
                      onClick={() => remover(a)}
                    >
                      {a.estado === "enviando" ? <X /> : <Trash2 />}
                    </BotaoIcone>
                  </div>
                  {a.estado === "enviando" && (
                    <div className="mt-2 ml-8 h-1 bg-tm-surface-variant" aria-hidden>
                      <div className="h-full bg-tm-primary transition-all" style={{ width: `${Math.round(a.progresso * 100)}%` }} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Passo>

        <Passo n={3} titulo="Conferir e enviar">
          <ul className="flex flex-col gap-2.5 text-[15px] text-tm-text">
            <ItemConferencia ok={!!tema.trim()}>{tema.trim() ? "Tema preenchido" : "Falta o tema"}</ItemConferencia>
            <ItemConferencia ok={prontos.length > 0 && !enviando} carregando={enviando}>
              {enviando ? `${prontosTexto}; aguarde os que estão subindo` : prontos.length > 0 ? prontosTexto : "Falta pelo menos um arquivo"}
            </ItemConferencia>
          </ul>
          <p className="mt-4 text-[13px] text-tm-text-secondary">
            Depois de enviado, o vídeo fica <b className="font-medium text-tm-text">Em análise</b> até a Tecnomotor aprovar ou recusar. Ao enviar, você confirma o{" "}
            <button type="button" className="text-tm-primary underline" onClick={() => setVendoTermo(true)}>
              termo de uso de imagem
            </button>{" "}
            que aceitou.
          </p>
          <details className="mt-4 text-[13px] text-tm-text-secondary">
            <summary className="cursor-pointer py-1 font-cond font-semibold tracking-[0.05em] text-tm-primary uppercase">Dúvidas</summary>
            <ul className="mt-2 flex list-inside list-disc flex-col gap-1.5">
              <li>Mande até {MAX_ARQUIVOS} arquivos do mesmo vídeo (tomadas diferentes, por exemplo).</li>
              <li>Formatos aceitos: MP4 e MOV.</li>
              <li>Rede, categoria e data de publicação são definidas pela equipe de edição.</li>
              <li>Vídeo recusado pode ser reenviado pela aba Vídeos.</li>
            </ul>
          </details>
        </Passo>

        {/* Fixo acima das abas: o botão fica à mão em qualquer ponto do formulário. */}
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 -mx-5 -mt-3 border-t border-tm-surface-variant bg-white px-5 py-3">
          <Botao type="submit" className="w-full" carregando={gravando} disabled={enviando} icone={<Send />}>
            {enviando ? "Aguarde os arquivos subirem" : "Enviar para aprovação"}
          </Botao>
        </div>
      </form>

      <Dialogo aberto={vendoTermo} aoFechar={() => setVendoTermo(false)} titulo="Termo de autorização de uso de imagem" largura="lg">
        <p className="text-sm whitespace-pre-line">{TEXTO_TERMO}</p>
      </Dialogo>
    </>
  );
}

/** Bloco numerado do formulário: número num paralelogramo grafite, título e régua. */
function Passo({ n, titulo, extra, id, children }: { n: number; titulo: string; extra?: React.ReactNode; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={titulo} className="scroll-mt-6">
      <div className="mb-4 flex items-center gap-3">
        <span aria-hidden className="inclinado ml-2 flex h-7 w-8 shrink-0 items-center justify-center bg-tm-graphite">
          <span className="desinclinado font-cond text-base leading-none font-bold text-white">{n}</span>
        </span>
        <h2 className="font-cond text-sm leading-none font-bold tracking-[0.08em] whitespace-nowrap text-tm-black uppercase">{titulo}</h2>
        <span aria-hidden className="h-px flex-1 bg-tm-surface-variant" />
        {extra}
      </div>
      {children}
    </section>
  );
}

function ItemConferencia({ ok, carregando, children }: { ok: boolean; carregando?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      {carregando ? (
        <LoaderCircle aria-hidden className="size-5 shrink-0 animate-spin text-tm-primary" />
      ) : ok ? (
        <IconeSeveridade tipo="sucesso" className="size-5 shrink-0" />
      ) : (
        <Circle aria-hidden className="size-5 shrink-0 text-tm-neutral" />
      )}
      {children}
    </li>
  );
}
