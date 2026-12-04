"use client";

import { useState } from "react";
import { BarChart3, ClipboardList, Gift, Pencil, Plus, Receipt, Save, Ticket as IconeTicket, Trash2 } from "lucide-react";
import { apagar, atualizarQtdTicket, criarDever, criarReceita, criarTicket, definirProdutos, lancarRede } from "@/lib/acoes";
import {
  useDeveresDoUsuario,
  useProdutos,
  useProdutosTicket,
  useReceitasDoUsuario,
  useRedesDoUsuario,
  useTicketsDoUsuario,
} from "@/lib/consultas";
import { data, numero, reais } from "@/lib/formato";
import { REDES, type Usuario } from "@/lib/tipos";
import { CartaoCupom, situacaoCupom } from "./cupons";
import { Aviso } from "./ui/aviso";
import { Botao, Campo, Carregando, Cartao, Entrada, Selecao, TituloCartao, Vazio } from "./ui/base";
import { Dialogo, useConfirmar } from "./ui/dialogo";
import { useToast } from "./ui/toast";

/** Número digitado em português ("1.234,56") ou com ponto decimal ("10.5"). NaN quando vazio ou inválido. */
export function lerNumero(v: string): number {
  const s = v.trim();
  if (!s) return NaN;
  if (s.includes(",")) return Number(s.replace(/\./g, "").replace(",", "."));
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ""));
  return Number(s);
}

function useAcao() {
  const toast = useToast();
  const [ocupado, setOcupado] = useState(false);
  async function rodar(fn: () => Promise<unknown>, sucesso?: string): Promise<boolean> {
    setOcupado(true);
    try {
      await fn();
      if (sucesso) toast.sucesso(sucesso);
      return true;
    } catch (e) {
      toast.erro(e);
      return false;
    } finally {
      setOcupado(false);
    }
  }
  return { ocupado, rodar };
}

// ---------------------------------------------------------------- F13 benefícios em produtos

export function BlocoProdutos({ usuario, editavel }: { usuario: Usuario; editavel?: boolean }) {
  const produtos = useProdutos();
  const { ocupado, rodar } = useAcao();
  const [editando, setEditando] = useState(false);
  const [marcados, setMarcados] = useState<string[]>([]);

  const ids = new Set(usuario.produtos.map((r) => r.id));
  const meus = produtos.dados.filter((p) => ids.has(p.id));
  const removidos = usuario.produtos.length - meus.length;
  const total = meus.reduce((s, p) => s + p.valor, 0);

  function abrir() {
    setMarcados(meus.map((p) => p.id));
    setEditando(true);
  }

  async function salvar() {
    const refs = produtos.dados.filter((p) => marcados.includes(p.id)).map((p) => p.ref);
    if (await rodar(() => definirProdutos(usuario, refs), "Produtos atualizados.")) setEditando(false);
  }

  return (
    <Cartao>
      <TituloCartao
        icone={<Gift aria-hidden className="size-5 text-tm-primary" />}
        acao={
          editavel && (
            <Botao tamanho="p" variante="secundario" icone={<Pencil className="size-4" />} onClick={abrir} disabled={produtos.carregando}>
              Editar
            </Botao>
          )
        }
      >
        Benefícios em produtos
      </TituloCartao>
      {produtos.carregando ? (
        <Carregando />
      ) : meus.length === 0 ? (
        <Vazio titulo="Nenhum produto vinculado" />
      ) : (
        <ul className="flex flex-col divide-y divide-tm-background-gray text-sm">
          {meus.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="font-medium">{p.nome}</p>
                <p className="text-xs text-tm-text-secondary">
                  Cód. {p.codigo || "—"}
                  {p.estoque ? ` · estoque ${p.estoque}` : ""}
                </p>
              </div>
              <span className="shrink-0">{reais(p.valor)}</span>
            </li>
          ))}
        </ul>
      )}
      {removidos > 0 && (
        <Aviso tipo="alerta" titulo={`${removidos} produto(s) vinculado(s) não existem mais no cadastro`} className="mt-3">
          {editavel ? "Salve a lista em Editar para limpar o vínculo." : "Eles não entram no total."}
        </Aviso>
      )}
      <p className="mt-3 flex justify-between border-t border-tm-surface-variant pt-3 text-sm font-medium">
        <span>Total investido</span>
        <span>{reais(total)}</span>
      </p>

      <Dialogo
        aberto={editando}
        aoFechar={() => setEditando(false)}
        titulo="Produtos do parceiro"
        bloqueado={ocupado}
        rodape={
          <>
            <Botao variante="secundario" onClick={() => setEditando(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao onClick={salvar} carregando={ocupado} icone={<Save className="size-4" />}>
              Salvar
            </Botao>
          </>
        }
      >
        {produtos.dados.length === 0 ? (
          <Vazio titulo="Nenhum produto cadastrado">Cadastre em Administração › Cadastros.</Vazio>
        ) : (
          <ul className="flex flex-col gap-1">
            {produtos.dados.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-tm-background-gray">
                  <input
                    type="checkbox"
                    className="size-4 accent-tm-primary"
                    checked={marcados.includes(p.id)}
                    onChange={(e) => setMarcados((m) => (e.target.checked ? [...m, p.id] : m.filter((x) => x !== p.id)))}
                  />
                  <span className="flex-1 text-sm">{p.nome}</span>
                  <span className="text-sm text-tm-text-secondary">{reais(p.valor)}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </Dialogo>
    </Cartao>
  );
}

// ---------------------------------------------------------------- receita

export function BlocoReceitas({ usuario, editavel }: { usuario: Usuario; editavel?: boolean }) {
  const receitas = useReceitasDoUsuario(usuario.id);
  const confirmar = useConfirmar();
  const { ocupado, rodar } = useAcao();
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [quando, setQuando] = useState("");
  const total = receitas.dados.reduce((s, r) => s + r.preco, 0);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    const preco = lerNumero(valor);
    if (!descricao.trim() || !Number.isFinite(preco)) return;
    const dataLanc = quando ? new Date(`${quando}T12:00:00`) : new Date();
    if (await rodar(() => criarReceita(usuario.ref, descricao, preco, dataLanc), "Receita lançada.")) {
      setDescricao("");
      setValor("");
      setQuando("");
    }
  }

  return (
    <Cartao>
      <TituloCartao icone={<Receipt aria-hidden className="size-5 text-tm-primary" />}>Receita do parceiro</TituloCartao>
      {receitas.carregando ? (
        <Carregando />
      ) : receitas.dados.length === 0 ? (
        <Vazio titulo="Nenhuma receita lançada" />
      ) : (
        <ul className="flex flex-col divide-y divide-tm-background-gray text-sm">
          {receitas.dados.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="font-medium">{r.descricao || "Sem descrição"}</p>
                <p className="text-xs text-tm-text-secondary">{data(r.data)}</p>
              </div>
              <span className="shrink-0">{reais(r.preco)}</span>
              {editavel && (
                <button
                  type="button"
                  aria-label={`Excluir receita ${r.descricao}`}
                  className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                  onClick={async () => {
                    if (await confirmar({ titulo: "Excluir receita", texto: `Excluir "${r.descricao}" (${reais(r.preco)})?`, botao: "Excluir", perigo: true }))
                      await rodar(() => apagar(r.ref), "Receita excluída.");
                  }}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 flex justify-between border-t border-tm-surface-variant pt-3 text-sm font-medium">
        <span>Total</span>
        <span>{reais(total)}</span>
      </p>
      {editavel && (
        <form onSubmit={adicionar} className="mt-4 grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
          <Campo rotulo="Descrição">{(id) => <Entrada id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          <Campo rotulo="Valor (R$)">{(id) => <Entrada id={id} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />}</Campo>
          <Campo rotulo="Data">{(id) => <Entrada id={id} type="date" value={quando} onChange={(e) => setQuando(e.target.value)} />}</Campo>
          <Botao type="submit" carregando={ocupado} disabled={!descricao.trim() || !Number.isFinite(lerNumero(valor))} icone={<Plus className="size-4" />}>
            Lançar
          </Botao>
        </form>
      )}
    </Cartao>
  );
}

// ---------------------------------------------------------------- deveres

export function BlocoDeveres({ usuario, editavel }: { usuario: Usuario; editavel?: boolean }) {
  const deveres = useDeveresDoUsuario(usuario.id);
  const confirmar = useConfirmar();
  const { ocupado, rodar } = useAcao();
  const [descricao, setDescricao] = useState("");

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!descricao.trim()) return;
    if (await rodar(() => criarDever(usuario.ref, descricao), "Dever adicionado.")) setDescricao("");
  }

  return (
    <Cartao>
      <TituloCartao icone={<ClipboardList aria-hidden className="size-5 text-tm-primary" />}>Deveres do parceiro</TituloCartao>
      {deveres.carregando ? (
        <Carregando />
      ) : deveres.dados.length === 0 ? (
        <Vazio titulo="Nenhum dever registrado" />
      ) : (
        <ul className="flex flex-col divide-y divide-tm-background-gray text-sm">
          {deveres.dados.map((d) => (
            <li key={d.id} className="flex items-start justify-between gap-3 py-2">
              <p className="flex-1 whitespace-pre-line">{d.descricao}</p>
              {editavel && (
                <button
                  type="button"
                  aria-label="Excluir dever"
                  className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                  onClick={async () => {
                    if (await confirmar({ titulo: "Excluir dever", texto: `Excluir "${d.descricao}"?`, botao: "Excluir", perigo: true }))
                      await rodar(() => apagar(d.ref), "Dever excluído.");
                  }}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editavel && (
        <form onSubmit={adicionar} className="mt-4 flex items-end gap-2">
          <div className="flex-1">
            <Campo rotulo="Novo dever">{(id) => <Entrada id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          </div>
          <Botao type="submit" carregando={ocupado} disabled={!descricao.trim()} icone={<Plus className="size-4" />}>
            Adicionar
          </Botao>
        </form>
      )}
    </Cartao>
  );
}

// ---------------------------------------------------------------- F15 redes

export function BlocoRedes({ usuario, editavel }: { usuario: Usuario; editavel?: boolean }) {
  const redes = useRedesDoUsuario(usuario.id);
  const confirmar = useConfirmar();
  const { ocupado, rodar } = useAcao();
  const [lancando, setLancando] = useState(false);
  const [rede, setRede] = useState<string>(REDES[0]);
  const [inscritos, setInscritos] = useState("");
  const [visualizacoes, setVisualizacoes] = useState("");

  async function salvar() {
    const i = lerNumero(inscritos);
    const v = lerNumero(visualizacoes);
    if (!Number.isFinite(i) || !Number.isFinite(v)) return;
    const existente = redes.dados.find((r) => r.nome === rede)?.ref;
    if (await rodar(() => lancarRede(usuario.ref, rede, i, v, existente), "Medição lançada.")) {
      setLancando(false);
      setInscritos("");
      setVisualizacoes("");
    }
  }

  const variacao = (a: number, b: number) => {
    const d = b - a;
    return `${d >= 0 ? "+" : ""}${numero(d)}`;
  };

  return (
    <Cartao>
      <TituloCartao
        icone={<BarChart3 aria-hidden className="size-5 text-tm-primary" />}
        acao={
          editavel && (
            <Botao tamanho="p" variante="secundario" icone={<Plus className="size-4" />} onClick={() => setLancando(true)}>
              Lançar medição
            </Botao>
          )
        }
      >
        Redes sociais
      </TituloCartao>
      {redes.carregando ? (
        <Carregando />
      ) : redes.dados.length === 0 ? (
        <Vazio titulo="Nenhuma medição lançada" />
      ) : (
        <div className="flex flex-col gap-4">
          {redes.dados.map((r) => {
            const primeiro = r.historico[0];
            const ultimo = r.historico[r.historico.length - 1];
            return (
              <div key={r.id} className="rounded-lg border border-tm-surface-variant p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-medium">{r.nome}</p>
                  {editavel && (
                    <button
                      type="button"
                      aria-label={`Excluir histórico de ${r.nome}`}
                      className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                      onClick={async () => {
                        if (
                          await confirmar({
                            titulo: `Excluir ${r.nome}`,
                            texto: `Excluir todas as ${r.historico.length} medições de ${r.nome}? Não dá para desfazer.`,
                            botao: "Excluir",
                            perigo: true,
                          })
                        )
                          await rodar(() => apagar(r.ref), "Histórico excluído.");
                      }}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
                {primeiro && ultimo ? (
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-tm-text-secondary">Inscritos</dt>
                      <dd className="font-medium">
                        {numero(ultimo.inscritos)} <span className="text-xs text-tm-text-secondary">({variacao(primeiro.inscritos, ultimo.inscritos)} desde {data(primeiro.data)})</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-tm-text-secondary">Visualizações</dt>
                      <dd className="font-medium">
                        {numero(ultimo.visualizacao)}{" "}
                        <span className="text-xs text-tm-text-secondary">({variacao(primeiro.visualizacao, ultimo.visualizacao)})</span>
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-sm text-tm-text-secondary">Sem medições.</p>
                )}
                {r.historico.length > 1 && (
                  <details className="mt-2 text-xs">
                    <summary className="cursor-pointer text-tm-text-secondary">Histórico ({r.historico.length})</summary>
                    <table className="mt-2 w-full text-left">
                      <thead>
                        <tr className="border-b border-tm-surface-variant">
                          <th className="py-1 font-medium">Data</th>
                          <th className="py-1 text-right font-medium">Inscritos</th>
                          <th className="py-1 text-right font-medium">Visualizações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.historico.map((h, i) => (
                          <tr key={i} className="border-b border-tm-background-gray">
                            <td className="py-1">{data(h.data)}</td>
                            <td className="py-1 text-right">{numero(h.inscritos)}</td>
                            <td className="py-1 text-right">{numero(h.visualizacao)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Dialogo
        aberto={lancando}
        aoFechar={() => setLancando(false)}
        titulo="Lançar medição de rede"
        bloqueado={ocupado}
        rodape={
          <>
            <Botao variante="secundario" onClick={() => setLancando(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao onClick={salvar} carregando={ocupado} disabled={!Number.isFinite(lerNumero(inscritos)) || !Number.isFinite(lerNumero(visualizacoes))}>
              Lançar
            </Botao>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Campo rotulo="Rede">
            {(id) => (
              <Selecao id={id} value={rede} onChange={(e) => setRede(e.target.value)}>
                {REDES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Selecao>
            )}
          </Campo>
          <Campo rotulo="Inscritos">{(id) => <Entrada id={id} inputMode="numeric" value={inscritos} onChange={(e) => setInscritos(e.target.value)} />}</Campo>
          <Campo rotulo="Visualizações">{(id) => <Entrada id={id} inputMode="numeric" value={visualizacoes} onChange={(e) => setVisualizacoes(e.target.value)} />}</Campo>
          <p className="text-xs text-tm-text-secondary">A medição entra com a data de hoje.</p>
        </div>
      </Dialogo>
    </Cartao>
  );
}

// ---------------------------------------------------------------- F14 cupons

export function BlocoCupons({ usuario, editavel }: { usuario: Usuario; editavel?: boolean }) {
  const tickets = useTicketsDoUsuario(usuario.id);
  const produtos = useProdutosTicket();
  const confirmar = useConfirmar();
  const { ocupado, rodar } = useAcao();
  const [novo, setNovo] = useState(false);
  const [produtoId, setProdutoId] = useState("");
  const [codigo, setCodigo] = useState("");
  const [meses, setMeses] = useState("12");
  const [qtd, setQtd] = useState("0");
  const [editandoQtd, setEditandoQtd] = useState<{ id: string; valor: string } | null>(null);

  const porIdCustom = new Map(produtos.dados.map((p) => [p.id_custom, p]));
  const produto = produtos.dados.find((p) => p.id === produtoId);
  const ordenados = [...tickets.dados].sort(
    (a, b) =>
      Number(situacaoCupom(a, porIdCustom.get(a.id_produto_custom)?.qtd) === "vencido") -
      Number(situacaoCupom(b, porIdCustom.get(b.id_produto_custom)?.qtd) === "vencido"),
  );

  async function criar() {
    const m = lerNumero(meses);
    const q = lerNumero(qtd);
    if (!produto || !codigo.trim() || !(m > 0) || !(q >= 0)) return;
    if (await rodar(() => criarTicket(usuario.ref, produto, codigo, m, q), "Cupom criado.")) {
      setNovo(false);
      setCodigo("");
      setProdutoId("");
    }
  }

  return (
    <Cartao>
      <TituloCartao
        icone={<IconeTicket aria-hidden className="size-5 text-tm-primary" />}
        acao={
          editavel && (
            <Botao tamanho="p" variante="secundario" icone={<Plus className="size-4" />} onClick={() => setNovo(true)}>
              Novo cupom
            </Botao>
          )
        }
      >
        Cupons de indicação
      </TituloCartao>
      {tickets.carregando ? (
        <Carregando />
      ) : tickets.dados.length === 0 ? (
        <Vazio titulo="Nenhum cupom" />
      ) : (
        <ul className="flex flex-col gap-2">
          {ordenados.map((t) => (
            <CartaoCupom
              key={t.id}
              ticket={t}
              produto={porIdCustom.get(t.id_produto_custom)}
              acoes={
                editavel && (
                  <div className="flex items-center gap-1">
                    {editandoQtd?.id === t.id ? (
                      <form
                        className="flex items-center gap-1"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const n = lerNumero(editandoQtd.valor);
                          if (n >= 0 && (await rodar(() => atualizarQtdTicket(t.ref, n), "Quantidade atualizada."))) setEditandoQtd(null);
                        }}
                      >
                        <Entrada
                          aria-label="Quantidade já vendida"
                          className="h-8 w-20"
                          inputMode="numeric"
                          value={editandoQtd.valor}
                          onChange={(e) => setEditandoQtd({ id: t.id, valor: e.target.value })}
                        />
                        <Botao tamanho="p" type="submit" carregando={ocupado}>
                          OK
                        </Botao>
                      </form>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Editar quantidade do cupom ${t.nome}`}
                        className="rounded p-1 text-tm-primary hover:bg-tm-primary-soft"
                        onClick={() => setEditandoQtd({ id: t.id, valor: String(t.qtd) })}
                      >
                        <Pencil className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Excluir cupom ${t.nome}`}
                      className="rounded p-1 text-tm-red hover:bg-tm-red-soft"
                      onClick={async () => {
                        if (await confirmar({ titulo: "Excluir cupom", texto: `Excluir o cupom ${t.nome}?`, botao: "Excluir", perigo: true }))
                          await rodar(() => apagar(t.ref), "Cupom excluído.");
                      }}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )
              }
            />
          ))}
        </ul>
      )}

      <Dialogo
        aberto={novo}
        aoFechar={() => setNovo(false)}
        titulo="Novo cupom de indicação"
        bloqueado={ocupado}
        rodape={
          <>
            <Botao variante="secundario" onClick={() => setNovo(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao onClick={criar} carregando={ocupado} disabled={!produto || !codigo.trim() || !(lerNumero(meses) > 0)}>
              Criar cupom
            </Botao>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Campo rotulo="Produto do cupom" obrigatorio>
            {(id) => (
              <Selecao id={id} value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
                <option value="">Escolha</option>
                {produtos.dados.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} (meta {p.qtd})
                  </option>
                ))}
              </Selecao>
            )}
          </Campo>
          <Campo rotulo="Código do cupom" obrigatorio ajuda="Precisa ser único.">
            {(id, desc) => <Entrada id={id} aria-describedby={desc} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />}
          </Campo>
          <div className="grid grid-cols-2 gap-4">
            <Campo rotulo="Validade (meses)" obrigatorio>
              {(id) => <Entrada id={id} inputMode="numeric" value={meses} onChange={(e) => setMeses(e.target.value)} />}
            </Campo>
            <Campo rotulo="Vendas já feitas">{(id) => <Entrada id={id} inputMode="numeric" value={qtd} onChange={(e) => setQtd(e.target.value)} />}</Campo>
          </div>
          {produtos.dados.length === 0 && <Aviso tipo="info" titulo="Cadastre antes um produto de cupom em Administração › Cadastros." />}
        </div>
      </Dialogo>
    </Cartao>
  );
}
