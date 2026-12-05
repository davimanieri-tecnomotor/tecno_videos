"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { aceitarTermo } from "@/lib/acoes";
import { mensagemDeErro } from "@/lib/erros";
import { AREAS_POR_PAPEL, exigeTermo, inicioDoPapel, papel, podeAcessar, termoAceito, TEXTO_TERMO, type Area } from "@/lib/papeis";
import type { Usuario } from "@/lib/tipos";
import { useSessao } from "./auth-provider";
import { TelaMarca, TituloTela } from "./tela-marca";
import { Botao, Carregando, classeBotao } from "./ui/base";
import { useToast } from "./ui/toast";

function TelaBloqueio({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const { sair } = useSessao();
  return (
    <TelaMarca>
      <TituloTela>{titulo}</TituloTela>
      <p className="mt-3 text-[15px] leading-relaxed">{children}</p>
      <Botao className="mt-6" variante="secundario" icone={<LogOut />} onClick={() => sair()}>
        Sair
      </Botao>
    </TelaMarca>
  );
}

/** Termo de imagem obrigatório (F2). Aceitar grava a versão; recusar desloga. */
function TelaTermo({ usuario }: { usuario: Usuario }) {
  const { sair } = useSessao();
  const toast = useToast();
  const [gravando, setGravando] = useState(false);

  async function aceitar() {
    setGravando(true);
    try {
      await aceitarTermo(usuario.id);
    } catch (e) {
      toast.erro(e);
      setGravando(false);
    }
  }

  return (
    <TelaMarca largura="larga">
      <p className="rotulo mb-2 text-tm-text-secondary">Antes de enviar vídeos</p>
      <TituloTela>Termo de uso de imagem</TituloTela>
      <div className="mt-5 max-h-[45dvh] overflow-y-auto rounded-l-m bg-tm-background-gray p-4 text-[15px] leading-relaxed whitespace-pre-line">{TEXTO_TERMO}</div>
      <div className="mt-6 flex flex-wrap-reverse items-center justify-end gap-3">
        <Botao variante="fantasma" onClick={() => sair()} disabled={gravando}>
          Recusar e sair
        </Botao>
        <Botao onClick={aceitar} carregando={gravando}>
          Li e aceito o termo
        </Botao>
      </div>
    </TelaMarca>
  );
}

/**
 * Portão da área logada: sessão, cadastro, conta ativa, papel com acesso e termo.
 * A casca (menu) fica nos layouts de cada área: o parceiro usa a do celular, a equipe a do computador.
 * Durante a pré-renderização a sessão está "carregando", então só o indicador entra no HTML estático.
 */
export function AreaLogada({ children }: { children: React.ReactNode }) {
  const { sessao } = useSessao();
  const router = useRouter();

  useEffect(() => {
    if (sessao.estado === "anonimo") router.replace("/login");
  }, [sessao.estado, router]);

  if (sessao.estado !== "logado") return <Carregando className="min-h-dvh" texto="Verificando sua sessão…" />;
  if (sessao.erro) return <TelaBloqueio titulo="Não foi possível ler o seu cadastro">{mensagemDeErro(sessao.erro)}</TelaBloqueio>;
  if (sessao.usuario === undefined) return <Carregando className="min-h-dvh" texto="Carregando seu cadastro…" />;
  const u = sessao.usuario;
  if (u === null)
    return (
      <TelaBloqueio titulo="Conta sem cadastro">
        O login {sessao.authUser.email} existe, mas não tem cadastro no Tecnomotor Vídeos. Peça a um administrador para criar o seu acesso.
      </TelaBloqueio>
    );
  if (!u.status)
    return (
      <TelaBloqueio titulo="Conta desativada">
        Seu acesso está desativado. Se acha que é um engano, fale com a equipe Tecnomotor que acompanha os parceiros.
      </TelaBloqueio>
    );
  if (AREAS_POR_PAPEL[papel(u)].length === 0)
    return (
      <TelaBloqueio titulo="Acesso ainda não liberado">
        Seu cadastro existe, mas o seu perfil ({u.nivel_acesso || "sem perfil"}) ainda não tem acesso às áreas do sistema. A equipe Tecnomotor libera o acesso quando a
        parceria começar.
      </TelaBloqueio>
    );
  if (exigeTermo(u) && !termoAceito(u)) return <TelaTermo usuario={u} />;
  return <>{children}</>;
}

/** Restringe uma área a papéis que a acessam. A autorização de verdade é das regras do Firebase. */
export function Restrito({ area, children }: { area: Area; children: React.ReactNode }) {
  const { sessao } = useSessao();
  const usuario = sessao.estado === "logado" ? (sessao.usuario ?? null) : null;
  if (!podeAcessar(usuario, area))
    return (
      <TelaMarca>
        <TituloTela>Sem acesso a esta área</TituloTela>
        <p className="mt-3 text-[15px] leading-relaxed">O seu perfil não tem acesso a esta página.</p>
        <Link href={usuario ? inicioDoPapel(usuario) : "/"} className={classeBotao("primario", "m") + " mt-6"}>
          Voltar ao início
        </Link>
      </TelaMarca>
    );
  return <>{children}</>;
}
