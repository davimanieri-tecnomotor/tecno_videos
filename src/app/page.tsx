"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSessao } from "@/components/auth-provider";
import { Carregando } from "@/components/ui/base";
import { inicioDoPapel } from "@/lib/papeis";

/** Entrada: manda para o login ou para a página inicial do papel. */
export default function Inicio() {
  const { sessao } = useSessao();
  const router = useRouter();

  useEffect(() => {
    if (sessao.estado === "anonimo") router.replace("/login");
    if (sessao.estado === "logado" && sessao.usuario !== undefined) {
      router.replace(sessao.usuario ? inicioDoPapel(sessao.usuario) : "/conta");
    }
    if (sessao.estado === "logado" && sessao.erro) router.replace("/conta");
  }, [sessao, router]);

  return <Carregando className="min-h-screen" texto="Abrindo o Tecnomotor Vídeos…" />;
}
