"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Carregando } from "@/components/ui/base";

/** Endereço antigo ("Contrato e benefícios"). O site é estático, então o redirecionamento é no navegador. */
export default function ContratoAntigo() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/parceiro/beneficios");
  }, [router]);
  return <Carregando />;
}
