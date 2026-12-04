"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, UserPlus } from "lucide-react";
import { CamposUsuario, FICHA_VAZIA } from "@/components/campos-usuario";
import { Aviso } from "@/components/ui/aviso";
import { Botao, Campo, classeBotao, Entrada } from "@/components/ui/base";
import { Dialogo } from "@/components/ui/dialogo";
import { useToast } from "@/components/ui/toast";
import { criarUsuario, type CamposFicha } from "@/lib/acoes";
import { linkWhatsApp } from "@/lib/formato";
import { comBase, rotaFicha } from "@/lib/caminho";

/**
 * F10 por convite: ninguém digita nem vê senha (corrige B-S3). A pessoa recebe o e-mail
 * de definição de senha; a mensagem de WhatsApp só avisa que o acesso foi criado.
 */
export function NovoUsuario({ aberto, aoFechar }: { aberto: boolean; aoFechar: () => void }) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [ficha, setFicha] = useState<CamposFicha>(FICHA_VAZIA);
  const [gravando, setGravando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [criado, setCriado] = useState<{ uid: string; email: string; nome: string; telefone: string; convite: boolean } | null>(null);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  function fechar() {
    setEmail("");
    setFicha(FICHA_VAZIA);
    setErro(null);
    setCriado(null);
    aoFechar();
  }

  async function criar() {
    setErro(null);
    if (!emailValido) return setErro("Informe um e-mail válido.");
    if (!ficha.display_name.trim()) return setErro("Informe o nome.");
    setGravando(true);
    try {
      const r = await criarUsuario({ ...ficha, email });
      setCriado({ uid: r.uid, email: email.trim().toLowerCase(), nome: ficha.display_name.trim(), telefone: ficha.phone_number, convite: r.conviteEnviado });
      toast.sucesso("Usuário criado.");
    } catch (e) {
      const msg = (e as { code?: string }).code === "auth/email-already-in-use" ? "Já existe uma conta com este e-mail." : null;
      setErro(msg ?? (e instanceof Error ? e.message : String(e)));
    } finally {
      setGravando(false);
    }
  }

  if (criado) {
    const urlLogin = typeof window !== "undefined" ? `${window.location.origin}${comBase("/login/")}` : comBase("/login/");
    const whats = linkWhatsApp(
      criado.telefone,
      `Olá, ${criado.nome.split(" ")[0]}! Seu acesso ao Tecnomotor Vídeos foi criado. Enviamos para ${criado.email} um e-mail para você definir a sua senha. Depois é só entrar em ${urlLogin}`,
    );
    return (
      <Dialogo aberto={aberto} aoFechar={fechar} titulo="Usuário criado">
        <div className="flex flex-col gap-4">
          {criado.convite ? (
            <Aviso tipo="sucesso" titulo="Convite enviado">
              {criado.email} recebeu o e-mail para definir a senha. O link vale por tempo limitado; se vencer, a pessoa usa &quot;Esqueci minha senha&quot; no login.
            </Aviso>
          ) : (
            <Aviso tipo="alerta" titulo="Conta criada, mas o e-mail de convite não saiu">
              Peça para a pessoa usar &quot;Esqueci minha senha&quot; na tela de login com o e-mail {criado.email}.
            </Aviso>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Link href={rotaFicha(criado.uid)} className={classeBotao("secundario")} onClick={fechar}>
              Abrir a ficha
            </Link>
            {whats && (
              <a href={whats} target="_blank" rel="noreferrer" className={classeBotao("primario")}>
                <MessageCircle aria-hidden className="size-4" /> Avisar no WhatsApp
              </a>
            )}
          </div>
        </div>
      </Dialogo>
    );
  }

  return (
    <Dialogo
      aberto={aberto}
      aoFechar={fechar}
      titulo="Novo usuário"
      largura="lg"
      bloqueado={gravando}
      rodape={
        <>
          <Botao variante="secundario" onClick={fechar} disabled={gravando}>
            Cancelar
          </Botao>
          <Botao onClick={criar} carregando={gravando} icone={<UserPlus className="size-4" />}>
            Criar e enviar convite
          </Botao>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Campo rotulo="E-mail de acesso" obrigatorio ajuda="A pessoa recebe neste e-mail o link para criar a senha.">
          {(id, desc) => <Entrada id={id} aria-describedby={desc} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Campo>
        <CamposUsuario valor={ficha} aoMudar={setFicha} />
        {erro && <Aviso tipo="erro" titulo={erro} />}
      </div>
    </Dialogo>
  );
}
