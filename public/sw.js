// Service worker do Tecnomotor Vídeos: torna o site instalável (PWA) e reabre mais rápido o que já foi baixado.
// Cuida só de GET do próprio site. Firebase (Auth, Firestore, Storage) fica em outros domínios e passa direto.
// Ao mudar a estratégia de cache, troque VERSAO para descartar os caches antigos.
const VERSAO = "v1";
const ESTATICOS = `estaticos-${VERSAO}`;
const PAGINAS = `paginas-${VERSAO}`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) if (nome !== ESTATICOS && nome !== PAGINAS) await caches.delete(nome);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;
  // Arquivos com hash no nome nunca mudam: cache primeiro.
  if (/\/_next\/static\/|\/icones\/|\/marca\//.test(url.pathname)) evento.respondWith(cachePrimeiro(pedido));
  // Telas: sempre a versão nova da rede; sem conexão, a última que abriu.
  else if (pedido.mode === "navigate") evento.respondWith(redePrimeiro(pedido));
});

async function cachePrimeiro(pedido) {
  const cache = await caches.open(ESTATICOS);
  const guardado = await cache.match(pedido);
  if (guardado) return guardado;
  const resposta = await fetch(pedido);
  if (resposta.ok) cache.put(pedido, resposta.clone());
  return resposta;
}

async function redePrimeiro(pedido) {
  const cache = await caches.open(PAGINAS);
  try {
    const resposta = await fetch(pedido);
    if (resposta.ok) cache.put(pedido, resposta.clone());
    return resposta;
  } catch {
    return (
      (await cache.match(pedido)) ??
      new Response(
        '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem conexão</title><body style="font-family:Roboto,Arial,sans-serif;padding:2rem;color:#1C2531"><h1 style="font-size:1.25rem">Sem conexão com a internet</h1><p>O Tecnomotor Vídeos precisa de internet para enviar e consultar vídeos. Confira a conexão e tente de novo.</p></body></html>',
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
      )
    );
  }
}
