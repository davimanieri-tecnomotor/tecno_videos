"use client";

import { useUsuario } from "@/components/auth-provider";
import { CascaEquipe } from "@/components/casca-equipe";
import { CascaParceiro } from "@/components/casca-parceiro";
import { AREAS_POR_PAPEL, papel } from "@/lib/papeis";

/** A Conta é de todos os papéis: quem é da equipe vê o menu do computador, o parceiro o do celular. */
export default function LayoutConta({ children }: { children: React.ReactNode }) {
  const areas = AREAS_POR_PAPEL[papel(useUsuario())];
  const equipe = areas.find((a) => a === "admin" || a === "gestor");
  if (equipe) return <CascaEquipe area={equipe}>{children}</CascaEquipe>;
  return <CascaParceiro>{children}</CascaParceiro>;
}
