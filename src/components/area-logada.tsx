"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import {
  CircleUserRound,
  Clapperboard,
  FileText,
  Film,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings2,
  Tags,
  Upload,
  Users,
  X,
} from "lucide-react";
import { aceitarTermo } from "@/lib/acoes";
import { mensagemDeErro } from "@/lib/erros";
import { nomeExibicao } from "@/lib/formato";
import { AREAS_POR_PAPEL, exigeTermo, papel, podeAcessar, termoAceito, TEXTO_TERMO, type Area } from "@/lib/papeis";
import type { Usuario } from "@/lib/tipos";
import { useSessao } from "./auth-provider";
import { Marca } from "./marca";
import { Aviso } from "./ui/aviso";
import { Avatar, Botao, Carregando } from "./ui/base";
import { useToast } from "./ui/toast";

interface ItemMenu {
  href: string;
  rotulo: string;
  icone: typeof Film;
}

const MENU: Record<Area, { titulo: string; itens: ItemMenu[] }> = {
  parceiro: {
    titulo: "Parceiro",
    itens: [
      { href: "/parceiro", rotulo: "Início", icone: LayoutDashboard },
      { href: "/parceiro/enviar", rotulo: "Enviar vídeo", icone: Upload },
      { href: "/parceiro/historico", rotulo: "Meus vídeos", icone: Film },
      { href: "/parceiro/contrato", rotulo: "Contrato e benefícios", icone: FileText },
    ],
  },
  admin: {
    titulo: "Administração",
    itens: [
      { href: "/admin", rotulo: "Painel", icone: LayoutDashboard },
      { href: "/admin/videos", rotulo: "Vídeos", icone: Clapperboard },
      { href: "/admin/usuarios", rotulo: "Usuários", icone: Users },
      { href: "/admin/configuracoes", rotulo: "Cadastros", icone: Settings2 },
    ],
  },
  gestor: {
    titulo: "Edição",
    itens: [
      { href: "/gestor", rotulo: "Quadro de edição", icone: ListChecks },
      { href: "/gestor/categorias", rotulo: "Categorias", icone: Tags },
    ],
  },
};

const RAIZES = new Set(["/parceiro", "/admin", "/gestor"]);

function ativo(pathname: string, href: string) {
  const p = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname; // o site usa barra no fim (/admin/)
  return RAIZES.has(href) ? p === href : p === href || p.startsWith(`${href}/`);
}

function Navegacao({ usuario, aoNavegar }: { usuario: Usuario; aoNavegar?: () => void }) {
  const pathname = usePathname();
  const { sair } = useSessao();
  const areas = AREAS_POR_PAPEL[papel(usuario)];
  const varias = areas.length > 1;

  const link = (i: ItemMenu) => {
    const Icone = i.icone;
    const atual = ativo(pathname, i.href);
    return (
      <Link
        key={i.href}
        href={i.href}
        onClick={aoNavegar}
        aria-current={atual ? "page" : undefined}
        className={clsx(
          "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
          atual ? "bg-tm-primary text-white" : "text-tm-on-dark hover:bg-white/10",
        )}
      >
        <Icone aria-hidden className="size-4" />
        {i.rotulo}
      </Link>
    );
  };

  return (
    <nav aria-label="Menu principal" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      {areas.map((a) => (
        <div key={a} className="flex flex-col gap-1">
          {varias && <p className="px-3 pb-1 text-xs tracking-wider text-tm-accent-light uppercase">{MENU[a].titulo}</p>}
          {MENU[a].itens.map(link)}
        </div>
      ))}
      <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-4">
        {link({ href: "/conta", rotulo: "Minha conta", icone: CircleUserRound })}
        <button
          type="button"
          onClick={() => sair()}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-tm-on-dark hover:bg-white/10"
        >
          <LogOut aria-hidden className="size-4" />
          Sair
        </button>
      </div>
    </nav>
  );
}

function Shell({ usuario, children }: { usuario: Usuario; children: React.ReactNode }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const nome = nomeExibicao(usuario);

  const rodapeUsuario = (
    <Link href="/conta" className="flex items-center gap-3 border-t border-white/10 px-5 py-4 hover:bg-white/5" onClick={() => setMenuAberto(false)}>
      <Avatar url={usuario.photo_url} nome={nome} tamanho={36} />
      <div className="min-w-0">
        <p className="truncate text-sm text-white">{nome}</p>
        <p className="truncate text-xs text-tm-accent-light">{papel(usuario)}</p>
      </div>
    </Link>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Menu lateral fixo no desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-tm-navy lg:flex">
        <div className="relative overflow-hidden px-5 py-5">
          <span aria-hidden className="tm-faixa absolute -top-4 right-6 h-24 w-3 bg-tm-primary/70" />
          <span aria-hidden className="tm-faixa absolute -top-4 right-12 h-24 w-1.5 bg-tm-accent/50" />
          <Marca claro />
        </div>
        <Navegacao usuario={usuario} />
        {rodapeUsuario}
      </aside>

      {/* Barra superior e gaveta no celular */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-tm-navy px-4 py-3 lg:hidden">
        <Marca claro />
        <button type="button" onClick={() => setMenuAberto(true)} aria-label="Abrir menu" className="rounded p-2 text-white hover:bg-white/10">
          <Menu className="size-6" />
        </button>
      </header>
      {menuAberto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Fechar menu" className="absolute inset-0 bg-tm-navy/60" onClick={() => setMenuAberto(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-tm-navy">
            <div className="flex items-center justify-between px-5 py-4">
              <Marca claro />
              <button type="button" onClick={() => setMenuAberto(false)} aria-label="Fechar menu" className="rounded p-1 text-white hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            <Navegacao usuario={usuario} aoNavegar={() => setMenuAberto(false)} />
            {rodapeUsuario}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}

function TelaCheia({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-tm-background-gray p-4">
      <span aria-hidden className="tm-faixa tm-gradiente absolute -top-20 -left-24 h-[140%] w-40 opacity-90" />
      <div className="relative w-full max-w-2xl">{children}</div>
    </div>
  );
}

function TelaBloqueio({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const { sair } = useSessao();
  return (
    <TelaCheia>
      <div className="rounded-xl border border-tm-surface-variant bg-white p-6 shadow-sm">
        <Marca className="mb-6" />
        <Aviso tipo="alerta" titulo={titulo}>
          {children}
        </Aviso>
        <Botao className="mt-6" variante="secundario" icone={<LogOut className="size-4" />} onClick={() => sair()}>
          Sair
        </Botao>
      </div>
    </TelaCheia>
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
    <TelaCheia>
      <div className="rounded-xl border border-tm-surface-variant bg-white p-6 shadow-sm">
        <Marca className="mb-6" />
        <h1 className="text-xl font-medium text-tm-navy">Termo de autorização de uso de imagem</h1>
        <p className="mt-1 text-sm text-tm-text-secondary">Para enviar vídeos, leia e aceite o termo abaixo.</p>
        <div className="mt-4 max-h-80 overflow-y-auto rounded-lg bg-tm-background-gray p-4 text-sm whitespace-pre-line">{TEXTO_TERMO}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Botao variante="secundario" onClick={() => sair()} disabled={gravando}>
            Recusar e sair
          </Botao>
          <Botao onClick={aceitar} carregando={gravando}>
            Li e aceito os termos
          </Botao>
        </div>
      </div>
    </TelaCheia>
  );
}

/**
 * Portão da área logada: sessão, cadastro, conta ativa, papel com acesso e termo.
 * Durante a pré-renderização a sessão está "carregando", então só o indicador entra no HTML estático.
 */
export function AreaLogada({ children }: { children: React.ReactNode }) {
  const { sessao } = useSessao();
  const router = useRouter();

  useEffect(() => {
    if (sessao.estado === "anonimo") router.replace("/login");
  }, [sessao.estado, router]);

  if (sessao.estado !== "logado") return <Carregando className="min-h-screen" texto="Verificando sua sessão…" />;
  if (sessao.erro)
    return (
      <TelaBloqueio titulo="Não foi possível ler o seu cadastro">
        {mensagemDeErro(sessao.erro)}
      </TelaBloqueio>
    );
  if (sessao.usuario === undefined) return <Carregando className="min-h-screen" texto="Carregando seu cadastro…" />;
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
  return <Shell usuario={u}>{children}</Shell>;
}

/** Restringe uma área a papéis que a acessam. A autorização de verdade é das regras do Firebase. */
export function Restrito({ area, children }: { area: Area; children: React.ReactNode }) {
  const { sessao } = useSessao();
  const usuario = sessao.estado === "logado" ? (sessao.usuario ?? null) : null;
  if (!podeAcessar(usuario, area))
    return (
      <Aviso tipo="erro" titulo="Sem acesso a esta área">
        O seu perfil não tem acesso a esta página.{" "}
        <Link href="/" className="font-medium text-tm-primary underline">
          Voltar ao início
        </Link>
      </Aviso>
    );
  return <>{children}</>;
}
