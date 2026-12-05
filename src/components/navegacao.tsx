"use client";

import Link from "next/link";
import { clsx } from "clsx";
import type { Area } from "@/lib/papeis";

export const RAIZ_AREA: Record<Area, string> = { admin: "/admin", gestor: "/gestor", parceiro: "/parceiro" };
const NOME_AREA: Record<Area, string> = { admin: "Admin", gestor: "Edição", parceiro: "Parceiro" };
const RAIZES = new Set(Object.values(RAIZ_AREA));

/** Item do menu está ativo? As raízes das áreas só na página exata; o resto também nas subpáginas. */
export function ativo(pathname: string, href: string) {
  const p = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname; // o site usa barra no fim (/admin/)
  return RAIZES.has(href) ? p === href : p === href || p.startsWith(`${href}/`);
}

/** Troca de área para quem vê mais de uma (conta Teste). Fica na barra grafite. */
export function TrocaArea({ areas, atual }: { areas: Area[]; atual?: Area }) {
  if (areas.length < 2) return null;
  return (
    <nav aria-label="Trocar de área" className="flex h-8 items-center gap-0.5 rounded-p bg-white/10 p-0.5">
      {areas.map((a) => (
        <Link
          key={a}
          href={RAIZ_AREA[a]}
          aria-current={a === atual ? "page" : undefined}
          className={clsx(
            "flex h-full items-center rounded-[2px] px-2.5 font-cond text-[11px] font-semibold tracking-[0.08em] uppercase",
            a === atual ? "bg-tm-accent text-tm-black" : "text-tm-on-dark hover:text-white",
          )}
        >
          {NOME_AREA[a]}
        </Link>
      ))}
    </nav>
  );
}
