/**
 * Subcaminho onde o site é publicado: no GitHub Pages de projeto é "/<repositório>", no localhost é vazio.
 * O next/link e o router já somam isso sozinhos; use `comBase` só no que o Next não toca
 * (arquivos de public/, window.location, manifesto, service worker).
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const comBase = (caminho: string) => `${BASE}${caminho}`;

/** Ficha do usuário no admin. O id vai na query porque o site é estático (sem rota dinâmica). */
export const rotaFicha = (id: string) => `/admin/usuarios/ficha?id=${encodeURIComponent(id)}`;
