"use client";

import { COL } from "@/lib/db";
import type { CamposFicha } from "@/lib/acoes";
import { useCatalogo } from "@/lib/consultas";
import { CONTRATOS, NIVEIS_ACESSO } from "@/lib/tipos";
import { AreaTexto, Campo, Chips, Entrada, Selecao } from "./ui/base";

export const FICHA_VAZIA: CamposFicha = {
  display_name: "",
  phone_number: "",
  nivel_acesso: "Usuário",
  observacao: "",
  meta: 0,
  contrato: "Pendente",
  status: true,
  especialidades: [],
  tipo_user: [],
  regiaoAtuacao: [],
};

const DESCRICAO_PAPEL: Record<string, string> = {
  "Usuário": "Envia vídeos e vê metas e benefícios.",
  Administrador: "Aprova vídeos e administra parceiros e cadastros.",
  "Gestor de vídeos": "Edita os vídeos aceitos e entrega o link final.",
  Teste: "Conta de QA: acessa todas as áreas.",
  "Possível parceiro": "Parceiro em prospecção: entra, mas ainda sem acesso às áreas.",
};

/**
 * Campos da ficha do usuário, usados na criação e na edição. Catálogos ligados por nome (compatível com o Flutter).
 * `edicao`: ficha que já existe, em que mudar a meta fica registrado no histórico (spec 001).
 */
export function CamposUsuario({ valor, aoMudar, edicao }: { valor: CamposFicha; aoMudar: (v: CamposFicha) => void; edicao?: boolean }) {
  const especialidades = useCatalogo(COL.especialidade);
  const tipos = useCatalogo(COL.tipoUsuario);
  const regioes = useCatalogo(COL.regiao);
  const set = <K extends keyof CamposFicha>(k: K, v: CamposFicha[K]) => aoMudar({ ...valor, [k]: v });
  const papelConhecido = (NIVEIS_ACESSO as readonly string[]).includes(valor.nivel_acesso);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Campo rotulo="Nome" obrigatorio>
          {(id) => <Entrada id={id} value={valor.display_name} onChange={(e) => set("display_name", e.target.value)} />}
        </Campo>
        <Campo rotulo="Telefone (WhatsApp)" ajuda="Com DDD.">
          {(id, desc) => <Entrada id={id} aria-describedby={desc} type="tel" value={valor.phone_number} onChange={(e) => set("phone_number", e.target.value)} />}
        </Campo>
        <Campo rotulo="Perfil de acesso" ajuda={DESCRICAO_PAPEL[valor.nivel_acesso] ?? "Perfil desconhecido: sem acesso às áreas."}>
          {(id, desc) => (
            <Selecao id={id} aria-describedby={desc} value={valor.nivel_acesso} onChange={(e) => set("nivel_acesso", e.target.value)}>
              {!papelConhecido && <option value={valor.nivel_acesso}>{valor.nivel_acesso || "Sem perfil"}</option>}
              {NIVEIS_ACESSO.map((n) => (
                <option key={n} value={n}>
                  {n === "Usuário" ? "Parceiro" : n}
                </option>
              ))}
            </Selecao>
          )}
        </Campo>
        <Campo
          rotulo="Meta mensal de vídeos"
          ajuda={edicao ? "0 = sem meta. A meta nova já vale para este mês; os meses fechados continuam com a meta de cada um." : "0 = sem meta."}
        >
          {(id, desc) => (
            <Entrada
              id={id}
              aria-describedby={desc}
              type="number"
              min={0}
              max={100}
              value={Math.max(0, valor.meta)}
              onChange={(e) => set("meta", Math.max(0, Math.round(Number(e.target.value) || 0)))}
            />
          )}
        </Campo>
        <Campo rotulo="Contrato">
          {(id) => (
            <Selecao id={id} value={valor.contrato} onChange={(e) => set("contrato", e.target.value)}>
              {CONTRATOS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Selecao>
          )}
        </Campo>
        <div className="flex flex-col gap-1.5">
          <span className="font-cond text-[13px] leading-none font-semibold tracking-[0.06em] text-tm-black uppercase">Situação da conta</span>
          <label className="flex h-11 cursor-pointer items-center gap-3 text-[15px] text-tm-black">
            <input type="checkbox" className="size-[18px] accent-tm-primary" checked={valor.status} onChange={(e) => set("status", e.target.checked)} />
            {valor.status ? "Ativa: pode entrar no sistema" : "Desativada: o login é bloqueado"}
          </label>
        </div>
      </div>
      <Chips rotulo="Especialidades" opcoes={especialidades.dados.map((i) => i.nome)} valor={valor.especialidades} aoMudar={(v) => set("especialidades", v)} />
      <Chips rotulo="Tipo de usuário" opcoes={tipos.dados.map((i) => i.nome)} valor={valor.tipo_user} aoMudar={(v) => set("tipo_user", v)} />
      <Chips rotulo="Região de atuação" opcoes={regioes.dados.map((i) => i.nome)} valor={valor.regiaoAtuacao} aoMudar={(v) => set("regiaoAtuacao", v)} />
      <Campo rotulo="Observações internas">
        {(id) => <AreaTexto id={id} value={valor.observacao} onChange={(e) => set("observacao", e.target.value)} />}
      </Campo>
    </div>
  );
}
