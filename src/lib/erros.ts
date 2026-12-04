import { FirebaseError } from "firebase/app";

const MENSAGENS: Record<string, string> = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/invalid-email": "O e-mail informado não é válido.",
  "auth/user-disabled": "Esta conta foi desativada no Firebase. Fale com a Tecnomotor.",
  "auth/too-many-requests": "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.",
  "auth/network-request-failed": "Sem conexão com o servidor. Confira a internet e tente de novo.",
  "auth/email-already-in-use": "Já existe uma conta com este e-mail.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/requires-recent-login": "Por segurança, saia e entre de novo antes de trocar a senha.",
  "auth/missing-email": "Informe o e-mail.",
  "permission-denied":
    "O Firebase negou a operação por falta de permissão. As regras publicadas podem não permitir esta ação; veja a seção de regras no README.",
  "storage/unauthorized":
    "O Storage negou o arquivo por falta de permissão. As regras publicadas podem não permitir esta ação; veja a seção de regras no README.",
  "storage/canceled": "O envio do arquivo foi cancelado.",
  "storage/object-not-found": "O arquivo não existe mais no Storage.",
  "storage/quota-exceeded": "O espaço do Storage acabou. Avise o administrador.",
  unavailable: "Sem conexão com o banco de dados. Confira a internet e tente de novo.",
  "not-found": "O registro não existe mais. Ele pode ter sido apagado por outra pessoa.",
};

/** Mensagem específica e em português para um erro do Firebase ou do app. */
export function mensagemDeErro(e: unknown): string {
  if (e instanceof FirebaseError) return MENSAGENS[e.code] ?? `Falha no Firebase (${e.code}).`;
  if (e instanceof Error && e.message) return e.message;
  return "Falha inesperada. Tente de novo.";
}
