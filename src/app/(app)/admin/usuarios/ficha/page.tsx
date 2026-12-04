import { Suspense } from "react";
import { Carregando } from "@/components/ui/base";
import { FichaUsuario } from "./ficha-usuario";

export default function PaginaFicha() {
  // O id vem da query (useSearchParams), que precisa de Suspense para gerar o HTML estático.
  return (
    <Suspense fallback={<Carregando />}>
      <FichaUsuario />
    </Suspense>
  );
}
