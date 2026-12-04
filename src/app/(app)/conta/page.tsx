"use client";

import { useState } from "react";
import { KeyRound, LogOut, Save } from "lucide-react";
import { useSessao, useUsuario } from "@/components/auth-provider";
import { SubirFoto } from "@/components/subir-foto";
import { Aviso } from "@/components/ui/aviso";
import { Botao, CabecalhoPagina, Campo, Cartao, Entrada, TituloCartao } from "@/components/ui/base";
import { Dialogo, useConfirmar } from "@/components/ui/dialogo";
import { useToast } from "@/components/ui/toast";
import { enviarRedefinicaoSenha, salvarMeuPerfil } from "@/lib/acoes";
import { data, nomeExibicao } from "@/lib/formato";
import { exigeTermo, papel, TEXTO_TERMO } from "@/lib/papeis";
import { ConviteInstalar } from "@/components/pwa";

/** F20: o parceiro edita o próprio perfil de verdade (no Flutter o Salvar só escrevia no console). */
export default function MinhaConta() {
  const u = useUsuario();
  const { sair } = useSessao();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [nome, setNome] = useState(u.display_name);
  const [telefone, setTelefone] = useState(u.phone_number);
  const [foto, setFoto] = useState(u.photo_url);
  const [salvando, setSalvando] = useState(false);
  const [vendoTermo, setVendoTermo] = useState(false);

  const alterado = nome !== u.display_name || telefone !== u.phone_number || foto !== u.photo_url;

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return toast.alerta("Informe o seu nome.");
    setSalvando(true);
    try {
      await salvarMeuPerfil(u.id, { display_name: nome, phone_number: telefone, photo_url: foto });
      toast.sucesso("Perfil atualizado.");
    } catch (err) {
      toast.erro(err);
    } finally {
      setSalvando(false);
    }
  }

  async function trocarSenha() {
    const ok = await confirmar({
      titulo: "Trocar a senha",
      texto: `Vamos mandar um link para ${u.email}. Pelo link você cria a senha nova.`,
      botao: "Enviar link",
    });
    if (!ok) return;
    try {
      await enviarRedefinicaoSenha(u.email);
      toast.sucesso(`Link enviado para ${u.email}.`);
    } catch (err) {
      toast.erro(err);
    }
  }

  async function sairDaConta() {
    if (await confirmar({ titulo: "Sair da conta", texto: "Deseja sair do Tecnomotor Vídeos neste navegador?", botao: "Sair" })) await sair();
  }

  return (
    <>
      <CabecalhoPagina titulo="Minha conta" subtitulo={`${nomeExibicao(u)} · ${papel(u)}`} />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Cartao>
          <TituloCartao>Dados pessoais</TituloCartao>
          <form onSubmit={salvar} className="flex flex-col gap-4">
            <SubirFoto uidDono={u.id} url={foto} nome={nome || u.email} aoSubir={setFoto} />
            <Campo rotulo="Nome" obrigatorio>
              {(id) => <Entrada id={id} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />}
            </Campo>
            <Campo rotulo="E-mail" ajuda="O e-mail de acesso só é alterado pela equipe Tecnomotor.">
              {(id, desc) => <Entrada id={id} aria-describedby={desc} value={u.email} disabled />}
            </Campo>
            <Campo rotulo="Telefone (WhatsApp)" ajuda="Com DDD. Ex.: (19) 99999-9999">
              {(id, desc) => (
                <Entrada id={id} aria-describedby={desc} value={telefone} onChange={(e) => setTelefone(e.target.value)} type="tel" autoComplete="tel" />
              )}
            </Campo>
            <div>
              <Botao type="submit" carregando={salvando} disabled={!alterado} icone={<Save className="size-4" />}>
                Salvar alterações
              </Botao>
            </div>
          </form>
        </Cartao>

        <div className="flex flex-col gap-6">
          <Cartao>
            <TituloCartao>Acesso</TituloCartao>
            <div className="flex flex-col gap-2">
              <Botao variante="secundario" icone={<KeyRound className="size-4" />} onClick={trocarSenha}>
                Trocar senha
              </Botao>
              <Botao variante="secundario" icone={<LogOut className="size-4" />} onClick={sairDaConta}>
                Sair da conta
              </Botao>
            </div>
          </Cartao>
          <ConviteInstalar />
          {exigeTermo(u) && (
            <Cartao>
              <TituloCartao>Termo de imagem</TituloCartao>
              {u.termosImagem ? (
                <Aviso tipo="sucesso" titulo="Termo aceito">
                  {u.data_aceite_termo ? `Aceito em ${data(u.data_aceite_termo)}.` : "Aceito no app anterior, sem data registrada."}
                </Aviso>
              ) : (
                <Aviso tipo="alerta" titulo="Termo pendente" />
              )}
              <Botao variante="fantasma" className="mt-3" onClick={() => setVendoTermo(true)}>
                Ler o termo
              </Botao>
            </Cartao>
          )}
        </div>
      </div>

      <Dialogo aberto={vendoTermo} aoFechar={() => setVendoTermo(false)} titulo="Termo de autorização de uso de imagem" largura="lg">
        <p className="text-sm whitespace-pre-line">{TEXTO_TERMO}</p>
      </Dialogo>
    </>
  );
}
