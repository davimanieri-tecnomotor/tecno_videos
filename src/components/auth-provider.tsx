"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc } from "firebase/firestore";
import { registrarAcesso } from "@/lib/acoes";
import { COL, convUsuario } from "@/lib/db";
import { firebase } from "@/lib/firebase";
import { useDocumento } from "@/lib/hooks";
import type { Usuario } from "@/lib/tipos";
import { ConfirmarProvider } from "./ui/dialogo";
import { comBase } from "@/lib/caminho";

export type Sessao =
  | { estado: "carregando" }
  | { estado: "anonimo" }
  /** usuario: undefined enquanto o documento carrega; null quando não há cadastro em User. */
  | { estado: "logado"; authUser: User; usuario: Usuario | null | undefined; erro: Error | null };

interface Contexto {
  sessao: Sessao;
  sair: () => Promise<void>;
}

const Ctx = createContext<Contexto | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // undefined = o Firebase ainda não respondeu. Começa assim no servidor e no cliente.
  const [authUser, setAuthUser] = useState<User | null | undefined>(undefined);

  // Saída ou troca de conta (botão Sair, sessão revogada, outra aba): recarrega do zero, para não
  // sobrar em memória nada da conta anterior (telas abertas, dados já lidos) para a próxima pessoa
  // que entrar neste navegador.
  const uidAnterior = useRef<string | null>(null);
  useEffect(
    () =>
      onAuthStateChanged(firebase().auth, (u) => {
        if (uidAnterior.current && uidAnterior.current !== (u?.uid ?? null)) {
          window.location.replace(comBase("/login/"));
          return;
        }
        uidAnterior.current = u?.uid ?? null;
        setAuthUser(u);
      }),
    [],
  );

  const uid = authUser?.uid ?? null;
  const usuario = useDocumento(uid ? `User/${uid}` : null, () => doc(firebase().db, COL.user, uid!).withConverter(convUsuario));

  // ultimo_login: uma vez por carregamento do app, só para conta ativa (o Flutter gravava ao abrir certas telas).
  const acessoRegistrado = useRef<string | null>(null);
  useEffect(() => {
    const u = usuario.dados;
    if (u && u.status && acessoRegistrado.current !== u.id) {
      acessoRegistrado.current = u.id;
      registrarAcesso(u.id).catch(() => {
        // Sem permissão para gravar o próprio acesso não impede o uso do app.
      });
    }
  }, [usuario.dados]);

  // O recarregamento para /login fica a cargo do onAuthStateChanged acima.
  const sair = useCallback(async () => {
    await signOut(firebase().auth);
  }, []);

  const sessao: Sessao =
    authUser === undefined
      ? { estado: "carregando" }
      : authUser === null
        ? { estado: "anonimo" }
        : { estado: "logado", authUser, usuario: usuario.dados, erro: usuario.erro };

  return (
    <Ctx.Provider value={{ sessao, sair }}>
      <ConfirmarProvider>{children}</ConfirmarProvider>
    </Ctx.Provider>
  );
}

export function useSessao(): Contexto {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSessao precisa do AuthProvider");
  return c;
}

/** Usuário logado e liberado. Só usar dentro da área logada. */
export function useUsuario(): Usuario {
  const { sessao } = useSessao();
  if (sessao.estado !== "logado" || !sessao.usuario) throw new Error("useUsuario fora da área logada");
  return sessao.usuario;
}
