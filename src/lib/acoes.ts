import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentReference,
} from "firebase/firestore";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from "firebase/auth";
import { deleteObject, getDownloadURL, ref as refStorage, uploadBytesResumable, type UploadTask } from "firebase/storage";
import { COL, refUsuario } from "./db";
import { firebase, firebaseSecundario } from "./firebase";
import { fimDoTicket } from "./cupons";
import { VERSAO_TERMO } from "./papeis";
import { MINIMO_MOTIVO_RECUSA, motivoRecusaValido, STATUS, type StatusVideo } from "./status";
import type { ArquivoBruto, ProdutoTicket, Usuario, Video } from "./tipos";

const db = () => firebase().db;

// ---------------------------------------------------------------- arquivos

function nomeSeguro(nome: string): string {
  const limpo = nome.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^\w.-]+/g, "_");
  return limpo.slice(-80) || "arquivo";
}

/**
 * Sobe um arquivo para users/{uidDono}/{pasta}/… mantendo a extensão real
 * (o Flutter forçava .mp4). Devolve a tarefa, para progresso e cancelamento.
 */
export function subirArquivo(uidDono: string, pasta: string, arquivo: File): { tarefa: UploadTask; caminho: string } {
  const caminho = `users/${uidDono}/${pasta}/${Date.now()}-${nomeSeguro(arquivo.name)}`;
  const tarefa = uploadBytesResumable(refStorage(firebase().storage, caminho), arquivo, {
    contentType: arquivo.type || undefined,
  });
  return { tarefa, caminho };
}

export async function urlDoArquivo(caminho: string): Promise<string> {
  return getDownloadURL(refStorage(firebase().storage, caminho));
}

/** Apaga pelo caminho ou pela URL de download. Arquivo que já não existe não é erro. */
export async function apagarArquivo(caminhoOuUrl: string): Promise<void> {
  try {
    await deleteObject(refStorage(firebase().storage, caminhoOuUrl));
  } catch (e) {
    if ((e as { code?: string }).code === "storage/object-not-found") return;
    throw e;
  }
}

// ---------------------------------------------------------------- vídeo

function evento(de: StatusVideo | null, para: StatusVideo, uid: string, motivo?: string) {
  // serverTimestamp() não é aceito dentro de arrays: o evento usa a hora do cliente.
  return { de, para, por: uid, em: Timestamp.now(), ...(motivo ? { motivo } : {}) };
}

function idAleatorio(tamanho = 16): string {
  const letras = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(tamanho));
  return Array.from(bytes, (b) => letras[b % letras.length]).join("");
}

export interface NovoVideo {
  uid: string;
  tema: string;
  observacoes: string;
  arquivos: ArquivoBruto[];
  reenvioDe?: string;
  sugestao?: DocumentReference | null;
}

/** Cria o vídeo como Pendente. Grava `link` com as URLs (Flutter) e `arquivos_brutos` (novo). */
export async function enviarVideo(v: NovoVideo): Promise<string> {
  const novo = await addDoc(collection(db(), COL.video), {
    id: idAleatorio(),
    user: refUsuario(v.uid),
    tema: v.tema.trim(),
    observacoes: v.observacoes.trim(),
    status: STATUS.pendente,
    data_envio: serverTimestamp(),
    link: v.arquivos.map((a) => a.url),
    arquivos_brutos: v.arquivos,
    historico_status: [evento(null, STATUS.pendente, v.uid)],
    ...(v.reenvioDe ? { reenvio_de: v.reenvioDe } : {}),
    ...(v.sugestao ? { sugestao: v.sugestao } : {}),
  });
  return novo.id;
}

export async function aprovarVideo(video: Video, adminUid: string, observacoes: string) {
  await updateDoc(video.ref, {
    status: STATUS.aceito,
    aprovado_por: refUsuario(adminUid),
    data_aprovacao: serverTimestamp(),
    observacoes: observacoes.trim(),
    historico_status: arrayUnion(evento(video.status, STATUS.aceito, adminUid)),
  });
}

/** Recusa com motivo obrigatório. Na etapa do admin grava também quem decidiu e quando. */
export async function recusarVideo(video: Video, uid: string, motivo: string, quem: "admin" | "gestor") {
  if (!motivoRecusaValido(motivo)) throw new Error(`Escreva o motivo da recusa, com pelo menos ${MINIMO_MOTIVO_RECUSA} caracteres.`);
  await updateDoc(video.ref, {
    status: STATUS.recusado,
    motivo_recusa: motivo.trim(),
    ...(quem === "admin" ? { aprovado_por: refUsuario(uid), data_aprovacao: serverTimestamp() } : {}),
    historico_status: arrayUnion(evento(video.status, STATUS.recusado, uid, motivo.trim())),
  });
}

export async function iniciarEdicao(video: Video, uid: string) {
  await updateDoc(video.ref, {
    status: STATUS.editando,
    data_edicao: serverTimestamp(),
    historico_status: arrayUnion(evento(video.status, STATUS.editando, uid)),
  });
}

export interface Entrega {
  link: string;
  rede: string;
  dataProgramada: Date;
  categorias: string[];
}

/**
 * Finaliza a edição. `link` passa a ter só o link final, como o Flutter espera;
 * os brutos continuam registrados em `arquivos_brutos` (corrige B-W7) e não são apagados.
 */
export async function finalizarEdicao(video: Video, uid: string, e: Entrega) {
  await updateDoc(video.ref, {
    status: STATUS.editado,
    link: [e.link.trim()],
    link_final: e.link.trim(),
    rede: e.rede,
    data_programada: Timestamp.fromDate(e.dataProgramada),
    categoria: e.categorias,
    data_entrega: serverTimestamp(),
    historico_status: arrayUnion(evento(video.status, STATUS.editado, uid)),
  });
}

/** Tira um arquivo bruto do vídeo e apaga do Storage. */
export async function removerArquivoDoVideo(video: Video, url: string) {
  const bruto = video.arquivos_brutos.find((a) => a.url === url);
  await apagarArquivo(bruto?.caminho || url);
  await updateDoc(video.ref, {
    link: arrayRemove(url),
    ...(bruto ? { arquivos_brutos: arrayRemove(bruto) } : {}),
  });
}

/** Apaga o vídeo e os arquivos brutos que ele registra. Devolve quantos arquivos não saíram. */
export async function excluirVideo(video: Video): Promise<number> {
  const alvos = video.arquivos_brutos.length
    ? video.arquivos_brutos.map((a) => a.caminho || a.url)
    : video.status === STATUS.editado
      ? [] // em vídeo entregue do Flutter, link é o link final, não um arquivo nosso
      : video.link.filter((l) => l.includes("firebasestorage") || l.includes("127.0.0.1:9199"));
  const resultados = await Promise.allSettled(alvos.map(apagarArquivo));
  await deleteDoc(video.ref);
  return resultados.filter((r) => r.status === "rejected").length;
}

// ---------------------------------------------------------------- usuário

export async function aceitarTermo(uid: string) {
  await updateDoc(refUsuario(uid), {
    termosImagem: true,
    data_aceite_termo: serverTimestamp(),
    termos_versao: VERSAO_TERMO,
  });
}

export async function registrarAcesso(uid: string) {
  await updateDoc(refUsuario(uid), { ultimo_login: serverTimestamp() });
}

export async function salvarMeuPerfil(uid: string, dados: { display_name: string; phone_number: string; photo_url?: string }) {
  await updateDoc(refUsuario(uid), {
    display_name: dados.display_name.trim(),
    phone_number: dados.phone_number.trim(),
    ...(dados.photo_url !== undefined ? { photo_url: dados.photo_url } : {}),
  });
}

export async function enviarRedefinicaoSenha(email: string) {
  await sendPasswordResetEmail(firebase().auth, email.trim());
}

export type CamposFicha = Pick<
  Usuario,
  | "display_name"
  | "phone_number"
  | "nivel_acesso"
  | "observacao"
  | "meta"
  | "contrato"
  | "status"
  | "especialidades"
  | "tipo_user"
  | "regiaoAtuacao"
>;

/**
 * Salva a ficha pelo admin. Sempre regrava `uid` igual ao id do documento (corrige B-I2).
 * Se a meta mudou, registra a mudança em `historico_meta` (spec 001); salvar sem mudar a meta não registra nada.
 */
export async function salvarFicha(u: Usuario, campos: CamposFicha & { photo_url?: string }, porUid: string) {
  const antes = u.meta > 0 ? u.meta : 0;
  const depois = campos.meta > 0 ? campos.meta : 0;
  await updateDoc(u.ref, {
    ...campos,
    display_name: campos.display_name.trim(),
    phone_number: campos.phone_number.trim(),
    observacao: campos.observacao.trim(),
    uid: u.id,
    // serverTimestamp() não é aceito dentro de arrays: a mudança usa a hora do cliente, como o histórico de status.
    ...(depois !== antes ? { historico_meta: arrayUnion({ de: antes, para: depois, em: Timestamp.now(), por: porUid }) } : {}),
  });
}

export async function definirProdutos(u: Usuario, produtos: DocumentReference[]) {
  await updateDoc(u.ref, { produtos });
}

export async function definirContrato(u: Usuario, url: string) {
  await updateDoc(u.ref, { arquivo_contrato: url });
}

function senhaAleatoria(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)) + "!9a";
}

export interface NovoUsuario extends CamposFicha {
  email: string;
}

/**
 * Cria a conta por convite: o Auth recebe uma senha aleatória que ninguém vê e a pessoa
 * define a própria senha pelo e-mail de redefinição (corrige B-S3). A conta é criada num
 * app secundário para o admin não ser deslogado.
 */
export async function criarUsuario(n: NovoUsuario): Promise<{ uid: string; conviteEnviado: boolean }> {
  const sec = firebaseSecundario();
  const email = n.email.trim().toLowerCase();
  const cred = await createUserWithEmailAndPassword(sec.auth, email, senhaAleatoria());
  const uid = cred.user.uid;
  await signOut(sec.auth);
  try {
    await setDoc(doc(db(), COL.user, uid), {
      ...n,
      email,
      display_name: n.display_name.trim(),
      phone_number: n.phone_number.trim(),
      observacao: n.observacao.trim(),
      uid,
      photo_url: "",
      created_time: serverTimestamp(),
      termosImagem: false,
      produtos: [],
      arquivo_contrato: "",
    });
  } catch (e) {
    throw new Error(
      `A conta de acesso de ${email} foi criada, mas o cadastro no banco falhou (${(e as Error).message}). ` +
        "Tente de novo com o mesmo e-mail só depois de apagar a conta no Firebase Console > Authentication.",
    );
  }
  let conviteEnviado = true;
  try {
    await sendPasswordResetEmail(firebase().auth, email);
  } catch {
    conviteEnviado = false;
  }
  return { uid, conviteEnviado };
}

// ---------------------------------------------------------------- sugestões, catálogos e relatório

export async function criarSugestao(parceiro: DocumentReference, adminUid: string, titulo: string, descricao: string) {
  await addDoc(collection(db(), COL.sugestao), {
    titulo: titulo.trim(),
    descricao: descricao.trim(),
    user: parceiro,
    feito: false,
    criador: adminUid,
    criado_em: serverTimestamp(),
  });
}

export async function marcarSugestao(ref: DocumentReference, feito: boolean) {
  await updateDoc(ref, { feito });
}

export async function apagar(ref: DocumentReference) {
  await deleteDoc(ref);
}

export async function criarItemCatalogo(colecao: string, nome: string) {
  await addDoc(collection(db(), colecao), { nome: nome.trim() });
}

export async function criarProduto(p: { nome: string; codigo: string; valor: number; estoque: string }) {
  await addDoc(collection(db(), COL.produtos), {
    nome: p.nome.trim(),
    codigo: p.codigo.trim(),
    valor: p.valor,
    estoque: p.estoque.trim(),
    dataCriacao: serverTimestamp(),
  });
}

/** Código de ligação do produto de cupom, garantidamente diferente dos existentes (corrige B-I9). */
export function novoIdCustom(existentes: string[]): string {
  const usados = new Set(existentes);
  let id = idAleatorio(8);
  while (usados.has(id)) id = idAleatorio(8);
  return id;
}

export async function criarProdutoTicket(p: { nome: string; codigo: string; valor: number; qtd: number }, existentes: string[]) {
  await addDoc(collection(db(), COL.produtosTicket), {
    nome: p.nome.trim(),
    codigo: p.codigo.trim(),
    valor: p.valor,
    qtd: p.qtd,
    id_custom: novoIdCustom(existentes),
  });
}

/** Fim da validade. addMonths limita o dia ao fim do mês (31/01 + 1 mês = 28 ou 29/02; corrige B-C5). */
/** Cria o cupom. O código precisa ser único entre todos os cupons (recomendação 14.2, item 10). */
export async function criarTicket(parceiro: DocumentReference, produto: ProdutoTicket, codigo: string, meses: number, qtd: number) {
  const existentes = await getDocs(query(collection(db(), COL.ticket), where("nome", "==", codigo.trim())));
  if (!existentes.empty) throw new Error(`O código "${codigo.trim()}" já está em uso em outro cupom.`);
  const inicio = new Date();
  await addDoc(collection(db(), COL.ticket), {
    produto: produto.ref,
    nome: codigo.trim(),
    user: parceiro,
    tempo: meses,
    qtd,
    dataCriacao: Timestamp.fromDate(inicio),
    dataFim: Timestamp.fromDate(fimDoTicket(inicio, meses)),
    id_produto_custom: produto.id_custom,
  });
}

export async function atualizarQtdTicket(ref: DocumentReference, qtd: number) {
  await updateDoc(ref, { qtd });
}

export async function criarReceita(parceiro: DocumentReference, descricao: string, preco: number, data: Date) {
  await addDoc(collection(db(), COL.receita), {
    user: parceiro,
    descricao: descricao.trim(),
    preco,
    data: Timestamp.fromDate(data),
  });
}

export async function criarDever(parceiro: DocumentReference, descricao: string) {
  await addDoc(collection(db(), COL.deveres), {
    user: parceiro,
    descricao: descricao.trim(),
    data: serverTimestamp(),
  });
}

/**
 * Lança uma medição da rede. Documento existente recebe o registro com arrayUnion,
 * que é atômico (corrige B-I7, que relia e regravava o array inteiro).
 */
export async function lancarRede(parceiro: DocumentReference, rede: string, inscritos: number, visualizacao: number, existente?: DocumentReference) {
  const registro = { data: Timestamp.now(), inscritos, visualizacao };
  if (existente) {
    await updateDoc(existente, { historico: arrayUnion(registro) });
  } else {
    await addDoc(collection(db(), COL.redeSocial), { user: parceiro, nome: rede, historico: [registro] });
  }
}
