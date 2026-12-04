"use client";

import { CadastroCatalogo } from "@/components/cadastros";
import { CabecalhoPagina } from "@/components/ui/base";
import { useTodosVideos } from "@/lib/consultas";
import { COL } from "@/lib/db";

export default function CategoriasGestor() {
  const videos = useTodosVideos();
  return (
    <>
      <CabecalhoPagina titulo="Categorias de vídeo" subtitulo="Opções usadas ao finalizar a edição." />
      <div className="max-w-xl">
        <CadastroCatalogo
          colecao={COL.categoriaVideo}
          titulo="Categorias"
          singular="Categoria"
          usos={(nome) => videos.dados.filter((v) => v.categoria.includes(nome)).length}
        />
      </div>
    </>
  );
}
