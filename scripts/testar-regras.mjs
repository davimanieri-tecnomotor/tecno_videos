// Confere as regras PROPOSTAS (firebase/firestore.rules e firebase/storage.rules) nos EMULADORES.
// Uso: com `npm run emuladores` rodando e depois de `npm run seed`, rode `npm run testar:regras`.
// Cada caso entra com uma conta do seed pelo SDK do navegador (o mesmo do app) e espera
// "permitido" ou "negado". Os documentos e arquivos criados aqui são apagados no fim.
import { deleteApp, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  addDoc,
  arrayUnion,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  setLogLevel,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { connectStorageEmulator, getMetadata, getStorage, ref as refArquivo, uploadBytes } from "firebase/storage";
import { BUCKET, PROJETO, SENHA_TESTE, usarEmuladoresNoAdmin } from "./emulador-comum.mjs";

usarEmuladoresNoAdmin();
setLogLevel("silent"); // cada negação esperada viraria uma linha de erro do SDK
const adminApp = (await import("firebase-admin/app")).initializeApp({ projectId: PROJETO, storageBucket: BUCKET }, "testes-admin");
const adminAuth = (await import("firebase-admin/auth")).getAuth(adminApp);
const adminDb = (await import("firebase-admin/firestore")).getFirestore(adminApp);
const adminBucket = (await import("firebase-admin/storage")).getStorage(adminApp).bucket();

// ------------------------------------------------------------------ sessões
const apps = [];
async function sessao(email) {
  const app = initializeApp({ apiKey: "demo", projectId: PROJETO, storageBucket: BUCKET }, `regras-${apps.length}`);
  apps.push(app);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const st = getStorage(app);
  connectStorageEmulator(st, "127.0.0.1", 9199);
  const uid = email ? (await signInWithEmailAndPassword(auth, email, SENHA_TESTE)).user.uid : null;
  return { db, st, uid, eu: uid ? doc(db, "User", uid) : null };
}

let falhas = 0;
async function caso(nome, esperado, fn) {
  let obtido;
  try {
    await fn();
    obtido = "permitido";
  } catch (e) {
    const codigo = e?.code ?? "";
    obtido = /permission-denied|storage\/unauthorized/.test(codigo) ? "negado" : `erro (${codigo || e.message})`;
  }
  const ok = obtido === esperado;
  if (!ok) falhas++;
  console.log(`${ok ? "ok   " : "FALHA"}  ${nome}: ${obtido}${ok ? "" : ` (esperado: ${esperado})`}`);
}

// ------------------------------------------------------------------ dados do seed
const uidDe = async (email) => (await adminAuth.getUserByEmail(email)).uid;
const uidCarla = await uidDe("carla@teste.local");
const uidParceiro = await uidDe("parceiro@teste.local");
const videoCarla = (await adminDb.collection("Video").where("user", "==", adminDb.doc(`User/${uidCarla}`)).limit(1).get()).docs[0].id;
const sugestao = (await adminDb.collection("sugestao_videos").where("user", "==", adminDb.doc(`User/${uidParceiro}`)).limit(1).get()).docs[0];
const ticket = (await adminDb.collection("ticket").where("user", "==", adminDb.doc(`User/${uidParceiro}`)).limit(1).get()).docs[0].id;
const nomeParceiro = (await adminDb.doc(`User/${uidParceiro}`).get()).get("display_name");
const historicoCarla = (await adminDb.doc(`User/${uidCarla}`).get()).get("historico_meta") ?? null;
const semFicha = await adminAuth.createUser({ email: "semficha@teste.local", password: SENHA_TESTE });

const A = await sessao("admin@teste.local");
const G = await sessao("gestor@teste.local");
const P = await sessao("parceiro@teste.local");
const Q = await sessao("teste@teste.local");
const B = await sessao("bloqueado@teste.local");
const X = await sessao("prospect@teste.local");
const S = await sessao("semficha@teste.local");
const anonimo = await sessao(null);

const ID_VIDEO = "regras-video";
const novoVideo = (dono, status = "Pendente") => ({ user: dono, status, tema: "Teste de regras", observacoes: "", link: [], data_envio: Timestamp.now() });

console.log("\nVídeos");
await caso("Parceiro lista os próprios vídeos", "permitido", () => getDocs(query(collection(P.db, "Video"), where("user", "==", P.eu))));
await caso("Parceiro lista todos os vídeos", "negado", () => getDocs(collection(P.db, "Video")));
await caso("Parceiro abre vídeo de outra parceira", "negado", () => getDoc(doc(P.db, "Video", videoCarla)));
await caso("Parceiro cria vídeo já aceito", "negado", () => addDoc(collection(P.db, "Video"), novoVideo(P.eu, "Aceito")));
await caso("Parceiro cria vídeo em nome de outra pessoa", "negado", () => addDoc(collection(P.db, "Video"), novoVideo(doc(P.db, "User", uidCarla))));
await caso("Parceiro cria vídeo pendente próprio", "permitido", () => setDoc(doc(P.db, "Video", ID_VIDEO), novoVideo(P.eu)));
await caso("Parceiro muda o próprio vídeo", "negado", () => updateDoc(doc(P.db, "Video", ID_VIDEO), { tema: "Mudado" }));
await caso("Gestor inicia edição de vídeo ainda pendente", "negado", () => updateDoc(doc(G.db, "Video", ID_VIDEO), { status: "editando" }));
await caso("Admin aceita vídeo pendente", "permitido", () => updateDoc(doc(A.db, "Video", ID_VIDEO), { status: "Aceito" }));
await caso("Gestor inicia edição mudando também o tema", "negado", () => updateDoc(doc(G.db, "Video", ID_VIDEO), { status: "editando", tema: "Outro" }));
await caso("Gestor inicia edição de vídeo aceito", "permitido", () => updateDoc(doc(G.db, "Video", ID_VIDEO), { status: "editando", data_edicao: Timestamp.now() }));
await caso("Gestor devolve vídeo para Pendente", "negado", () => updateDoc(doc(G.db, "Video", ID_VIDEO), { status: "Pendente" }));
await caso("Gestor exclui vídeo", "negado", () => deleteDoc(doc(G.db, "Video", ID_VIDEO)));
await caso("Conta desativada lista os próprios vídeos", "negado", () => getDocs(query(collection(B.db, "Video"), where("user", "==", B.eu))));
await caso("Possível parceiro cria vídeo", "negado", () => addDoc(collection(X.db, "Video"), novoVideo(X.eu)));
await caso("Admin exclui vídeo", "permitido", () => deleteDoc(doc(A.db, "Video", ID_VIDEO)));

console.log("\nUsuários");
await caso("Parceiro lê a própria ficha", "permitido", () => getDoc(P.eu));
await caso("Parceiro muda o próprio nome", "permitido", () => updateDoc(P.eu, { display_name: `${nomeParceiro} (teste)` }));
await caso("Parceiro muda o próprio perfil de acesso", "negado", () => updateDoc(P.eu, { nivel_acesso: "Administrador" }));
await caso("Parceiro muda a própria meta", "negado", () => updateDoc(P.eu, { meta: 0 }));
await caso("Parceiro grava no próprio histórico de meta", "negado", () =>
  updateDoc(P.eu, { historico_meta: arrayUnion({ de: 4, para: 0, em: Timestamp.now(), por: P.uid }) }),
);
await caso("Admin registra mudança de meta no histórico", "permitido", () =>
  updateDoc(doc(A.db, "User", uidCarla), { historico_meta: arrayUnion({ de: 2, para: 2, em: Timestamp.now(), por: A.uid }) }),
);
await caso("Parceiro lista usuários", "negado", () => getDocs(collection(P.db, "User")));
await caso("Conta desativada muda o próprio nome", "negado", () => updateDoc(B.eu, { display_name: "Outro" }));
await caso("Gestor lista usuários", "permitido", () => getDocs(collection(G.db, "User")));
await caso("Gestor cria usuário", "negado", () => setDoc(doc(G.db, "User", "regras-usuario"), { nivel_acesso: "Usuário", status: true }));
await caso("Conta sem ficha cria a própria (autocadastro)", "negado", () => setDoc(S.eu, { nivel_acesso: "Usuário", status: true, uid: S.uid }));
await caso("Admin exclui usuário (só desativar)", "negado", () => deleteDoc(doc(A.db, "User", uidCarla)));

console.log("\nSugestões, cupons e cadastros");
await caso("Parceiro marca sugestão como gravada", "permitido", () => updateDoc(doc(P.db, "sugestao_videos", sugestao.id), { feito: true }));
await caso("Parceiro muda o título da sugestão", "negado", () => updateDoc(doc(P.db, "sugestao_videos", sugestao.id), { titulo: "Outro" }));
await caso("Gestor lista sugestões", "negado", () => getDocs(collection(G.db, "sugestao_videos")));
await caso("Parceiro lê os próprios cupons", "permitido", () => getDocs(query(collection(P.db, "ticket"), where("user", "==", P.eu))));
await caso("Parceiro muda as vendas do cupom", "negado", () => updateDoc(doc(P.db, "ticket", ticket), { qtd: 99 }));
await caso("Possível parceiro lê especialidades", "permitido", () => getDocs(collection(X.db, "especialidade")));
await caso("Anônimo lê especialidades", "negado", () => getDocs(collection(anonimo.db, "especialidade")));
await caso("Parceiro cria categoria de vídeo", "negado", () => setDoc(doc(P.db, "categoriaVideo", "regras-categoria"), { nome: "X" }));
await caso("Gestor cria categoria de vídeo", "permitido", () => setDoc(doc(G.db, "categoriaVideo", "regras-categoria"), { nome: "Regras" }));
await caso("Gestor cria especialidade", "negado", () => setDoc(doc(G.db, "especialidade", "regras-especialidade"), { nome: "X" }));
await caso("Conta de QA (Teste) cria especialidade", "permitido", () => setDoc(doc(Q.db, "especialidade", "regras-especialidade"), { nome: "Regras" }));

console.log("\nArquivos (Storage)");
const bytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
const meuArquivo = `users/${P.uid}/uploads/regras-teste.mp4`;
await caso("Parceiro sobe vídeo na própria pasta", "permitido", () => uploadBytes(refArquivo(P.st, meuArquivo), bytes, { contentType: "video/mp4" }));
await caso("Parceiro sobe vídeo na pasta de outra pessoa", "negado", () =>
  uploadBytes(refArquivo(P.st, `users/${uidCarla}/uploads/regras-teste.mp4`), bytes, { contentType: "video/mp4" }),
);
await caso("Admin sobe contrato na pasta do parceiro", "permitido", () =>
  uploadBytes(refArquivo(A.st, `users/${P.uid}/contrato/regras-teste.pdf`), bytes, { contentType: "application/pdf" }),
);
await caso("Gestor sobe arquivo na pasta do parceiro", "negado", () =>
  uploadBytes(refArquivo(G.st, `users/${P.uid}/uploads/regras-gestor.mp4`), bytes, { contentType: "video/mp4" }),
);
await caso("Anônimo lê arquivo", "negado", () => getMetadata(refArquivo(anonimo.st, meuArquivo)));
await caso("Fora da pasta users/", "negado", () => uploadBytes(refArquivo(A.st, "solto/regras-teste.mp4"), bytes, { contentType: "video/mp4" }));

// ------------------------------------------------------------------ limpeza
await adminDb.doc(`Video/${ID_VIDEO}`).delete();
await adminDb.doc("categoriaVideo/regras-categoria").delete();
await adminDb.doc("especialidade/regras-especialidade").delete();
await adminDb.doc(`User/${uidParceiro}`).update({ display_name: nomeParceiro });
await adminDb.doc(`User/${uidCarla}`).update({ historico_meta: historicoCarla ?? (await import("firebase-admin/firestore")).FieldValue.delete() });
await sugestao.ref.update({ feito: sugestao.get("feito") ?? false });
for (const caminho of [meuArquivo, `users/${P.uid}/contrato/regras-teste.pdf`]) await adminBucket.file(caminho).delete().catch(() => undefined);
await adminAuth.deleteUser(semFicha.uid);
await Promise.all(apps.map((a) => deleteApp(a)));

console.log(falhas ? `\n${falhas} caso(s) com resultado diferente do esperado.` : "\nTodas as regras se comportaram como o esperado.");
process.exit(falhas ? 1 : 0);
