"use client";

import { CadastroCatalogo } from "@/components/cadastros";
import { TituloPagina } from "@/components/ui/base";
import { useTodosVideos } from "@/lib/consultas";
import { COL } from "@/lib/db";

export default function CategoriasGestor() {
  const videos = useTodosVideos();
  return (
    <>
      <TituloPagina titulo="Categorias de vídeo" />
      <div className="max-w-md">
        <CadastroCatalogo
          colecao={COL.categoriaVideo}
          titulo="Categorias usadas ao finalizar a edição"
          singular="Categoria"
          usos={(nome) => videos.dados.filter((v) => v.categoria.includes(nome)).length}
        />
      </div>
    </>
  );
}
