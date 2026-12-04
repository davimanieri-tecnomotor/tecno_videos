// Sobe os emuladores do Firebase (auth, firestore, storage) no projeto demo, sem tocar a produção.
// O Java do emulador do Firestore cria sockets locais (unix domain) na pasta temporária do Windows,
// e em algumas máquinas isso falha com "Unable to establish loopback connection". Por isso a pasta
// desses sockets vai para .firebase/jt, dentro do projeto (ignorada pelo git).
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const pastaSockets = resolve(".firebase", "jt");
mkdirSync(pastaSockets, { recursive: true });

const opcoesJava = [process.env.JAVA_TOOL_OPTIONS, `-Djdk.net.unixdomain.tmpdir=${pastaSockets}`]
  .filter(Boolean)
  .join(" ");

const filho = spawn(
  "firebase",
  ["emulators:start", "--project", "demo-tecvideos", ...process.argv.slice(2)],
  { stdio: "inherit", shell: true, env: { ...process.env, JAVA_TOOL_OPTIONS: opcoesJava } },
);
filho.on("exit", (codigo) => process.exit(codigo ?? 0));
