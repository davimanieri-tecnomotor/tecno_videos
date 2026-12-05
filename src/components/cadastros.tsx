"use client";

import { useId, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apagar, criarItemCatalogo, criarProduto, criarProdutoTicket } from "@/lib/acoes";
import { useCatalogo, useProdutos, useProdutosTicket } from "@/lib/consultas";
import type { ColecaoCatalogo } from "@/lib/db";
import { reais, semAcento } from "@/lib/formato";
import { lerNumero } from "./relatorio";
import { Aviso } from "./ui/aviso";
import { Botao, BotaoIcone, Campo, Carregando, Entrada, Linha, Linhas, Secao, Vazio } from "./ui/base";
import { useConfirmar } from "./ui/dialogo";
import { useToast } from "./ui/toast";

function BotaoExcluir({ rotulo, aoClicar }: { rotulo: string; aoClicar: () => void }) {
  return (
    <BotaoIcone rotulo={rotulo} perigo onClick={aoClicar}>
      <Trash2 />
    </BotaoIcone>
  );
}

/**
 * F17: catálogo de nomes. Bloqueia duplicado (sem diferenciar maiúsculas e acentos), limpa o campo
 * depois de salvar e confirma a exclusão dizendo quantos registros ainda usam o nome (B-I10, B-I11).
 */
export function CadastroCatalogo({
  colecao,
  titulo,
  singular,
  usos,
}: {
  colecao: ColecaoCatalogo;
  titulo: string;
  singular: string;
  /** Quantos registros usam o nome; o vínculo é por texto, então apagar não muda quem já usa. */
  usos?: (nome: string) => number;
}) {
  const itens = useCatalogo(colecao);
  const toast = useToast();
  const confirmar = useConfirmar();
  const [nome, setNome] = useState("");
  const [gravando, setGravando] = useState(false);
  const idErro = useId();

  const duplicado = !!nome.trim() && itens.dados.some((i) => semAcento(i.nome.trim()) === semAcento(nome.trim()));

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || duplicado || gravando) return;
    setGravando(true);
    try {
      await criarItemCatalogo(colecao, nome);
      setNome("");
      toast.sucesso(`Salvo na lista: ${nome.trim()}.`);
    } catch (err) {
      toast.erro(err);
    } finally {
      setGravando(false);
    }
  }

  return (
    <Secao titulo={titulo} conta={itens.carregando ? undefined : itens.dados.length}>
      <form onSubmit={adicionar} className="mt-3 mb-1 flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Entrada
            aria-label={`Adicionar ${singular.toLowerCase()}`}
            placeholder={`Adicionar ${singular.toLowerCase()}`}
            aria-invalid={duplicado}
            aria-describedby={duplicado ? idErro : undefined}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={60}
          />
          {duplicado && (
            <p id={idErro} className="mt-1 text-[13px] text-tm-red">
              Já existe com este nome.
            </p>
          )}
        </div>
        <Botao type="submit" variante="secundario" carregando={gravando} disabled={!nome.trim() || duplicado} icone={<Plus />}>
          Adicionar
        </Botao>
      </form>
      {itens.carregando ? (
        <Carregando />
      ) : itens.erro ? (
        <Aviso tipo="erro" titulo="Não foi possível carregar a lista" />
      ) : itens.dados.length === 0 ? (
        <Vazio titulo="Nada cadastrado." />
      ) : (
        <Linhas>
          {itens.dados.map((i) => {
            const n = usos?.(i.nome) ?? 0;
            return (
              <Linha
                key={i.id}
                densa
                titulo={i.nome}
                detalhe={usos ? (n === 0 ? "Sem uso" : `${n} em uso`) : undefined}
                acao={
                  <BotaoExcluir
                    rotulo={`Excluir ${i.nome}`}
                    aoClicar={async () => {
                      const ok = await confirmar({
                        titulo: `Excluir da lista de ${titulo.toLowerCase()}`,
                        texto:
                          n > 0
                            ? `"${i.nome}" está em ${n} registro(s). Eles continuam com o nome gravado, mas a opção some das listas. Excluir mesmo assim?`
                            : `Excluir "${i.nome}"?`,
                        botao: "Excluir",
                        perigo: true,
                      });
                      if (!ok) return;
                      try {
                        await apagar(i.ref);
                        toast.sucesso("Excluído.");
                      } catch (e) {
                        toast.erro(e);
                      }
                    }}
                  />
                }
              />
            );
          })}
        </Linhas>
      )}
    </Secao>
  );
}

/** Catálogo de produtos dados como benefício (F13). */
export function CadastroProdutos({ usos }: { usos: (produtoId: string) => number }) {
  const produtos = useProdutos();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [form, setForm] = useState({ nome: "", codigo: "", valor: "", estoque: "" });
  const [gravando, setGravando] = useState(false);
  const valor = lerNumero(form.valor);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome.trim() || !Number.isFinite(valor) || gravando) return;
    setGravando(true);
    try {
      await criarProduto({ nome: form.nome, codigo: form.codigo, valor, estoque: form.estoque });
      setForm({ nome: "", codigo: "", valor: "", estoque: "" });
      toast.sucesso("Produto cadastrado.");
    } catch (err) {
      toast.erro(err);
    } finally {
      setGravando(false);
    }
  }

  return (
    <Secao titulo="Produtos dados como benefício" conta={produtos.carregando ? undefined : produtos.dados.length}>
      <form onSubmit={adicionar} className="mt-4 mb-2 grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-end gap-3">
        <Campo rotulo="Nome" obrigatorio>{(id) => <Entrada id={id} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />}</Campo>
        <Campo rotulo="Código">{(id) => <Entrada id={id} value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />}</Campo>
        <Campo rotulo="Valor (R$)" obrigatorio>
          {(id) => <Entrada id={id} inputMode="decimal" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} placeholder="0,00" />}
        </Campo>
        <Campo rotulo="Estoque de origem">{(id) => <Entrada id={id} value={form.estoque} onChange={(e) => setForm({ ...form, estoque: e.target.value })} />}</Campo>
        <Botao type="submit" carregando={gravando} disabled={!form.nome.trim() || !Number.isFinite(valor)} variante="secundario" icone={<Plus />}>
          Adicionar
        </Botao>
      </form>
      {produtos.carregando ? (
        <Carregando />
      ) : produtos.dados.length === 0 ? (
        <Vazio titulo="Nenhum produto cadastrado." />
      ) : (
        <Linhas>
          {produtos.dados.map((p) => {
            const n = usos(p.id);
            return (
              <Linha
                key={p.id}
                titulo={p.nome}
                detalhe={`Cód. ${p.codigo || "—"} · ${p.estoque || "sem estoque informado"} · ${n === 1 ? "1 parceiro" : `${n} parceiros`}`}
                valor={reais(p.valor)}
                acao={
                  <BotaoExcluir
                    rotulo={`Excluir ${p.nome}`}
                    aoClicar={async () => {
                      const ok = await confirmar({
                        titulo: "Excluir produto",
                        texto:
                          n > 0
                            ? `"${p.nome}" está vinculado a ${n} parceiro(s). O vínculo fica sem produto e sai do total deles. Excluir mesmo assim?`
                            : `Excluir "${p.nome}"?`,
                        botao: "Excluir",
                        perigo: true,
                      });
                      if (!ok) return;
                      try {
                        await apagar(p.ref);
                        toast.sucesso("Produto excluído.");
                      } catch (e) {
                        toast.erro(e);
                      }
                    }}
                  />
                }
              />
            );
          })}
        </Linhas>
      )}
    </Secao>
  );
}

/** Catálogo de produtos de cupom (F14), com código de ligação único. */
export function CadastroProdutosTicket({ usos }: { usos: (idCustom: string) => number }) {
  const produtos = useProdutosTicket();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [form, setForm] = useState({ nome: "", codigo: "", valor: "", qtd: "" });
  const [gravando, setGravando] = useState(false);
  const valor = lerNumero(form.valor);
  const qtd = lerNumero(form.qtd);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome.trim() || !Number.isFinite(valor) || !(qtd > 0) || gravando) return;
    setGravando(true);
    try {
      await criarProdutoTicket({ nome: form.nome, codigo: form.codigo, valor, qtd }, produtos.dados.map((p) => p.id_custom));
      setForm({ nome: "", codigo: "", valor: "", qtd: "" });
      toast.sucesso("Produto de cupom cadastrado.");
    } catch (err) {
      toast.erro(err);
    } finally {
      setGravando(false);
    }
  }

  return (
    <Secao titulo="Produtos de cupom" conta={produtos.carregando ? undefined : produtos.dados.length}>
      <form onSubmit={adicionar} className="mt-4 mb-2 grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-end gap-3">
        <Campo rotulo="Nome" obrigatorio>{(id) => <Entrada id={id} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />}</Campo>
        <Campo rotulo="Código">{(id) => <Entrada id={id} value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />}</Campo>
        <Campo rotulo="Valor (R$)" obrigatorio>
          {(id) => <Entrada id={id} inputMode="decimal" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} placeholder="0,00" />}
        </Campo>
        <Campo rotulo="Meta de vendas" obrigatorio>
          {(id) => <Entrada id={id} inputMode="numeric" value={form.qtd} onChange={(e) => setForm({ ...form, qtd: e.target.value })} />}
        </Campo>
        <Botao type="submit" carregando={gravando} disabled={!form.nome.trim() || !Number.isFinite(valor) || !(qtd > 0)} variante="secundario" icone={<Plus />}>
          Adicionar
        </Botao>
      </form>
      {produtos.carregando ? (
        <Carregando />
      ) : produtos.dados.length === 0 ? (
        <Vazio titulo="Nenhum produto de cupom cadastrado." />
      ) : (
        <Linhas>
          {produtos.dados.map((p) => {
            const n = usos(p.id_custom);
            return (
              <Linha
                key={p.id}
                titulo={p.nome}
                detalhe={`Cód. ${p.codigo || "—"} · meta de ${p.qtd} vendas · ${n === 1 ? "1 cupom" : `${n} cupons`}`}
                valor={reais(p.valor)}
                acao={
                  <BotaoExcluir
                    rotulo={`Excluir ${p.nome}`}
                    aoClicar={async () => {
                      const ok = await confirmar({
                        titulo: "Excluir produto de cupom",
                        texto:
                          n > 0
                            ? `"${p.nome}" tem ${n} cupom(ns). Eles ficam sem meta ("X de ?"). Excluir mesmo assim?`
                            : `Excluir "${p.nome}"?`,
                        botao: "Excluir",
                        perigo: true,
                      });
                      if (!ok) return;
                      try {
                        await apagar(p.ref);
                        toast.sucesso("Produto de cupom excluído.");
                      } catch (e) {
                        toast.erro(e);
                      }
                    }}
                  />
                }
              />
            );
          })}
        </Linhas>
      )}
    </Secao>
  );
}
