"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { CircleUserRound, Film, Gift, House, Upload, type LucideIcon } from "lucide-react";
import { AREAS_POR_PAPEL, papel } from "@/lib/papeis";
import { useUsuario } from "./auth-provider";
import { Marca } from "./marca";
import { ativo, TrocaArea } from "./navegacao";

interface Aba {
  href: string;
  rotulo: string;
  icone: LucideIcon;
  destaque?: boolean;
}

const ABAS: Aba[] = [
  { href: "/parceiro", rotulo: "Início", icone: House },
  { href: "/parceiro/historico", rotulo: "Vídeos", icone: Film },
  { href: "/parceiro/enviar", rotulo: "Enviar", icone: Upload, destaque: true },
  { href: "/parceiro/beneficios", rotulo: "Benefícios", icone: Gift },
  { href: "/conta", rotulo: "Conta", icone: CircleUserRound },
];

/**
 * Casca da área do parceiro, feita para o celular: barra grafite em cima e abas fixas embaixo,
 * com o Enviar em destaque no centro. No computador é a mesma coluna, centralizada.
 * O conteúdo já vem com a margem lateral (px-5); quem precisa ir até a borda usa -mx-5.
 */
export function CascaParceiro({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const usuario = useUsuario();
  const areas = AREAS_POR_PAPEL[papel(usuario)];

  return (
    <div className="min-h-dvh bg-tm-background-gray">
      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-white pb-[calc(76px+env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between gap-3 bg-tm-graphite px-5 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5">
          <Link href="/parceiro" aria-label="Início">
            <Marca claro />
          </Link>
          <TrocaArea areas={areas} atual="parceiro" />
        </header>
        <main className="flex-1 px-5 pt-6 pb-10">{children}</main>
      </div>

      <nav
        aria-label="Menu"
        className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-tm-surface-variant bg-white pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid h-[76px] grid-cols-5 px-1.5">
          {ABAS.map((a) => {
            const Icone = a.icone;
            const atual = ativo(pathname, a.href);
            return (
              <li key={a.href} className="h-full">
                <Link
                  href={a.href}
                  aria-current={atual ? "page" : undefined}
                  className={clsx(
                    "relative flex h-full flex-col items-center justify-end gap-[5px] pb-3.5 font-cond text-[11px] leading-none font-semibold tracking-[0.06em] uppercase",
                    atual || a.destaque ? "text-tm-black" : "text-tm-text-secondary",
                  )}
                >
                  {a.destaque ? (
                    <span
                      className={clsx(
                        "inclinado mb-px flex h-[46px] w-[60px] items-center justify-center rounded-m text-white",
                        atual ? "bg-tm-graphite" : "bg-tm-primary",
                      )}
                    >
                      <Icone aria-hidden className="desinclinado size-6" />
                    </span>
                  ) : (
                    <>
                      {atual && <span aria-hidden className="inclinado absolute top-2.5 h-1 w-[26px] bg-tm-primary" />}
                      <Icone aria-hidden className="size-[22px]" />
                    </>
                  )}
                  {a.rotulo}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
