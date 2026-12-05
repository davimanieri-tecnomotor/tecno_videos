"use client";

import { LucideProvider } from "lucide-react";

/** Traço dos ícones um pouco mais grosso que o padrão, para conversar com a fonte condensada em negrito. */
export function Icones({ children }: { children: React.ReactNode }) {
  return <LucideProvider strokeWidth={2.25}>{children}</LucideProvider>;
}
