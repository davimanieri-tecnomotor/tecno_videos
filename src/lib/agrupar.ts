import type { Usuario, Video } from "./tipos";

/** Vídeos por id do dono, para não consultar o banco por linha (corrige o N+1 das listas). */
export function videosPorUsuario(videos: Video[]): Map<string, Video[]> {
  const mapa = new Map<string, Video[]>();
  for (const v of videos) {
    if (!v.user) continue;
    const lista = mapa.get(v.user.id);
    if (lista) lista.push(v);
    else mapa.set(v.user.id, [v]);
  }
  return mapa;
}

export function usuariosPorId(usuarios: Usuario[]): Map<string, Usuario> {
  return new Map(usuarios.map((u) => [u.id, u]));
}
