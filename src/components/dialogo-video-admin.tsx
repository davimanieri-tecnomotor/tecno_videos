"use client";

import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { aprovarVideo, excluirVideo, recusarVideo, removerArquivoDoVideo } from "@/lib/acoes";
import { STATUS } from "@/lib/status";
import type { Usuario, Video } from "@/lib/tipos";
import { useUsuario } from "./auth-provider";
import { DetalheVideo } from "./detalhe-video";
import { DialogoRecusa } from "./dialogo-recusa";
import { AreaTexto, Botao, Campo } from "./ui/base";
import { Dialogo, useConfirmar } from "./ui/dialogo";
import { useToast } from "./ui/toast";
import { rotaFicha } from "@/lib/caminho";

/** F4: análise do vídeo pelo admin. Aprovar, recusar com motivo, excluir arquivo ou o vídeo inteiro. */
export function DialogoVideoAdmin({ video, dono, aoFechar }: { video: Video | null; dono: Usuario | null; aoFechar: () => void }) {
  const eu = useUsuario();
  const toast = useToast();
  const confirmar = useConfirmar();
  const [obs, setObs] = useState<{ id: string; texto: string } | null>(null);
  const [recusando, setRecusando] = useState(false);
  const [gravando, setGravando] = useState(false);

  if (!video) return null;
  const v = video;
  const pendente = v.status === STATUS.pendente;
  const observacoes = obs?.id === v.id ? obs.texto : v.observacoes;

  async function aprovar() {
    setGravando(true);
    try {
      await aprovarVideo(v, eu.id, observacoes);
      toast.sucesso(`"${v.tema}" aprovado. Agora está na fila da edição.`);
      aoFechar();
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  async function recusar(motivo: string) {
    try {
      await recusarVideo(v, eu.id, motivo, "admin");
      toast.sucesso(`"${v.tema}" recusado. O parceiro vê o motivo na aba Vídeos.`);
      aoFechar();
      return true;
    } catch (e) {
      toast.erro(e);
      return false;
    }
  }

  async function removerArquivo(url: string) {
    const ok = await confirmar({
      titulo: "Excluir arquivo",
      texto: "O arquivo é apagado do Storage e sai deste vídeo. Não dá para desfazer.",
      botao: "Excluir arquivo",
      perigo: true,
    });
    if (!ok) return;
    try {
      await removerArquivoDoVideo(v, url);
      toast.sucesso("Arquivo excluído.");
    } catch (e) {
      toast.erro(e);
    }
  }

  async function excluir() {
    const ok = await confirmar({
      titulo: "Excluir vídeo",
      texto: (
        <>
          Excluir <strong>{v.tema}</strong> com todos os arquivos brutos? O parceiro deixa de ver o envio. Não dá para desfazer.
        </>
      ),
      botao: "Excluir vídeo",
      perigo: true,
    });
    if (!ok) return;
    setGravando(true);
    try {
      const falhas = await excluirVideo(v);
      if (falhas) toast.alerta(`Vídeo excluído, mas ${falhas} arquivo(s) não saíram do Storage (sem permissão ou já apagados).`);
      else toast.sucesso("Vídeo excluído.");
      aoFechar();
    } catch (e) {
      toast.erro(e);
    } finally {
      setGravando(false);
    }
  }

  return (
    <>
      <Dialogo
        aberto
        aoFechar={aoFechar}
        titulo={pendente ? "Análise do vídeo" : "Vídeo"}
        largura="xl"
        bloqueado={gravando}
        rodape={
          <>
            <Botao variante="fantasma" className="mr-auto text-tm-red!" icone={<Trash2 />} onClick={excluir} disabled={gravando}>
              Excluir vídeo
            </Botao>
            {pendente ? (
              <>
                <Botao variante="perigo" icone={<X />} onClick={() => setRecusando(true)} disabled={gravando}>
                  Recusar
                </Botao>
                <Botao variante="sucesso" icone={<Check />} onClick={aprovar} carregando={gravando}>
                  Aprovar
                </Botao>
              </>
            ) : (
              <Botao variante="secundario" onClick={aoFechar}>
                Fechar
              </Botao>
            )}
          </>
        }
      >
        <DetalheVideo
          video={v}
          dono={dono}
          mostrarDono
          linkDono={dono ? rotaFicha(dono.id) : undefined}
          aoRemoverArquivo={removerArquivo}
          ocultarObservacoes={pendente}
          extra={
            pendente && (
              <Campo rotulo="Observações para a edição" ajuda="Começa com o que o parceiro escreveu no envio. Vai junto com o vídeo aprovado para o gestor.">
                {(id, desc) => <AreaTexto id={id} aria-describedby={desc} value={observacoes} onChange={(e) => setObs({ id: v.id, texto: e.target.value })} />}
              </Campo>
            )
          }
        />
      </Dialogo>
      <DialogoRecusa aberto={recusando} tema={v.tema} aoFechar={() => setRecusando(false)} aoConfirmar={recusar} />
    </>
  );
}
