import { Suspense } from "react";
import { Carregando } from "@/components/ui/base";
import { FormularioEnvio } from "./formulario-envio";

export default function PaginaEnviar() {
  // useSearchParams (sugestão e reenvio) precisa de Suspense para gerar o HTML estático.
  return (
    <Suspense fallback={<Carregando />}>
      <FormularioEnvio />
    </Suspense>
  );
}
