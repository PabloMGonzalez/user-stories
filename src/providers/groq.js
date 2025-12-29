import fs from "fs";
import os from "os";
import path from "path";
import readline from "readline";
import Groq from "groq-sdk";

const keyFile = path.join(os.homedir(), ".groq_api_key");

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });

    process.stdout.write(question);

    const origWrite = rl._writeToOutput;
    rl._writeToOutput = function (str) {
      if (rl.stdoutMuted) return;
      origWrite.call(rl, str);
    };
    rl.stdoutMuted = true;

    rl.question("", (answer) => {
      rl.close();
      resolve((answer || "").trim());
    });
  });
}

async function getApiKey() {
  if (fs.existsSync(keyFile)) {
    const k = fs.readFileSync(keyFile, "utf-8").trim();
    if (k) return k;
  }

  console.error(`ℹ️ No existe o está vacío: ${keyFile}`);
  const apiKey = await askHidden("Pegá tu GROQ_API_KEY (no se mostrará): ");
  console.error("");

  if (!apiKey) throw new Error("No se ingresó ninguna key.");

  fs.writeFileSync(keyFile, apiKey + "\n", { encoding: "utf-8", mode: 0o600 });
  console.error(`✅ Guardada en ${keyFile}`);
  return apiKey;
}

export async function groqChat({ model, messages }) {
  const log = (m) => console.error(m);

  const apiKey = await getApiKey();
  const client = new Groq({ apiKey });

  const payloadChars = JSON.stringify({ model, messages }).length;
  log(`🤖 Groq: enviando request...`);
  log(`   model: ${model}`);
  log(`   messages: ${messages?.length || 0}`);
  log(`   payload chars: ${payloadChars}`);

  const t0 = Date.now();
  const res = await client.chat.completions.create({
    model,
    messages,
    temperature: 0.2,
    max_tokens: 250, // salida corta => más rápido y menos límites
  });
  const ms = Date.now() - t0;

  const out = (res.choices?.[0]?.message?.content || "").trim();
  log(`✅ Groq: respuesta recibida (${ms}ms)`);
  log(`   output chars: ${out.length}`);

  return out;
}
