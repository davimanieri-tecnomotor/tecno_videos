"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { LogOut } from "lucide-react";
import { nomeExibicao } from "@/lib/formato";
import { AREAS_POR_PAPEL, papel } from "@/lib/papeis";
import { useSessao, useUsuario } from "./auth-provider";
import { Marca } from "./marca";
import { ativo, RAIZ_AREA, TrocaArea } from "./navegacao";
import { TelaMarca, TituloTela } from "./tela-marca";
import { Avatar, Botao } from "./ui/base";

type AreaEquipe = "admin" | "gestor";

const MENU: Record<AreaEquipe, { href: string; rotulo: string }[]> = {
  admin: [
    { href: "/admin", rotulo: "Painel" },
    { href: "/admin/videos", rotulo: "Vídeos" },
    { href: "/admin/usuarios", rotulo: "Usuários" },
    { href: "/admin/configuracoes", rotulo: "Cadastros" },
  ],
  gestor: [
    { href: "/gestor", rotulo: "Quadro" },
    { href: "/gestor/categorias", rotulo: "Categorias" },
  ],
};

const CHAVE_CONTINUAR = "tm-equipe-tela-pequena";

/**
 * Casca do admin e do gestor, feita para o computador: barra grafite em cima, com o menu
 * da área, a conta e o Sair; o conteúdo usa a largura toda (até 1440 px) para as tabelas.
 * Abaixo de 1024 px mostra um aviso, com a opção de continuar mesmo assim (aprovação urgente).
 */
export function CascaEquipe({ area, children }: { area: AreaEquipe; children: React.ReactNode }) {
  const pathname = usePathname();
  const usuario = useUsuario();
  const { sair } = useSessao();
  const areas = AREAS_POR_PAPEL[papel(usuario)];
  const nome = nomeExibicao(usuario);
  // Só roda no navegador: a área logada não entra no HTML estático (fica no "Verificando sua sessão").
  const [continuar, setContinuar] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(CHAVE_CONTINUAR) === "1");

  return (
    <>
      {!continuar && (
        <div className="lg:hidden">
          <TelaMarca>
            <TituloTela>Esta área foi feita para o computador</TituloTela>
            <p className="mt-3 text-[15px] leading-relaxed">
              As tabelas e o quadro precisam de uma tela larga. Abra o Tecnomotor Vídeos no computador ou continue assim mesmo, se for algo rápido.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Botao
                variante="secundario"
                onClick={() => {
                  sessionStorage.setItem(CHAVE_CONTINUAR, "1");
                  setContinuar(true);
                }}
              >
                Continuar mesmo assim
              </Botao>
              <Botao variante="fantasma" icone={<LogOut />} onClick={() => sair()}>
                Sair
              </Botao>
            </div>
          </TelaMarca>
        </div>
      )}

      <div className={clsx("min-h-dvh bg-white", !continuar && "hidden lg:block")}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-10 bg-tm-graphite px-8">
          <Link href={RAIZ_AREA[area]} aria-label="Início da área" className="shrink-0">
            <Marca claro />
          </Link>
          <nav aria-label="Menu principal" className="flex h-full gap-1">
            {MENU[area].map((i) => {
              const atual = ativo(pathname, i.href);
              return (
                <Link
                  key={i.href}
                  href={i.href}
                  aria-current={atual ? "page" : undefined}
                  className={clsx(
                    "relative flex items-center px-4 font-cond text-sm font-semibold tracking-[0.08em] uppercase focus-visible:-outline-offset-2",
                    atual
                      ? "text-white after:absolute after:inset-x-3.5 after:bottom-0 after:h-1 after:-skew-x-[29deg] after:bg-tm-accent"
                      : "text-tm-on-dark hover:text-white",
                  )}
                >
                  {i.rotulo}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-5">
            <TrocaArea areas={areas} atual={area} />
            <Link
              href="/conta"
              aria-current={ativo(pathname, "/conta") ? "page" : undefined}
              className="flex items-center gap-3 rounded-p py-1 pr-1 pl-2 hover:bg-white/10"
            >
              <span className="text-right text-sm leading-tight text-white">
                {nome}
                <small className="block font-cond text-[11px] font-semibold tracking-[0.08em] text-tm-accent-light uppercase">{papel(usuario)}</small>
              </span>
              <Avatar url={usuario.photo_url} nome={nome} tamanho={32} tom="azul" />
            </Link>
            <button type="button" onClick={() => sair()} aria-label="Sair" title="Sair" className="rounded-p p-2 text-tm-on-dark hover:bg-white/10 hover:text-white">
              <LogOut className="size-5" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-8 pt-7 pb-14">{children}</main>
      </div>
    </>
  );
}
