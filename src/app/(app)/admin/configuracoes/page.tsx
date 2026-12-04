"use client";

import { useState } from "react";
import { CadastroCatalogo, CadastroProdutos, CadastroProdutosTicket } from "@/components/cadastros";
import { Abas, CabecalhoPagina } from "@/components/ui/base";
import { useTodosTickets, useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { COL } from "@/lib/db";

type Aba = "perfil" | "videos" | "produtos";

/** F17: cadastros auxiliares numa página só, sem o pingue-pongue de diálogos do app original. */
export default function Cadastros() {
  const [aba, setAba] = useState<Aba>("perfil");
  const usuarios = useTodosUsuarios();
  const videos = useTodosVideos(aba === "videos");
  const tickets = useTodosTickets(aba === "produtos");

  const contaUsuarios = (campo: "especialidades" | "tipo_user" | "regiaoAtuacao") => (nome: string) =>
    usuarios.dados.filter((u) => u[campo].includes(nome)).length;

  return (
    <>
      <CabecalhoPagina titulo="Cadastros" subtitulo="Opções usadas nas fichas, nas entregas e nos benefícios." />
      <Abas
        abas={[
          { id: "perfil", rotulo: "Perfil do parceiro" },
          { id: "videos", rotulo: "Vídeos" },
          { id: "produtos", rotulo: "Produtos e cupons" },
        ]}
        ativa={aba}
        aoMudar={setAba}
      />
      {aba === "perfil" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <CadastroCatalogo colecao={COL.especialidade} titulo="Especialidades" singular="Especialidade" usos={contaUsuarios("especialidades")} />
          <CadastroCatalogo colecao={COL.tipoUsuario} titulo="Tipos de usuário" singular="Tipo de usuário" usos={contaUsuarios("tipo_user")} />
          <CadastroCatalogo colecao={COL.regiao} titulo="Regiões de atuação" singular="Região" usos={contaUsuarios("regiaoAtuacao")} />
        </div>
      )}
      {aba === "videos" && (
        <div className="max-w-xl">
          <CadastroCatalogo
            colecao={COL.categoriaVideo}
            titulo="Categorias de vídeo"
            singular="Categoria"
            usos={(nome) => videos.dados.filter((v) => v.categoria.includes(nome)).length}
          />
        </div>
      )}
      {aba === "produtos" && (
        <div className="flex flex-col gap-6">
          <CadastroProdutos usos={(id) => usuarios.dados.filter((u) => u.produtos.some((r) => r.id === id)).length} />
          <CadastroProdutosTicket usos={(idCustom) => tickets.dados.filter((t) => t.id_produto_custom === idCustom).length} />
        </div>
      )}
    </>
  );
}
