"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, CircleCheck, Search, UserPlus } from "lucide-react";
import { Aviso } from "@/components/ui/aviso";
import { Avatar, Botao, Entrada, Segmentos, Selecao, TituloPagina } from "@/components/ui/base";
import { Tabela } from "@/components/ui/tabela";
import { Tag } from "@/components/ui/tag";
import { videosPorUsuario } from "@/lib/agrupar";
import { useTodosUsuarios, useTodosVideos } from "@/lib/consultas";
import { contem, nomeExibicao, ultimoAcesso } from "@/lib/formato";
import { progressoDoMes, temMeta } from "@/lib/metas";
import { papel } from "@/lib/papeis";
import { NIVEIS_ACESSO } from "@/lib/tipos";
import { NovoUsuario } from "./novo-usuario";
import { rotaFicha } from "@/lib/caminho";

/** F10: lista com filtros e busca na hora; vídeos lidos uma vez para todas as linhas (sem N+1). */
export default function ListaUsuarios() {
  const usuarios = useTodosUsuarios();
  const videos = useTodosVideos();
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const [filtroPapel, setFiltroPapel] = useState("");
  const [situacao, setSituacao] = useState<"ativos" | "desativados" | "">("ativos");
  const [criando, setCriando] = useState(false);

  const porUsuario = videosPorUsuario(videos.dados);
  const filtrados = usuarios.dados
    .filter(
      (u) =>
        (!busca.trim() || contem(nomeExibicao(u), busca) || contem(u.email, busca)) &&
        (!filtroPapel || papel(u) === filtroPapel) &&
        (situacao === "" || (situacao === "ativos" ? u.status : !u.status)),
    )
    .sort((a, b) => nomeExibicao(a).localeCompare(nomeExibicao(b), "pt-BR"));

  return (
    <>
      <TituloPagina
        titulo="Usuários"
        acoes={
          <Botao icone={<UserPlus />} onClick={() => setCriando(true)}>
            Novo usuário
          </Botao>
        }
      />
      {usuarios.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os usuários" className="mb-6" />}

      <div className="mb-1 flex items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tm-neutral" />
          <Entrada
            type="search"
            aria-label="Buscar por nome ou e-mail"
            placeholder="Buscar por nome ou e-mail"
            className="pl-9"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="w-56 shrink-0">
          <Selecao aria-label="Filtrar por perfil" value={filtroPapel} onChange={(e) => setFiltroPapel(e.target.value)}>
            <option value="">Todos os perfis</option>
            {NIVEIS_ACESSO.map((n) => (
              <option key={n} value={n}>
                {n === "Usuário" ? "Parceiro" : n}
              </option>
            ))}
          </Selecao>
        </div>
        <div className="w-56 shrink-0">
          <Selecao aria-label="Filtrar por situação" value={situacao} onChange={(e) => setSituacao(e.target.value as typeof situacao)}>
            <option value="ativos">Ativos</option>
            <option value="desativados">Desativados</option>
            <option value="">Ativos e desativados</option>
          </Selecao>
        </div>
        {!usuarios.carregando && (
          <p className="ml-auto text-[13px] whitespace-nowrap text-tm-text-secondary" aria-live="polite">
            {filtrados.length === 1 ? "1 usuário" : `${filtrados.length} usuários`}
          </p>
        )}
      </div>

      <Tabela
        rotulo="Usuários"
        carregando={usuarios.carregando}
        linhas={filtrados}
        chave={(u) => u.id}
        aoClicar={(u) => router.push(rotaFicha(u.id))}
        vazio="Nenhum usuário encontrado com esses filtros."
        colunas={[
          {
            id: "nome",
            cabecalho: "Nome",
            largura: "w-[34%]",
            truncar: true,
            celula: (u) => (
              <span className="flex items-center gap-3">
                <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={34} tom="claro" />
                <span className="min-w-0">
                  <Link href={rotaFicha(u.id)} className="block truncate font-medium text-tm-black hover:underline">
                    {nomeExibicao(u)}
                  </Link>
                  <span className="block truncate text-[13px] text-tm-text-secondary">{u.email}</span>
                </span>
              </span>
            ),
          },
          {
            id: "perfil",
            cabecalho: "Perfil",
            celula: (u) => (papel(u) === "Usuário" ? "Parceiro" : papel(u)),
          },
          {
            id: "meta",
            cabecalho: "Meta do mês",
            celula: (u) => {
              if (!temMeta(u)) return <span className="text-tm-text-secondary">Sem meta</span>;
              const p = progressoDoMes(u, porUsuario.get(u.id) ?? []);
              return (
                <span className="flex items-center gap-3">
                  <Segmentos mini total={p.meta} cheios={p.enviados} rotulo={`${p.enviados} de ${p.meta} vídeos`} className="w-24" />
                  <span className="font-cond text-[15px] leading-none font-bold text-tm-black tabular-nums">
                    {p.enviados} <span className="font-medium text-tm-text-secondary">de {p.meta}</span>
                  </span>
                </span>
              );
            },
          },
          {
            id: "acesso",
            cabecalho: "Último acesso",
            celula: (u) => ultimoAcesso(u.ultimo_login),
          },
          {
            id: "situacao",
            cabecalho: "Situação",
            celula: (u) =>
              u.status ? (
                <Tag tom="verde" icone={CircleCheck}>
                  Ativo
                </Tag>
              ) : (
                <Tag tom="neutro" icone={Ban}>
                  Desativado
                </Tag>
              ),
          },
        ]}
      />

      <NovoUsuario aberto={criando} aoFechar={() => setCriando(false)} />
    </>
  );
}
