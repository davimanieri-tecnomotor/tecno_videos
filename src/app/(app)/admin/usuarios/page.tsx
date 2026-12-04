"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, UserPlus, Users } from "lucide-react";
import { IconeSeveridade, Aviso } from "@/components/ui/aviso";
import { Avatar, Botao, CabecalhoPagina, Carregando, Cartao, Entrada, Selecao, Vazio } from "@/components/ui/base";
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
  const [busca, setBusca] = useState("");
  const [filtroPapel, setFiltroPapel] = useState("");
  const [situacao, setSituacao] = useState<"ativos" | "desativados" | "">("ativos");
  const [criando, setCriando] = useState(false);

  const porUsuario = videosPorUsuario(videos.dados);
  const filtrados = usuarios.dados.filter(
    (u) =>
      (!busca.trim() || contem(nomeExibicao(u), busca) || contem(u.email, busca)) &&
      (!filtroPapel || papel(u) === filtroPapel) &&
      (situacao === "" || (situacao === "ativos" ? u.status : !u.status)),
  );

  return (
    <>
      <CabecalhoPagina
        titulo="Usuários"
        subtitulo="Parceiros, administradores e gestores."
        acoes={
          <Botao icone={<UserPlus className="size-4" />} onClick={() => setCriando(true)}>
            Novo usuário
          </Botao>
        }
      />
      {usuarios.erro && <Aviso tipo="erro" titulo="Não foi possível carregar os usuários" className="mb-6" />}

      <Cartao>
        <div className="mb-4 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <div className="relative">
            <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tm-neutral" />
            <Entrada aria-label="Buscar por nome ou e-mail" placeholder="Buscar por nome ou e-mail" className="pl-9" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          <Selecao aria-label="Filtrar por perfil" value={filtroPapel} onChange={(e) => setFiltroPapel(e.target.value)}>
            <option value="">Todos os perfis</option>
            {NIVEIS_ACESSO.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Selecao>
          <Selecao aria-label="Filtrar por situação" value={situacao} onChange={(e) => setSituacao(e.target.value as typeof situacao)}>
            <option value="ativos">Ativos</option>
            <option value="desativados">Desativados</option>
            <option value="">Todos</option>
          </Selecao>
        </div>

        {usuarios.carregando ? (
          <Carregando />
        ) : filtrados.length === 0 ? (
          <Vazio icone={<Users className="size-8" />} titulo="Nenhum usuário encontrado" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-tm-surface-variant text-xs text-tm-text-secondary">
                  <th className="py-2 pr-3 font-medium">Nome</th>
                  {/* No celular só nome e meta viram colunas; perfil e situação vão embaixo do e-mail. */}
                  <th className="hidden py-2 pr-3 font-medium sm:table-cell">Perfil</th>
                  <th className="py-2 pr-3 font-medium">Meta do mês</th>
                  <th className="hidden py-2 pr-3 font-medium md:table-cell">Último acesso</th>
                  <th className="hidden py-2 font-medium sm:table-cell">Situação</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((u) => {
                  const p = progressoDoMes(u, porUsuario.get(u.id) ?? []);
                  return (
                    <tr key={u.id} className="border-b border-tm-background-gray hover:bg-tm-background-gray">
                      <td className="py-2 pr-3">
                        <Link href={rotaFicha(u.id)} className="flex items-center gap-3">
                          <Avatar url={u.photo_url} nome={nomeExibicao(u)} tamanho={36} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-tm-primary hover:underline">{nomeExibicao(u)}</span>
                            <span className="block truncate text-xs text-tm-text-secondary">{u.email}</span>
                            <span className="block text-xs text-tm-text-secondary sm:hidden">
                              {papel(u)}
                              {!u.status && " · Desativado"}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="hidden py-2 pr-3 whitespace-nowrap sm:table-cell">{papel(u)}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {temMeta(u) ? (
                          <span className="inline-flex items-center gap-1">
                            {p.atingida && <IconeSeveridade tipo="sucesso" className="size-4" />}
                            {p.enviados}/{p.meta}
                          </span>
                        ) : (
                          <span className="text-tm-text-secondary">Sem meta</span>
                        )}
                      </td>
                      <td className="hidden py-2 pr-3 whitespace-nowrap md:table-cell">{ultimoAcesso(u.ultimo_login)}</td>
                      <td className="hidden py-2 whitespace-nowrap sm:table-cell">
                        <span className="inline-flex items-center gap-1">
                          <IconeSeveridade tipo={u.status ? "sucesso" : "alerta"} className="size-4" />
                          {u.status ? "Ativo" : "Desativado"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Cartao>

      <NovoUsuario aberto={criando} aoFechar={() => setCriando(false)} />
    </>
  );
}
