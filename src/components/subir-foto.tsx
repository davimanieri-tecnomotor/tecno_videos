"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { subirArquivo, urlDoArquivo } from "@/lib/acoes";
import { Avatar } from "./ui/base";
import { useToast } from "./ui/toast";

/**
 * Avatar clicável que sobe a foto para a pasta do DONO da conta (users/{uidDono}/perfil),
 * não de quem fez o upload (corrige B-S6). Devolve a URL para o formulário gravar.
 */
export function SubirFoto({ uidDono, url, nome, aoSubir }: { uidDono: string; url: string; nome: string; aoSubir: (url: string) => void }) {
  const entrada = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [progresso, setProgresso] = useState<number | null>(null);

  function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) {
      toast.alerta("Escolha um arquivo de imagem (JPG, PNG ou WEBP).");
      return;
    }
    if (arquivo.size > 5 * 1024 * 1024) {
      toast.alerta("A foto pode ter no máximo 5 MB.");
      return;
    }
    const { tarefa, caminho } = subirArquivo(uidDono, "perfil", arquivo);
    setProgresso(0);
    tarefa.on(
      "state_changed",
      (s) => setProgresso(s.bytesTransferred / s.totalBytes),
      (e) => {
        setProgresso(null);
        toast.erro(e);
      },
      async () => {
        aoSubir(await urlDoArquivo(caminho));
        setProgresso(null);
      },
    );
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        className="group relative rounded-full"
        aria-label="Trocar foto"
        disabled={progresso !== null}
      >
        <Avatar url={url} nome={nome} tamanho={72} />
        <span className="absolute right-0 bottom-0 rounded-full bg-tm-primary p-1.5 text-white ring-2 ring-white group-hover:bg-tm-navy">
          <Camera aria-hidden className="size-3.5" />
        </span>
      </button>
      <div>
        <p className="font-cond text-[13px] leading-none font-semibold tracking-[0.06em] text-tm-black uppercase">Foto</p>
        <p className="mt-1.5 text-[13px] text-tm-text-secondary">
          {progresso !== null ? `Enviando… ${Math.round(progresso * 100)}%` : "Toque na foto para trocar. Depois, salve."}
        </p>
      </div>
      <input ref={entrada} type="file" accept="image/*" hidden onChange={(e) => escolher(e.target.files?.[0])} />
    </div>
  );
}
