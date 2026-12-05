"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { doc } from "firebase/firestore";
import { clsx } from "clsx";
import { ArrowLeft, Ban, CircleCheck, Clock, ExternalLink, FileUp, KeyRound, MessageCircle, Plus, Save, Trash2, TriangleAlert, UserRound } from "lucide-react";
import { useUsuario } from "@/components/auth-provider";
import { CamposUsuario } from "@/components/campos-usuario";
import { DialogoVideoAdmin } from "@/components/dialogo-video-admin";
import { GraficoMensal } from "@/components/grafico-mensal";
import { BlocoCupons, BlocoDeveres, BlocoProdutos, BlocoReceitas, BlocoRedes } from "@/components/relatorio";
import { DiasNaEtapa, SeloEtapa } from "@/components/etapas";
import { SubirFoto } from "@/components/subir-foto";
import { Aviso } from "@/components/ui/aviso";
import { Abas, AreaTexto, Avatar, Botao, BotaoIcone, Campo, Carregando, classeBotao, classeLink, Entrada, Linha, Linhas, Secao, Segmentos, Vazio } from "@/components/ui/base";
import { Tabela } from "@/components/ui/tabela";
import { Tag } from "@/components/ui/tag";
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
import { useSugestoesDoUsuario, useTodosUsuarios, useVideosDoUsuario } from "@/lib/consultas";
import { COL, convUsuario } from "@/lib/db";
import { firebase } from "@/lib/firebase";
import { desdeQuando } from "@/lib/etapas";
import { data, dataCurta, dataHora, linkWhatsApp, mesAno, mesAnoInicio, nomeExibicao, ultimoAcesso } from "@/lib/formato";
import { useDocumento } from "@/lib/hooks";
import { enviadosPorMes, mesesAbaixoDaMeta, metasDosMeses, progressoDoMes, temMeta } from "@/lib/metas";
import { papel, termoAceito } from "@/lib/papeis";
import type { Usuario, Video } from "@/lib/tipos";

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

/** Linha de dado: rótulo técnico à esquerda, valor à direita, com divisória. */
function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <>
      <dt className="rotulo border-b border-tm-surface-variant pt-[15px] pb-3 pr-5 text-tm-text-secondary">{rotulo}</dt>
      <dd className="border-b border-tm-surface-variant py-3 text-[15px] text-tm-black">{children}</dd>
    </>
  );
}

const perfil = (u: Usuario) => (papel(u) === "Usuário" ? "Parceiro" : papel(u));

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
            <ExternalLink aria-hidden /> Ver PDF
          </a>
          <Botao tamanho="p" variante="secundario" icone={<FileUp />} onClick={() => entrada.current?.click()} carregando={progresso !== null}>
            Substituir
          </Botao>
          <Botao tamanho="p" variante="fantasma" className="text-tm-red!" icone={<Trash2 />} onClick={remover}>
            Remover
          </Botao>
        </>
      ) : (
        <Botao tamanho="p" variante="secundario" icone={<FileUp />} onClick={() => entrada.current?.click()} carregando={progresso !== null}>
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
      await salvarFicha(u, { ...campos, photo_url: foto }, eu.id);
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
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-14">
      <Secao titulo="Dados do usuário">
        <div className="mt-4 flex flex-col gap-5">
          <SubirFoto uidDono={u.id} url={foto} nome={campos.display_name || u.email} aoSubir={setFoto} />
          <Campo rotulo="E-mail de acesso" ajuda="Trocar o e-mail de login exige o Firebase Console (Authentication); aqui ele só é exibido.">
            {(id, desc) => <Entrada id={id} aria-describedby={desc} value={u.email} disabled />}
          </Campo>
          <CamposUsuario valor={campos} aoMudar={setCampos} edicao />
          {souEu && <Aviso tipo="info" titulo="Esta é a sua conta: perfil e situação não podem ser alterados por você." />}
          <div>
            <Botao onClick={salvar} carregando={gravando} icone={<Save />}>
              Salvar alterações
            </Botao>
          </div>
        </div>
      </Secao>

      <div className="flex flex-col gap-9">
        <Secao titulo="Informações">
          <dl className="grid grid-cols-[auto_1fr]">
            <Dado rotulo="Último acesso">{ultimoAcesso(u.ultimo_login)}</Dado>
            <Dado rotulo="Conta criada">{data(u.created_time)}</Dado>
            <Dado rotulo="Termo de imagem">
              {termoAceito(u) ? (
                <span className="flex flex-col items-start gap-1">
                  <Tag tom="verde" icone={CircleCheck}>
                    Aceito
                  </Tag>
                  <span className="text-[13px] text-tm-text-secondary">{u.data_aceite_termo ? `em ${dataHora(u.data_aceite_termo)}` : "sem data registrada"}</span>
                </span>
              ) : (
                <Tag tom="alerta" icone={TriangleAlert}>
                  Não aceito
                </Tag>
              )}
            </Dado>
            <Dado rotulo="Contrato">{u.contrato || "Não informado"}</Dado>
          </dl>
          <div className="mt-4">
            <Contrato u={u} />
          </div>
        </Secao>

        <Secao titulo="Contato e acesso">
          <div className="mt-4 flex flex-wrap gap-2">
            {whats && (
              <a href={whats} target="_blank" rel="noreferrer" className={classeBotao("secundario", "p")}>
                <MessageCircle aria-hidden /> WhatsApp
              </a>
            )}
            <Botao tamanho="p" variante="secundario" icone={<KeyRound />} onClick={mandarLinkSenha}>
              Enviar link de senha
            </Botao>
          </div>
          <p className="mt-3 text-[13px] text-tm-text-secondary">
            {!whats && "Sem telefone válido para WhatsApp. "}
            Para tirar o acesso, desmarque &quot;Situação da conta&quot; e salve. A conta não é apagada: vídeos e histórico continuam guardados.
          </p>
        </Secao>
      </div>
    </div>
  );
}

/** Meta do mês corrente em segmentos e os meses fechados abaixo da meta de cada um (regra em lib/metas.ts). */
function MetaDoMes({ u, videos }: { u: Usuario; videos: Video[] }) {
  const p = progressoDoMes(u, videos);
  const abaixo = mesesAbaixoDaMeta(u, videos);
  const faltam = p.meta - p.enviados;
  return (
    <Secao titulo="Meta do mês">
      {temMeta(u) ? (
        <>
          <p className="mt-4 font-cond text-5xl leading-none font-bold text-tm-black tabular-nums">
            {p.enviados} <span className="text-2xl font-medium text-tm-text-secondary">de {p.meta}</span>
          </p>
          <Segmentos total={p.meta} cheios={p.enviados} rotulo={`${p.enviados} de ${p.meta} vídeos em ${mesAno(p.mes)}`} className="mt-4" />
          <p className="mt-3 text-[15px] text-tm-text">
            {p.atingida ? `Meta de ${mesAno(p.mes)} cumprida.` : `${faltam === 1 ? "Falta 1 vídeo" : `Faltam ${faltam} vídeos`} em ${mesAno(p.mes)}. Recusados não contam.`}
          </p>
        </>
      ) : (
        <Vazio titulo="Sem meta neste mês.">Defina a meta mensal na aba Dados.</Vazio>
      )}
      <p className="rotulo mt-6 mb-1 text-tm-text-secondary">Meses abaixo da meta</p>
      {abaixo.length === 0 ? (
        <p className="py-3 text-[15px] text-tm-text">Nenhum nos últimos 6 meses.</p>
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
      <MudancasDeMeta u={u} />
    </Secao>
  );
}

const textoMeta = (n: number) => (n > 0 ? (n === 1 ? "1 vídeo" : `${n} vídeos`) : "sem meta");

/** Mudanças de meta registradas, da mais recente para a mais antiga (spec 001). */
function MudancasDeMeta({ u }: { u: Usuario }) {
  const usuarios = useTodosUsuarios();
  const lista = [...u.historico_meta].reverse();
  const nome = (uid: string) => {
    const quem = usuarios.dados.find((x) => x.id === uid);
    return quem ? nomeExibicao(quem) : "conta removida";
  };
  const atual = u.meta > 0 ? u.meta : 0;
  // Meta mudada pelo app Flutter, que não registra histórico: vale a partir deste mês (regra 5 da spec 001).
  const mudouFora = lista.length > 0 && lista[0].para !== atual;
  return (
    <>
      <p className="rotulo mt-6 mb-1 text-tm-text-secondary">Mudanças de meta</p>
      {lista.length === 0 ? (
        <p className="py-3 text-[15px] text-tm-text">Nenhuma mudança registrada. A meta atual vale para todos os meses.</p>
      ) : (
        <Linhas>
          {mudouFora && <Linha densa titulo={`Agora: ${textoMeta(atual)}`} detalhe="Mudada fora deste app, sem data registrada. Vale a partir deste mês." />}
          {lista.map((m) => (
            <Linha
              key={`${m.em.getTime()}-${m.para}`}
              densa
              titulo={`${textoMeta(m.de)} → ${textoMeta(m.para)}`}
              detalhe={`${dataHora(m.em)} · ${usuarios.carregando ? "…" : nome(m.por)}`}
            />
          ))}
        </Linhas>
      )}
    </>
  );
}

function AbaVideos({ u }: { u: Usuario }) {
  const videos = useVideosDoUsuario(u.id);
  const [aberto, setAberto] = useState<string | null>(null);
  const video = videos.dados.find((v) => v.id === aberto) ?? null;
  if (videos.carregando) return <Carregando />;
  const lista = [...videos.dados].sort((a, b) => (b.data_envio?.getTime() ?? 0) - (a.data_envio?.getTime() ?? 0));
  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-14">
        <MetaDoMes u={u} videos={videos.dados} />
        <Secao titulo="Vídeos que contam para a meta">
          <GraficoMensal pontos={metasDosMeses(u, enviadosPorMes(videos.dados, 12, { soQueContam: true }))} />
        </Secao>
      </div>
      <Secao titulo="Vídeos" conta={lista.length}>
        <Tabela
          rotulo={`Vídeos de ${nomeExibicao(u)}, do mais recente para o mais antigo`}
          linhas={lista}
          chave={(v) => v.id}
          aoClicar={(v) => setAberto(v.id)}
          vazio="Nenhum vídeo enviado."
          colunas={[
            { id: "tema", cabecalho: "Tema", celula: (v) => v.tema || "Sem tema", destaque: true, truncar: true, largura: "w-[40%]" },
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
              celula: (v) => (
                <Botao tamanho="p" variante="secundario" onClick={() => setAberto(v.id)} aria-label={`Abrir ${v.tema || "vídeo sem tema"}`}>
                  Abrir
                </Botao>
              ),
            },
          ]}
        />
      </Secao>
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

  async function excluir(s: (typeof sugestoes.dados)[number]) {
    if (!(await confirmar({ titulo: "Excluir sugestão", texto: `Excluir "${s.titulo}"? O parceiro deixa de ver.`, botao: "Excluir", perigo: true }))) return;
    try {
      await apagar(s.ref);
      toast.sucesso("Sugestão excluída.");
    } catch (e) {
      toast.erro(e);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-14">
      <Secao titulo="Nova sugestão">
        <form onSubmit={criar} className="mt-4 flex flex-col gap-5">
          <Campo rotulo="Título" obrigatorio>
            {(id) => <Entrada id={id} value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} />}
          </Campo>
          <Campo rotulo="Descrição">{(id) => <AreaTexto id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          <div>
            <Botao type="submit" carregando={gravando} disabled={!titulo.trim()} icone={<Plus />}>
              Enviar sugestão
            </Botao>
          </div>
        </form>
      </Secao>
      <Secao titulo="Sugestões enviadas" conta={sugestoes.dados.length}>
        {sugestoes.carregando ? (
          <Carregando />
        ) : sugestoes.dados.length === 0 ? (
          <Vazio titulo="Nenhuma sugestão enviada." />
        ) : (
          <Linhas>
            {sugestoes.dados.map((s) => (
              <Linha
                key={s.id}
                titulo={s.titulo}
                detalhe={`${s.descricao ? `${s.descricao} · ` : ""}Enviada em ${data(s.criado_em)}`}
                acao={
                  <span className="flex shrink-0 items-center gap-2">
                    {s.feito ? (
                      <Tag tom="verde" icone={CircleCheck}>
                        Gravada
                      </Tag>
                    ) : (
                      <Tag tom="claro" icone={Clock}>
                        Aguardando o parceiro
                      </Tag>
                    )}
                    <BotaoIcone rotulo={`Excluir sugestão ${s.titulo}`} perigo onClick={() => excluir(s)}>
                      <Trash2 />
                    </BotaoIcone>
                  </span>
                }
              />
            ))}
          </Linhas>
        )}
      </Secao>
    </div>
  );
}

/** F11 e F12: ficha do usuário com abas. */
export function FichaUsuario() {
  const id = useSearchParams().get("id") ?? "";
  const usuario = useDocumento(id ? `User/${id}` : null, () => doc(firebase().db, COL.user, id).withConverter(convUsuario));
  const [aba, setAba] = useState<Aba>("dados");

  const voltar = (
    <Link href="/admin/usuarios" className={clsx(classeLink, "mb-5 py-1")}>
      <ArrowLeft aria-hidden /> Usuários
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
      <header className="mb-6 flex items-center gap-5">
        <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={64} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-cond text-[32px] leading-none font-bold tracking-[-0.01em] text-tm-black">{nomeExibicao(u)}</h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Tag tom="grafite" icone={UserRound}>
              {perfil(u)}
            </Tag>
            {u.status ? (
              <Tag tom="verde" icone={CircleCheck}>
                Conta ativa
              </Tag>
            ) : (
              <Tag tom="neutro" icone={Ban}>
                Conta desativada
              </Tag>
            )}
            <span className="ml-1 text-[13px] text-tm-text-secondary">{u.email}</span>
          </div>
        </div>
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
