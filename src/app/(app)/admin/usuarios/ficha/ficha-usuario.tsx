"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { doc } from "firebase/firestore";
import { ArrowLeft, ExternalLink, FileUp, KeyRound, Lightbulb, MessageCircle, Plus, Save, Trash2 } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { CamposUsuario } from "@/components/campos-usuario";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { GraficoMensal } from "@/components/grafico-mensal";
import { MetaMensal } from "@/components/meta-mensal";
import { BlocoCupons, BlocoDeveres, BlocoProdutos, BlocoReceitas, BlocoRedes } from "@/components/relatorio";
import { SeloEtapa } from "@/components/etapas";
import { SubirFoto } from "@/components/subir-foto";
import { Aviso, IconeSeveridade } from "@/components/ui/aviso";
import { Abas, AreaTexto, Avatar, Botao, Campo, Carregando, Cartao, classeBotao, Entrada, TituloCartao, Vazio } from "@/components/ui/base";
import { useConfirmar } from "@/components/ui/dialogo";
import { useToast } from "@/components/ui/toast";
import {
  apagar,
  apagarArquivo,
  criarSugestao,
  definirContrato,
  enviarRedefinicaoSenha,
  salvarFicha,
  subirArquivo,
  urlDoArquivo,
  type CamposFicha,
} from "@/lib/acoes";
import { useSugestoesDoUsuario, useVideosDoUsuario } from "@/lib/consultas";
import { COL, convUsuario } from "@/lib/db";
import { firebase } from "@/lib/firebase";
import { data, dataHora, linkWhatsApp, nomeExibicao, ultimoAcesso } from "@/lib/formato";
import { useDocumento } from "@/lib/hooks";
import { enviadosPorMes, temMeta } from "@/lib/metas";
import { papel, termoAceito } from "@/lib/papeis";
import type { Usuario } from "@/lib/tipos";

type Aba = "dados" | "videos" | "relatorio" | "sugestoes";

function camposDe(u: Usuario): CamposFicha {
  return {
    display_name: u.display_name,
    phone_number: u.phone_number,
    nivel_acesso: u.nivel_acesso,
    observacao: u.observacao,
    meta: Math.max(0, u.meta),
    contrato: u.contrato,
    status: u.status,
    especialidades: u.especialidades,
    tipo_user: u.tipo_user,
    regiaoAtuacao: u.regiaoAtuacao,
  };
}

function Info({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-tm-text-secondary">{rotulo}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** Contrato em PDF na pasta do parceiro. Cancelar a escolha não grava nada (corrige B-I8). */
function Contrato({ u }: { u: Usuario }) {
  const toast = useToast();
  const confirmar = useConfirmar();
  const entrada = useRef<HTMLInputElement>(null);
  const [progresso, setProgresso] = useState<number | null>(null);

  function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    if (arquivo.type !== "application/pdf" && !/\.pdf$/i.test(arquivo.name)) return toast.alerta("O contrato precisa ser um PDF.");
    const { tarefa, caminho } = subirArquivo(u.id, "contrato", arquivo);
    setProgresso(0);
    tarefa.on(
      "state_changed",
      (s) => setProgresso(s.bytesTransferred / s.totalBytes),
      (e) => {
        setProgresso(null);
        toast.erro(e);
      },
      async () => {
        try {
          const anterior = u.arquivo_contrato;
          await definirContrato(u, await urlDoArquivo(caminho));
          if (anterior) await apagarArquivo(anterior).catch(() => undefined);
          toast.sucesso("Contrato anexado.");
        } catch (e) {
          toast.erro(e);
        } finally {
          setProgresso(null);
        }
      },
    );
  }

  async function remover() {
    const ok = await confirmar({ titulo: "Remover contrato", texto: "O PDF é apagado do Storage e sai da ficha. Não dá para desfazer.", botao: "Remover", perigo: true });
    if (!ok) return;
    try {
      await apagarArquivo(u.arquivo_contrato);
      await definirContrato(u, "");
      toast.sucesso("Contrato removido.");
    } catch (e) {
      toast.erro(e);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {u.arquivo_contrato ? (
        <>
          <a href={u.arquivo_contrato} target="_blank" rel="noreferrer" className={classeBotao("secundario", "p")}>
            <ExternalLink aria-hidden className="size-4" /> Ver PDF
          </a>
          <Botao tamanho="p" variante="secundario" icone={<FileUp className="size-4" />} onClick={() => entrada.current?.click()} carregando={progresso !== null}>
            Substituir
          </Botao>
          <Botao tamanho="p" variante="fantasma" className="text-tm-red" icone={<Trash2 className="size-4" />} onClick={remover}>
            Remover
          </Botao>
        </>
      ) : (
        <Botao tamanho="p" variante="secundario" icone={<FileUp className="size-4" />} onClick={() => entrada.current?.click()} carregando={progresso !== null}>
          {progresso !== null ? `Enviando ${Math.round(progresso * 100)}%` : "Anexar PDF"}
        </Botao>
      )}
      <input ref={entrada} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => escolher(e.target.files?.[0])} />
    </div>
  );
}

function AbaDados({ u }: { u: Usuario }) {
  const eu = useUsuario();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [campos, setCampos] = useState<CamposFicha>(() => camposDe(u));
  const [foto, setFoto] = useState(u.photo_url);
  const [gravando, setGravando] = useState(false);
  const souEu = u.id === eu.id;

  const whats = linkWhatsApp(u.phone_number, `Olá, ${nomeExibicao(u).split(" ")[0]}, tudo bem?`);

  async function salvar() {
    if (!campos.display_name.trim()) return toast.alerta("Informe o nome.");
    if (souEu && (!campos.status || campos.nivel_acesso !== u.nivel_acesso)) {
      return toast.alerta("Você não pode desativar nem mudar o perfil da sua própria conta. Peça a outro administrador.");
    }
    if (u.status && !campos.status) {
      const ok = await confirmar({
        titulo: "Desativar conta",
        texto: `${nomeExibicao(u)} não vai mais conseguir entrar. Os vídeos e dados continuam guardados e a conta pode ser reativada.`,
        botao: "Desativar",
        perigo: true,
      });
      if (!ok) return;
    }
    setGravando(true);
    try {
      await salvarFicha(u, { ...campos, photo_url: foto });
      toast.sucesso("Ficha salva.");
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  async function mandarLinkSenha() {
    if (!(await confirmar({ titulo: "Enviar link de senha", texto: `Mandar para ${u.email} um link para criar uma senha nova?`, botao: "Enviar" }))) return;
    try {
      await enviarRedefinicaoSenha(u.email);
      toast.sucesso(`Link enviado para ${u.email}.`);
    } catch (e) {
      toast.erro(e);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <Cartao>
        <TituloCartao>Dados do usuário</TituloCartao>
        <div className="flex flex-col gap-4">
          <SubirFoto uidDono={u.id} url={foto} nome={campos.display_name || u.email} aoSubir={setFoto} />
          <Campo rotulo="E-mail de acesso" ajuda="Trocar o e-mail de login exige o Firebase Console (Authentication); aqui ele só é exibido.">
            {(id, desc) => <Entrada id={id} aria-describedby={desc} value={u.email} disabled />}
          </Campo>
          <CamposUsuario valor={campos} aoMudar={setCampos} />
          {souEu && <Aviso tipo="info" titulo="Esta é a sua conta: perfil e situação não podem ser alterados por você." />}
          <div>
            <Botao onClick={salvar} carregando={gravando} icone={<Save className="size-4" />}>
              Salvar alterações
            </Botao>
          </div>
        </div>
      </Cartao>

      <div className="flex flex-col gap-6">
        <Cartao>
          <TituloCartao>Informações</TituloCartao>
          <dl className="flex flex-col gap-3">
            <Info rotulo="Último acesso">{ultimoAcesso(u.ultimo_login)}</Info>
            <Info rotulo="Conta criada em">{data(u.created_time)}</Info>
            <Info rotulo="Termo de imagem">
              <span className="inline-flex items-center gap-1">
                <IconeSeveridade tipo={termoAceito(u) ? "sucesso" : "alerta"} className="size-4" />
                {termoAceito(u) ? `Aceito${u.data_aceite_termo ? ` em ${dataHora(u.data_aceite_termo)}` : " (sem data registrada)"}` : "Não aceito"}
              </span>
            </Info>
            <Info rotulo="Contrato">{u.contrato}</Info>
          </dl>
          <div className="mt-4">
            <Contrato u={u} />
          </div>
        </Cartao>
        <Cartao>
          <TituloCartao>Contato e acesso</TituloCartao>
          <div className="flex flex-col gap-2">
            {whats ? (
              <a href={whats} target="_blank" rel="noreferrer" className={classeBotao("secundario")}>
                <MessageCircle aria-hidden className="size-4" /> WhatsApp
              </a>
            ) : (
              <p className="text-xs text-tm-text-secondary">Sem telefone válido para WhatsApp.</p>
            )}
            <Botao variante="secundario" icone={<KeyRound className="size-4" />} onClick={mandarLinkSenha}>
              Enviar link de senha
            </Botao>
          </div>
          <p className="mt-3 text-xs text-tm-text-secondary">
            Para tirar o acesso, desmarque &quot;Situação da conta&quot; e salve. A conta não é apagada: vídeos e histórico continuam guardados.
          </p>
        </Cartao>
      </div>
    </div>
  );
}

function AbaVideos({ u }: { u: Usuario }) {
  const videos = useVideosDoUsuario(u.id);
  const [aberto, setAberto] = useState<string | null>(null);
  const video = videos.dados.find((v) => v.id === aberto) ?? null;
  if (videos.carregando) return <Carregando />;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <MetaMensal usuario={u} videos={videos.dados} />
      <Cartao className="lg:col-span-2">
        <TituloCartao>Vídeos que contam para a meta</TituloCartao>
        <GraficoMensal pontos={enviadosPorMes(videos.dados, 12, { soQueContam: true })} meta={temMeta(u) ? u.meta : undefined} />
      </Cartao>
      <Cartao className="lg:col-span-3">
        <TituloCartao>Vídeos ({videos.dados.length})</TituloCartao>
        {videos.dados.length === 0 ? (
          <Vazio titulo="Nenhum vídeo enviado" />
        ) : (
          <ul className="flex flex-col divide-y divide-tm-background-gray">
            {videos.dados.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => setAberto(v.id)} className="flex w-full items-center justify-between gap-3 py-2 text-left hover:bg-tm-background-gray">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{v.tema || "Sem tema"}</span>
                    <span className="text-xs text-tm-text-secondary">{data(v.data_envio)}</span>
                  </span>
                  <SeloEtapa video={v} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
      <DialogoVideoAdmin video={video} dono={u} aoFechar={() => setAberto(null)} />
    </div>
  );
}

/** F16: o admin cria e apaga pautas; o parceiro marca como gravada. */
function AbaSugestoes({ u }: { u: Usuario }) {
  const eu = useUsuario();
  const toast = useToast();
  const confirmar = useConfirmar();
  const sugestoes = useSugestoesDoUsuario(u.id);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [gravando, setGravando] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim()) return;
    setGravando(true);
    try {
      await criarSugestao(u.ref, eu.id, titulo, descricao);
      setTitulo("");
      setDescricao("");
      toast.sucesso("Sugestão enviada ao parceiro.");
    } catch (err) {
      toast.erro(err);
    } finally {
      setGravando(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
      <Cartao>
        <TituloCartao icone={<Lightbulb aria-hidden className="size-5 text-tm-primary" />}>Nova sugestão</TituloCartao>
        <form onSubmit={criar} className="flex flex-col gap-4">
          <Campo rotulo="Título" obrigatorio>
            {(id) => <Entrada id={id} value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} />}
          </Campo>
          <Campo rotulo="Descrição">{(id) => <AreaTexto id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          <div>
            <Botao type="submit" carregando={gravando} disabled={!titulo.trim()} icone={<Plus className="size-4" />}>
              Enviar sugestão
            </Botao>
          </div>
        </form>
      </Cartao>
      <Cartao>
        <TituloCartao>Sugestões enviadas ({sugestoes.dados.length})</TituloCartao>
        {sugestoes.carregando ? (
          <Carregando />
        ) : sugestoes.dados.length === 0 ? (
          <Vazio titulo="Nenhuma sugestão enviada" />
        ) : (
          <ul className="flex flex-col gap-2">
            {sugestoes.dados.map((s) => (
              <li key={s.id} className="flex items-start gap-3 rounded-lg border border-tm-surface-variant p-3">
                <IconeSeveridade tipo={s.feito ? "sucesso" : "info"} className="mt-0.5 size-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{s.titulo}</p>
                  {s.descricao && <p className="text-xs whitespace-pre-line text-tm-text-secondary">{s.descricao}</p>}
                  <p className="mt-1 text-xs text-tm-text-secondary">
                    {s.feito ? "Gravada pelo parceiro" : "Aguardando o parceiro"} · enviada em {data(s.criado_em)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Excluir sugestão ${s.titulo}`}
                  className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                  onClick={async () => {
                    if (!(await confirmar({ titulo: "Excluir sugestão", texto: `Excluir "${s.titulo}"? O parceiro deixa de ver.`, botao: "Excluir", perigo: true }))) return;
                    try {
                      await apagar(s.ref);
                      toast.sucesso("Sugestão excluída.");
                    } catch (e) {
                      toast.erro(e);
                    }
                  }}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  );
}

/** F11 e F12: ficha do usuário com abas. */
export function FichaUsuario() {
  const id = useSearchParams().get("id") ?? "";
  const usuario = useDocumento(id ? `User/${id}` : null, () => doc(firebase().db, COL.user, id).withConverter(convUsuario));
  const [aba, setAba] = useState<Aba>("dados");

  const voltar = (
    <Link href="/admin/usuarios" className="mb-4 inline-flex items-center gap-1 text-sm text-tm-primary hover:underline">
      <ArrowLeft aria-hidden className="size-4" /> Usuários
    </Link>
  );

  if (usuario.carregando) return <Carregando />;
  if (usuario.erro) return <>{voltar}<Aviso tipo="erro" titulo="Não foi possível abrir a ficha" /></>;
  const u = usuario.dados;
  if (!u) return <>{voltar}<Aviso tipo="alerta" titulo="Usuário não encontrado">O cadastro pode ter sido apagado.</Aviso></>;

  const ehParceiro = ["Usuário", "Teste", "Possível parceiro"].includes(papel(u));
  const abas: { id: Aba; rotulo: string }[] = [
    { id: "dados", rotulo: "Dados" },
    { id: "videos", rotulo: "Vídeos e metas" },
    ...(ehParceiro
      ? [
          { id: "relatorio" as const, rotulo: "Relatório" },
          { id: "sugestoes" as const, rotulo: "Sugestões" },
        ]
      : []),
  ];

  return (
    <>
      {voltar}
      <header className="mb-6 flex flex-wrap items-center gap-4">
        <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={56} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-medium text-tm-navy">{nomeExibicao(u)}</h1>
          <p className="text-sm text-tm-text-secondary">
            {papel(u)} · {u.email}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-sm">
          <IconeSeveridade tipo={u.status ? "sucesso" : "alerta"} className="size-4" />
          {u.status ? "Conta ativa" : "Conta desativada"}
        </span>
      </header>
      <Abas abas={abas} ativa={aba} aoMudar={setAba} />
      {aba === "dados" && <AbaDados key={u.id} u={u} />}
      {aba === "videos" && <AbaVideos u={u} />}
      {aba === "relatorio" && (
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <BlocoProdutos usuario={u} editavel />
          <BlocoRedes usuario={u} editavel />
          <BlocoReceitas usuario={u} editavel />
          <BlocoDeveres usuario={u} editavel />
          <div className="lg:col-span-2">
            <BlocoCupons usuario={u} editavel />
          </div>
        </div>
      )}
      {aba === "sugestoes" && <AbaSugestoes u={u} />}
    </>
  );
}
