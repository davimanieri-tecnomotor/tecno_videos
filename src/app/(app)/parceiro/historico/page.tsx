import { Suspense } from "react";
import { Carregando } from "@/components/ui/base";
import { ListaHistorico } from "./lista-historico";

export default function PaginaHistorico() {
  return (
    <Suspense fallback={<Carregando />}>
      <ListaHistorico />
    </Suspense>
  );
}
