// Sobe o `next dev` apontando para os emuladores do Firebase (funciona no Windows sem cross-env).
import { spawn } from "node:child_process";

const filho = spawn("npx", ["next", "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_USE_FIREBASE_EMULATOR: "true" },
});
filho.on("exit", (codigo) => process.exit(codigo ?? 0));
