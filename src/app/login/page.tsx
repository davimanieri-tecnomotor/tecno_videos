"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { KeyRound, LogIn, Mail } from "lucide-react";
import { useSessao } from "@/components/auth-provider";
import { TelaMarca } from "@/components/tela-marca";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Campo, classeLink, Entrada } from "@/components/ui/base";
import { enviarRedefinicaoSenha } from "@/lib/acoes";
import { mensagemDeErro } from "@/lib/erros";
import { firebase, USANDO_EMULADOR } from "@/lib/firebase";
import { ConviteInstalar } from "@/components/pwa";

export default function Login() {
  const { sessao } = useSessao();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modo, setModo] = useState<"entrar" | "esqueci">("entrar");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resetEnviado, setResetEnviado] = useState(false);

  useEffect(() => {
    if (sessao.estado === "logado") router.replace("/");
  }, [sessao.estado, router]);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await signInWithEmailAndPassword(firebase().auth, email.trim(), senha);
      // O Next mantém esta página na memória depois do redirecionamento: a senha não fica guardada nela.
      setSenha("");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  }

  async function redefinir(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await enviarRedefinicaoSenha(email);
      setResetEnviado(true);
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TelaMarca
      destaque={
        <div className="max-w-md">
          <h1 className="font-cond text-[28px] leading-[1.1] font-bold text-white lg:text-[46px]">Conteúdo de quem entende de diagnóstico.</h1>
          <p className="mt-4 hidden text-[17px] leading-relaxed text-tm-on-dark lg:block">
            Envie seus vídeos, acompanhe cada etapa até a publicação e veja suas metas e benefícios como parceiro Tecnomotor.
          </p>
        </div>
      }
    >
      {USANDO_EMULADOR && (
        <Aviso tipo="info" titulo="Ambiente de teste" className="mb-6">
          Conectado aos emuladores locais do Firebase, não à produção.
        </Aviso>
      )}

      {modo === "entrar" ? (
        <form onSubmit={entrar} className="flex flex-col gap-4" noValidate>
          <div>
            <h2 className="font-cond text-[32px] leading-none font-bold text-tm-black">Entrar</h2>
            <p className="mt-2 text-[15px] text-tm-text-secondary">Use o e-mail cadastrado pela Tecnomotor.</p>
          </div>
          <Campo rotulo="E-mail" obrigatorio>
            {(id) => (
              <Entrada id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            )}
          </Campo>
          <Campo rotulo="Senha" obrigatorio>
            {(id) => (
              <Entrada id={id} type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
            )}
          </Campo>
          {erro && <Aviso tipo="erro" titulo={erro} />}
          <Botao type="submit" carregando={enviando} disabled={!email || !senha} icone={<LogIn />} className="mt-2 w-full">
            Entrar
          </Botao>
          <button
            type="button"
            className={classeLink + " self-center py-2"}
            onClick={() => {
              setModo("esqueci");
              setErro(null);
              setResetEnviado(false);
            }}
          >
            Esqueci minha senha
          </button>
        </form>
      ) : (
        <form onSubmit={redefinir} className="flex flex-col gap-4" noValidate>
          <div>
            <h2 className="font-cond text-[32px] leading-none font-bold text-tm-black">Redefinir senha</h2>
            <p className="mt-2 text-[15px] text-tm-text-secondary">Enviamos um link para você criar uma senha nova.</p>
          </div>
          <Campo rotulo="E-mail" obrigatorio>
            {(id) => <Entrada id={id} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Campo>
          {erro && <Aviso tipo="erro" titulo={erro} />}
          {resetEnviado && (
            <Aviso tipo="sucesso" titulo="Link enviado">
              Se o e-mail tiver cadastro, o link chega em alguns minutos. Confira também o spam.
            </Aviso>
          )}
          <Botao type="submit" carregando={enviando} disabled={!email} icone={<Mail />} className="mt-2 w-full">
            Enviar link
          </Botao>
          <button type="button" className={classeLink + " self-center py-2"} onClick={() => setModo("entrar")}>
            <KeyRound /> Voltar para o login
          </button>
        </form>
      )}
      <ConviteInstalar className="mt-10" />
    </TelaMarca>
  );
}
