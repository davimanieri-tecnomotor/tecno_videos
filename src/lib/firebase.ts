import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

/** Liga o app aos emuladores locais (projeto demo-tecvideos) em vez da produção. */
export const USANDO_EMULADOR = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true";

/**
 * Configuração web do projeto de produção, a mesma do app Flutter
 * (tec_videos/lib/backend/firebase/firebase_config.dart). É pública por natureza:
 * quem protege os dados são as regras do Firestore e do Storage.
 */
const PRODUCAO: FirebaseOptions = {
  apiKey: "AIzaSyBa3g2qf2m7tu2skhFKZ6H58F03BtP5vUE",
  authDomain: "texstetsadf-gs1r7g.firebaseapp.com",
  projectId: "texstetsadf-gs1r7g",
  storageBucket: "texstetsadf-gs1r7g.firebasestorage.app",
  messagingSenderId: "981085835366",
  appId: "1:981085835366:web:a1a70aaca6e90bd09adda7",
};

const EMULADOR: FirebaseOptions = {
  apiKey: "demo-api-key",
  authDomain: "demo-tecvideos.firebaseapp.com",
  projectId: "demo-tecvideos",
  storageBucket: "demo-tecvideos.appspot.com",
  appId: "demo-tecvideos",
};

const CONFIG = USANDO_EMULADOR ? EMULADOR : PRODUCAO;

export interface ServicosFirebase {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
}

// Guardado no globalThis para o Fast Refresh não conectar o emulador duas vezes.
const cache = globalThis as unknown as { __tecVideos?: Record<string, ServicosFirebase> };

function iniciar(nome: string): ServicosFirebase {
  cache.__tecVideos ??= {};
  const existente = cache.__tecVideos[nome];
  if (existente) return existente;

  const app = getApps().some((a) => a.name === nome) ? getApp(nome) : initializeApp(CONFIG, nome);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);
  if (USANDO_EMULADOR) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectStorageEmulator(storage, "127.0.0.1", 9199);
  }
  const servicos = { app, auth, db, storage };
  cache.__tecVideos[nome] = servicos;
  return servicos;
}

/** Serviços do app principal. Só chamar no navegador (efeitos e handlers). */
export function firebase(): ServicosFirebase {
  return iniciar("[DEFAULT]");
}

/**
 * App secundário usado só para criar contas de outros usuários: criar a conta
 * loga o app em que ela é criada, e assim o admin continua logado no principal.
 */
export function firebaseSecundario(): ServicosFirebase {
  return iniciar("criar-usuario");
}
