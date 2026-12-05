// Popula os EMULADORES do Firebase (projeto demo-tecvideos) com contas e dados de teste.
// Uso: com `npm run emuladores` rodando, em outro terminal: `npm run seed`. Senha das contas: emulador-comum.mjs.
// Recusa rodar contra qualquer projeto que não seja demo-*: nunca toca a produção.
import { randomUUID } from "node:crypto";
import { BUCKET, PROJETO, SENHA_TESTE, usarEmuladoresNoAdmin } from "./emulador-comum.mjs";

usarEmuladoresNoAdmin();
const { initializeApp } = await import("firebase-admin/app");
const { getAuth } = await import("firebase-admin/auth");
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");
const { getStorage } = await import("firebase-admin/storage");

const app = initializeApp({ projectId: PROJETO, storageBucket: BUCKET });
const auth = getAuth(app);
const db = getFirestore(app);
const bucket = getStorage(app).bucket();

// ------------------------------------------------------------------ limpeza
await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJETO}/databases/(default)/documents`, { method: "DELETE" });
await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJETO}/accounts`, { method: "DELETE" });
await bucket.deleteFiles({ force: true }).catch(() => undefined);

// ------------------------------------------------------------------ ajudas
const agora = new Date();
const mesesAtras = (n, dia = 10, hora = 10) => new Date(agora.getFullYear(), agora.getMonth() - n, dia, hora, 0, 0);
const diasAtras = (n) => new Date(agora.getTime() - n * 86400000);
const ts = (d) => Timestamp.fromDate(d);
const ref = (uid) => db.collection("User").doc(uid);

async function arquivo(uid, nome) {
  const caminho = `users/${uid}/uploads/${Date.now()}-${nome}`;
  const token = randomUUID();
  await bucket.file(caminho).save(Buffer.from(`arquivo de teste ${nome}`), {
    contentType: "video/mp4",
    metadata: { metadata: { firebaseStorageDownloadTokens: token } },
  });
  const url = `http://127.0.0.1:9199/v0/b/${BUCKET}/o/${encodeURIComponent(caminho)}?alt=media&token=${token}`;
  return { url, caminho, nome, tamanho: 2048 };
}

// ------------------------------------------------------------------ contas
const CONTAS = [
  { chave: "admin", email: "admin@teste.local", nome: "Ana Administradora", nivel: "Administrador", meta: 0, termo: false },
  { chave: "gestor", email: "gestor@teste.local", nome: "Gustavo Gestor", nivel: "Gestor de vídeos", meta: 0, termo: false },
  { chave: "parceiro", email: "parceiro@teste.local", nome: "Paulo Parceiro", nivel: "Usuário", meta: 4, termo: true, telefone: "(19) 99876-5432" },
  { chave: "carla", email: "carla@teste.local", nome: "Carla Mecânica", nivel: "Usuário", meta: 2, termo: true, telefone: "(11) 98765-4321" },
  { chave: "novo", email: "novo@teste.local", nome: "Nelson Novo", nivel: "Usuário", meta: 2, termo: false },
  { chave: "teste", email: "teste@teste.local", nome: "Conta de QA", nivel: "Teste", meta: 1, termo: true },
  { chave: "prospect", email: "prospect@teste.local", nome: "Pedro Prospecção", nivel: "Possível parceiro", meta: 0, termo: false },
  { chave: "bloqueado", email: "bloqueado@teste.local", nome: "Bruno Bloqueado", nivel: "Usuário", meta: 2, termo: true, ativo: false },
];

const uid = {};
for (const c of CONTAS) {
  const u = await auth.createUser({ email: c.email, password: SENHA_TESTE, displayName: c.nome });
  uid[c.chave] = u.uid;
  await ref(u.uid).set({
    email: c.email,
    display_name: c.nome,
    photo_url: "",
    uid: u.uid,
    phone_number: c.telefone ?? "",
    created_time: ts(mesesAtras(8, 3)),
    nivel_acesso: c.nivel,
    observacao: "",
    meta: c.meta,
    contrato: c.chave === "parceiro" ? "Assinado" : "Pendente",
    especialidades: c.chave === "parceiro" ? ["Linha Diesel", "Undercar"] : [],
    tipo_user: c.chave === "parceiro" ? ["Instrutor Oficial"] : [],
    regiaoAtuacao: c.chave === "parceiro" ? ["Sudeste"] : [],
    produtos: [],
    termosImagem: c.termo,
    // Aceite do app antigo: sem data e sem versão, para testar a compatibilidade.
    ...(c.termo && c.chave !== "carla" ? { data_aceite_termo: ts(mesesAtras(7, 5)), termos_versao: "1" } : {}),
    status: c.ativo ?? true,
    arquivo_contrato: "",
    ultimo_login: c.chave === "novo" ? null : ts(diasAtras(2)),
  });
}

// Histórico de meta (spec 001). O Paulo subiu de 3 para 4 há dois meses: os meses antes disso valem com 3.
// A Carla tem 3 registrados, mas a meta atual é 2: simula uma mudança feita pelo app Flutter, sem histórico
// (regra 5 da spec), que vale a partir do mês corrente.
await ref(uid.parceiro).update({ historico_meta: [{ de: 3, para: 4, em: ts(mesesAtras(2, 12)), por: uid.admin }] });
await ref(uid.carla).update({ historico_meta: [{ de: 2, para: 3, em: ts(mesesAtras(3, 8)), por: uid.admin }] });

// ------------------------------------------------------------------ catálogos
const lote = db.batch();
for (const nome of ["Linha Leve", "Linha Diesel", "Ar-Condicionado", "Undercar", "Reparação de módulos"]) lote.set(db.collection("especialidade").doc(), { nome });
for (const nome of ["Criador de conteúdo", "Instrutor Oficial", "Digital Influencer", "Parceiro de teste"]) lote.set(db.collection("tipo_usuario").doc(), { nome });
for (const nome of ["Sul", "Sudeste", "Centro-Oeste", "Nordeste", "Norte"]) lote.set(db.collection("regiao_atuacao").doc(), { nome });
for (const nome of ["Diagnóstico", "Dica rápida", "Lançamento", "Tutorial"]) lote.set(db.collection("categoriaVideo").doc(), { nome });
await lote.commit();

const prod1 = await db.collection("produtos").add({ nome: "Rasther 4 (kit completo)", codigo: "R4-KIT", valor: 18900, estoque: "Matriz", dataCriacao: ts(mesesAtras(6)) });
await db.collection("produtos").add({ nome: "Cabo OBD universal", codigo: "CB-OBD", valor: 450, estoque: "Filial SP", dataCriacao: ts(mesesAtras(6)) });
const prod3 = await db.collection("produtos").add({ nome: "Licença de atualização anual", codigo: "LIC-ANO", valor: 2400, estoque: "Digital", dataCriacao: ts(mesesAtras(5)) });
await ref(uid.parceiro).update({ produtos: [prod1, prod3] });

const pt = await db.collection("produtos_ticket").add({ nome: "Scanner de bolso", codigo: "SCN-B", valor: 1200, qtd: 10, id_custom: "seedCupom" });
await db.collection("ticket").add({
  produto: pt, nome: "PAULO10", user: ref(uid.parceiro), tempo: 6, qtd: 4,
  dataCriacao: ts(mesesAtras(2)), dataFim: ts(mesesAtras(-4)), id_produto_custom: "seedCupom",
});
await db.collection("ticket").add({
  produto: pt, nome: "PAULOVELHO", user: ref(uid.parceiro), tempo: 3, qtd: 10,
  dataCriacao: ts(mesesAtras(7)), dataFim: ts(mesesAtras(4)), id_produto_custom: "seedCupom",
});

await db.collection("receita_parceiros").add({ user: ref(uid.parceiro), descricao: "Curso presencial em Campinas", preco: 3500, data: ts(mesesAtras(3)) });
await db.collection("receita_parceiros").add({ user: ref(uid.parceiro), descricao: "Comissão de indicações", preco: 820.5, data: ts(mesesAtras(1)) });
await db.collection("deveres_parceiro").add({ user: ref(uid.parceiro), descricao: "Publicar 4 vídeos por mês com a marca Tecnomotor visível.", data: ts(mesesAtras(6)) });
await db.collection("deveres_parceiro").add({ user: ref(uid.parceiro), descricao: "Citar o Rasther 4 nos vídeos de diagnóstico.", data: ts(mesesAtras(6)) });
await db.collection("rede_social").add({
  user: ref(uid.parceiro), nome: "Instagram",
  historico: [
    { data: ts(mesesAtras(5)), inscritos: 12000, visualizacao: 80000 },
    { data: ts(mesesAtras(2)), inscritos: 15400, visualizacao: 132000 },
    { data: ts(diasAtras(3)), inscritos: 17150, visualizacao: 190500 },
  ],
});

await db.collection("sugestao_videos").add({ titulo: "Sangria do sistema common rail", descricao: "Mostrar o passo a passo com o Rasther 4.", criado_em: ts(diasAtras(5)), user: ref(uid.parceiro), feito: false, criador: uid.admin });
await db.collection("sugestao_videos").add({ titulo: "Leitura de falhas no ABS", descricao: "", criado_em: ts(diasAtras(40)), user: ref(uid.parceiro), feito: true, criador: uid.admin });

// ------------------------------------------------------------------ vídeos
async function video(dono, tema, envio, status, extra = {}) {
  const brutos = [await arquivo(dono, `${tema.slice(0, 12).replace(/\W+/g, "_")}.mp4`)];
  const base = {
    id: randomUUID().replace(/-/g, "").slice(0, 16),
    user: ref(dono),
    tema,
    observacoes: "Gravado na oficina, com áudio de lapela.",
    status,
    data_envio: ts(envio),
    link: brutos.map((b) => b.url),
    arquivos_brutos: brutos,
  };
  const aprov = new Date(envio.getTime() + 86400000);
  const edicao = new Date(envio.getTime() + 2 * 86400000);
  const entrega = new Date(envio.getTime() + 4 * 86400000);
  // Histórico coerente com o status final, no mesmo formato que o app grava (src/lib/acoes.ts).
  const eventos = [{ de: null, para: "Pendente", por: dono, em: ts(envio) }];
  const passo = (para, por, quando, mais = {}) => eventos.push({ de: eventos.at(-1).para, para, por, em: ts(quando), ...mais });
  if (status === "Recusado") passo("Recusado", uid.admin, aprov, extra.motivo_recusa ? { motivo: extra.motivo_recusa } : {});
  if (["Aceito", "editando", "editado"].includes(status)) passo("Aceito", uid.admin, aprov);
  if (["editando", "editado"].includes(status)) passo("editando", uid.gestor, edicao);
  if (status === "editado") passo("editado", uid.gestor, entrega);
  base.historico_status = eventos;
  if (status !== "Pendente") Object.assign(base, { aprovado_por: ref(uid.admin), data_aprovacao: ts(aprov) });
  if (["editando", "editado"].includes(status)) Object.assign(base, { data_edicao: ts(edicao) });
  if (status === "editado") {
    Object.assign(base, {
      link: ["https://www.instagram.com/p/exemplo-tecnomotor/"],
      link_final: "https://www.instagram.com/p/exemplo-tecnomotor/",
      rede: "Instagram",
      categoria: ["Diagnóstico"],
      data_entrega: ts(entrega),
      data_programada: ts(new Date(entrega.getTime() + 2 * 86400000)),
    });
  }
  await db.collection("Video").add({ ...base, ...extra });
}

const p = uid.parceiro;
await video(p, "Teste de bicos injetores Bosch", diasAtras(1), "Pendente");
await video(p, "Diagnóstico de sensor MAP", diasAtras(3), "Aceito");
await video(p, "Limpeza de válvula EGR", mesesAtras(1, 8), "editado");
// Etapa 4 (Pronto): editado com a publicação marcada para depois de amanhã (entrega = envio + 4 dias, publicação = entrega + 2).
await video(p, "Scanner em moto com injeção", diasAtras(4), "editado");
await video(p, "Freio motor sem resposta", mesesAtras(1, 20), "Recusado", { motivo_recusa: "Áudio cortado no meio da explicação. Regrave a parte do teste." });
for (let i = 1; i <= 4; i++) await video(p, `Série turbo parte ${i}`, mesesAtras(2, 3 + i * 4), "editado");
await video(p, "Reprogramação de módulo", mesesAtras(3, 12), "editando");
await video(uid.carla, "Ar-condicionado sem gelar", diasAtras(6), "Pendente");
await video(uid.carla, "Troca de embreagem", mesesAtras(1, 5), "Aceito");
await video(uid.carla, "Alinhamento 3D", mesesAtras(1, 15), "Aceito");

// Formato do app Flutter: status com maiúscula diferente, sem arquivos_brutos e marcador "Excluido" no link.
await db.collection("Video").add({
  id: "legadoFlutter01", user: ref(uid.teste), tema: "Vídeo antigo do app Flutter", observacoes: "", status: "Editado",
  data_envio: ts(mesesAtras(4)), link: ["Excluido", "https://www.youtube.com/watch?v=exemplo"],
});

console.log(`Seed concluído no projeto ${PROJETO}: ${CONTAS.length} contas (senha em scripts/emulador-comum.mjs).`);
for (const c of CONTAS) console.log(`  ${c.nivel.padEnd(18)} ${c.email}${c.ativo === false ? "  (desativada)" : ""}`);
process.exit(0);
