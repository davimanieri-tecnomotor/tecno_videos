"use client";

import { useState } from "react";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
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
import { ordenarCupons } from "@/lib/cupons";
import { CartaoCupom } from "./cupons";
import { Aviso } from "./ui/aviso";
import { Botao, BotaoIcone, Campo, Carregando, Entrada, Linha, Linhas, Secao, Selecao, Total, Vazio } from "./ui/base";
import { Dialogo, useConfirmar } from "./ui/dialogo";
import { useToast } from "./ui/toast";

/**
 * Blocos do relatório do parceiro. O admin vê e edita na ficha (`editavel`); o parceiro vê os
 * mesmos dados em Benefícios, com títulos do ponto de vista dele ("Produtos recebidos").
 */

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
    <Secao
      titulo={editavel ? "Produtos do parceiro" : "Produtos recebidos"}
      acao={
        editavel && (
          <Botao tamanho="p" variante="secundario" icone={<Pencil />} onClick={abrir} disabled={produtos.carregando}>
            Editar
          </Botao>
        )
      }
    >
      {produtos.carregando ? (
        <Carregando />
      ) : meus.length === 0 ? (
        <Vazio titulo="Nenhum produto vinculado" />
      ) : (
        <>
          <Linhas>
            {meus.map((p) => (
              <Linha key={p.id} titulo={p.nome} detalhe={`Cód. ${p.codigo || "—"}${p.estoque && editavel ? ` · estoque ${p.estoque}` : ""}`} valor={reais(p.valor)} />
            ))}
          </Linhas>
          <Total rotulo={editavel ? "Total investido" : "Total"} valor={reais(total)} />
        </>
      )}
      {removidos > 0 && (
        <Aviso tipo="alerta" titulo={`${removidos} produto(s) vinculado(s) não existem mais no cadastro`} className="mt-3">
          {editavel ? "Salve a lista em Editar para limpar o vínculo." : "Eles não entram no total."}
        </Aviso>
      )}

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
            <Botao onClick={salvar} carregando={ocupado} icone={<Save />}>
              Salvar
            </Botao>
          </>
        }
      >
        {produtos.dados.length === 0 ? (
          <Vazio titulo="Nenhum produto cadastrado">Cadastre em Cadastros › Produtos.</Vazio>
        ) : (
          <ul className="flex flex-col">
            {produtos.dados.map((p) => (
              <li key={p.id} className="border-b border-tm-surface-variant last:border-b-0">
                <label className="flex cursor-pointer items-center gap-3 py-3">
                  <input
                    type="checkbox"
                    className="size-[18px] accent-tm-primary"
                    checked={marcados.includes(p.id)}
                    onChange={(e) => setMarcados((m) => (e.target.checked ? [...m, p.id] : m.filter((x) => x !== p.id)))}
                  />
                  <span className="flex-1 text-[15px] text-tm-black">{p.nome}</span>
                  <span className="font-cond text-[15px] font-bold text-tm-text-secondary tabular-nums">{reais(p.valor)}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </Dialogo>
    </Secao>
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
    if (await rodar(() => criarReceita(usuario.ref, descricao, preco, dataLanc), "Valor lançado.")) {
      setDescricao("");
      setValor("");
      setQuando("");
    }
  }

  return (
    <Secao titulo={editavel ? "Valores recebidos pelo parceiro" : "Valores recebidos"}>
      {receitas.carregando ? (
        <Carregando />
      ) : receitas.dados.length === 0 ? (
        <Vazio titulo="Nenhum valor lançado" />
      ) : (
        <>
          <Linhas>
            {receitas.dados.map((r) => (
              <Linha
                key={r.id}
                titulo={r.descricao || "Sem descrição"}
                detalhe={data(r.data)}
                valor={reais(r.preco)}
                acao={
                  editavel && (
                    <BotaoIcone
                      rotulo={`Excluir ${r.descricao}`}
                      perigo
                      onClick={async () => {
                        if (await confirmar({ titulo: "Excluir valor", texto: `Excluir "${r.descricao}" (${reais(r.preco)})?`, botao: "Excluir", perigo: true }))
                          await rodar(() => apagar(r.ref), "Valor excluído.");
                      }}
                    >
                      <Trash2 />
                    </BotaoIcone>
                  )
                }
              />
            ))}
          </Linhas>
          <Total valor={reais(total)} />
        </>
      )}
      {editavel && (
        <form onSubmit={adicionar} className="mt-5 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
          <Campo rotulo="Descrição">{(id) => <Entrada id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          <Campo rotulo="Valor (R$)">{(id) => <Entrada id={id} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />}</Campo>
          <Campo rotulo="Data">{(id) => <Entrada id={id} type="date" value={quando} onChange={(e) => setQuando(e.target.value)} />}</Campo>
          <Botao type="submit" carregando={ocupado} disabled={!descricao.trim() || !Number.isFinite(lerNumero(valor))} icone={<Plus />}>
            Lançar
          </Botao>
        </form>
      )}
    </Secao>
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
    if (await rodar(() => criarDever(usuario.ref, descricao), "Compromisso adicionado.")) setDescricao("");
  }

  return (
    <Secao titulo={editavel ? "Compromissos do parceiro" : "Seus compromissos"}>
      {deveres.carregando ? (
        <Carregando />
      ) : deveres.dados.length === 0 ? (
        <Vazio titulo="Nenhum compromisso registrado" />
      ) : (
        <Linhas>
          {deveres.dados.map((d) => (
            <Linha
              key={d.id}
              titulo={d.descricao}
              acao={
                editavel && (
                  <BotaoIcone
                    rotulo="Excluir compromisso"
                    perigo
                    onClick={async () => {
                      if (await confirmar({ titulo: "Excluir compromisso", texto: `Excluir "${d.descricao}"?`, botao: "Excluir", perigo: true }))
                        await rodar(() => apagar(d.ref), "Compromisso excluído.");
                    }}
                  >
                    <Trash2 />
                  </BotaoIcone>
                )
              }
            />
          ))}
        </Linhas>
      )}
      {editavel && (
        <form onSubmit={adicionar} className="mt-5 flex items-end gap-3">
          <div className="flex-1">
            <Campo rotulo="Novo compromisso">{(id) => <Entrada id={id} value={descricao} onChange={(e) => setDescricao(e.target.value)} />}</Campo>
          </div>
          <Botao type="submit" carregando={ocupado} disabled={!descricao.trim()} icone={<Plus />}>
            Adicionar
          </Botao>
        </form>
      )}
    </Secao>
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
    <Secao
      titulo="Redes sociais"
      acao={
        editavel && (
          <Botao tamanho="p" variante="secundario" icone={<Plus />} onClick={() => setLancando(true)}>
            Lançar medição
          </Botao>
        )
      }
    >
      {redes.carregando ? (
        <Carregando />
      ) : redes.dados.length === 0 ? (
        <Vazio titulo="Nenhuma medição lançada" />
      ) : (
        <ul className="flex flex-col">
          {redes.dados.map((r) => {
            const primeiro = r.historico[0];
            const ultimo = r.historico[r.historico.length - 1];
            return (
              <li key={r.id} className="border-b border-tm-surface-variant py-4 last:border-b-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-base font-medium text-tm-black">{r.nome}</p>
                  {editavel && (
                    <BotaoIcone
                      rotulo={`Excluir histórico de ${r.nome}`}
                      perigo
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
                      <Trash2 />
                    </BotaoIcone>
                  )}
                </div>
                {primeiro && ultimo ? (
                  <dl className="mt-2 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="rotulo text-tm-text-secondary">Inscritos</dt>
                      <dd className="mt-1.5 font-cond text-2xl leading-none font-bold text-tm-black tabular-nums">{numero(ultimo.inscritos)}</dd>
                      <dd className="mt-1 text-[13px] text-tm-text-secondary">
                        {variacao(primeiro.inscritos, ultimo.inscritos)} desde {data(primeiro.data)}
                      </dd>
                    </div>
                    <div>
                      <dt className="rotulo text-tm-text-secondary">Visualizações</dt>
                      <dd className="mt-1.5 font-cond text-2xl leading-none font-bold text-tm-black tabular-nums">{numero(ultimo.visualizacao)}</dd>
                      <dd className="mt-1 text-[13px] text-tm-text-secondary">
                        {variacao(primeiro.visualizacao, ultimo.visualizacao)} desde {data(primeiro.data)}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-sm text-tm-text-secondary">Sem medições.</p>
                )}
                {r.historico.length > 1 && (
                  <details className="mt-3 text-[13px]">
                    <summary className="cursor-pointer font-cond font-semibold tracking-[0.05em] text-tm-primary uppercase">
                      Ver as {r.historico.length} medições
                    </summary>
                    <table className="mt-2 w-full text-left">
                      <thead>
                        <tr className="border-b-2 border-tm-black">
                          <th className="rotulo py-2 text-tm-text-secondary">Data</th>
                          <th className="rotulo py-2 text-right text-tm-text-secondary">Inscritos</th>
                          <th className="rotulo py-2 text-right text-tm-text-secondary">Visualizações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.historico.map((h, i) => (
                          <tr key={i} className="border-b border-tm-surface-variant">
                            <td className="py-1.5 text-tm-text">{data(h.data)}</td>
                            <td className="py-1.5 text-right font-cond font-bold text-tm-black tabular-nums">{numero(h.inscritos)}</td>
                            <td className="py-1.5 text-right font-cond font-bold text-tm-black tabular-nums">{numero(h.visualizacao)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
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
          <p className="text-[13px] text-tm-text-secondary">A medição entra com a data de hoje.</p>
        </div>
      </Dialogo>
    </Secao>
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
  const ordenados = ordenarCupons(tickets.dados, porIdCustom);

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
    <Secao
      titulo="Cupons de indicação"
      conta={tickets.carregando || tickets.dados.length === 0 ? undefined : tickets.dados.length}
      acao={
        editavel && (
          <Botao tamanho="p" variante="secundario" icone={<Plus />} onClick={() => setNovo(true)}>
            Novo cupom
          </Botao>
        )
      }
    >
      {tickets.carregando ? (
        <Carregando />
      ) : tickets.dados.length === 0 ? (
        <Vazio titulo="Nenhum cupom" />
      ) : (
        <ul className="flex flex-col">
          {ordenados.map((t) => (
            <CartaoCupom
              key={t.id}
              ticket={t}
              produto={porIdCustom.get(t.id_produto_custom)}
              acoes={
                editavel && (
                  <div className="flex items-center">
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
                      <BotaoIcone rotulo={`Editar vendas do cupom ${t.nome}`} onClick={() => setEditandoQtd({ id: t.id, valor: String(t.qtd) })}>
                        <Pencil />
                      </BotaoIcone>
                    )}
                    <BotaoIcone
                      rotulo={`Excluir cupom ${t.nome}`}
                      perigo
                      onClick={async () => {
                        if (await confirmar({ titulo: "Excluir cupom", texto: `Excluir o cupom ${t.nome}?`, botao: "Excluir", perigo: true }))
                          await rodar(() => apagar(t.ref), "Cupom excluído.");
                      }}
                    >
                      <Trash2 />
                    </BotaoIcone>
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
          {produtos.dados.length === 0 && <Aviso tipo="info" titulo="Cadastre antes um produto de cupom em Cadastros." />}
        </div>
      </Dialogo>
    </Secao>
  );
}
