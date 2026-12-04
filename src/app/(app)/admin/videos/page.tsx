import { Suspense } from "react";
import { Carregando } from "@/components/ui/base";
import { ListaVideos } from "./lista-videos";

export default function PaginaVideos() {
  return (
    <Suspense fallback={<Carregando />}>
      <ListaVideos />
    </Suspense>
  );
}
