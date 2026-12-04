// Constantes comuns aos scripts que falam com os EMULADORES do Firebase.
// O projeto demo-* faz o Firebase recusar qualquer serviço real: nada aqui alcança a produção.

export const PROJETO = "demo-tecvideos";
export const BUCKET = `${PROJETO}.appspot.com`;

/** Senha de TODAS as contas de teste, só existe nos emuladores. */
export const SENHA_TESTE = "tecvideos-emulador";

/** Aponta o firebase-admin para os emuladores e recusa projeto que não seja demo-*. */
export function usarEmuladoresNoAdmin() {
  if (!PROJETO.startsWith("demo-")) throw new Error("Estes scripts só rodam em projeto demo-*.");
  process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
  process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
  process.env.FIREBASE_STORAGE_EMULATOR_HOST = "127.0.0.1:9199";
}
