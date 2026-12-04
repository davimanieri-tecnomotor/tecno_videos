"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { KeyRound, LogIn, Mail } from "lucide-react";
import { useSessao } from "@/components/auth-provider";
import { Marca } from "@/components/marca";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Campo, Entrada } from "@/components/ui/base";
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
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Painel da marca com o gradiente e a diagonal de 61° */}
      <div className="tm-gradiente relative hidden overflow-hidden bg-tm-navy p-12 lg:flex lg:flex-col lg:justify-between">
        <span aria-hidden className="tm-faixa absolute -top-10 right-24 h-[120%] w-24 bg-tm-primary/40" />
        <span aria-hidden className="tm-faixa absolute -top-10 right-56 h-[120%] w-6 bg-tm-accent/40" />
        <span aria-hidden className="tm-faixa absolute -top-10 right-72 h-[120%] w-2 bg-tm-accent-light/40" />
        <Marca claro />
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-medium text-white">Conteúdo de quem entende de diagnóstico.</h1>
          <p className="mt-4 text-tm-on-dark">
            Envie seus vídeos, acompanhe a aprovação e a edição, e veja suas metas e benefícios como parceiro Tecnomotor.
          </p>
        </div>
        <p className="relative text-xs text-tm-on-dark">Tecnomotor Eletrônica do Brasil S.A.</p>
      </div>

      <div className="flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-sm">
          <Marca className="mb-10 lg:hidden" />
          {USANDO_EMULADOR && (
            <Aviso tipo="info" titulo="Ambiente de teste" className="mb-6">
              Conectado aos emuladores locais do Firebase, não à produção.
            </Aviso>
          )}

          {modo === "entrar" ? (
            <form onSubmit={entrar} className="flex flex-col gap-4" noValidate>
              <div>
                <h2 className="text-2xl font-medium text-tm-navy">Entrar</h2>
                <p className="mt-1 text-sm text-tm-text-secondary">Use o e-mail cadastrado pela Tecnomotor.</p>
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
              <Botao type="submit" carregando={enviando} disabled={!email || !senha} icone={<LogIn className="size-4" />}>
                Entrar
              </Botao>
              <button
                type="button"
                className="text-sm text-tm-primary hover:underline"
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
                <h2 className="text-2xl font-medium text-tm-navy">Redefinir senha</h2>
                <p className="mt-1 text-sm text-tm-text-secondary">Enviamos um link para você criar uma senha nova.</p>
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
              <Botao type="submit" carregando={enviando} disabled={!email} icone={<Mail className="size-4" />}>
                Enviar link
              </Botao>
              <button type="button" className="flex items-center justify-center gap-2 text-sm text-tm-primary hover:underline" onClick={() => setModo("entrar")}>
                <KeyRound className="size-4" /> Voltar para o login
              </button>
            </form>
          )}
          <ConviteInstalar className="mt-10" />
        </div>
      </div>
    </div>
  );
}
