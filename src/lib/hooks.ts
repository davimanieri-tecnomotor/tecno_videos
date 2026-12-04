"use client";

import { useEffect, useRef, useState } from "react";
import { onSnapshot, type DocumentReference, type Query } from "firebase/firestore";

interface Estado<T> {
  chave: string | null;
  dados: T;
  erro: Error | null;
}

/**
 * Lista em tempo real. `chave` identifica a consulta: quando muda, a consulta é refeita;
 * null desliga. `montar` só roda no navegador, dentro do efeito.
 */
export function useLista<T>(chave: string | null, montar: () => Query<T>) {
  const montarRef = useRef(montar);
  useEffect(() => {
    montarRef.current = montar;
  });
  const [estado, setEstado] = useState<Estado<T[]>>({ chave: null, dados: [], erro: null });

  useEffect(() => {
    if (chave === null) return;
    return onSnapshot(
      montarRef.current(),
      (snap) => setEstado({ chave, dados: snap.docs.map((d) => d.data()), erro: null }),
      (erro) => setEstado({ chave, dados: [], erro }),
    );
  }, [chave]);

  const atual = estado.chave === chave;
  return {
    dados: atual ? estado.dados : [],
    carregando: chave !== null && !atual,
    erro: atual ? estado.erro : null,
  };
}

/** Documento em tempo real. `undefined` enquanto carrega, `null` se não existe. */
export function useDocumento<T>(chave: string | null, montar: () => DocumentReference<T>) {
  const montarRef = useRef(montar);
  useEffect(() => {
    montarRef.current = montar;
  });
  const [estado, setEstado] = useState<Estado<T | null>>({ chave: null, dados: null, erro: null });

  useEffect(() => {
    if (chave === null) return;
    return onSnapshot(
      montarRef.current(),
      (snap) => setEstado({ chave, dados: snap.exists() ? snap.data() : null, erro: null }),
      (erro) => setEstado({ chave, dados: null, erro }),
    );
  }, [chave]);

  const atual = estado.chave === chave;
  return {
    dados: atual ? estado.dados : undefined,
    carregando: chave !== null && !atual,
    erro: atual ? estado.erro : null,
  };
}
