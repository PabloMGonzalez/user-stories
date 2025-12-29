#!/usr/bin/env node
import { getArg, getIntArg } from "../src/utils/args.js";
import { runTask } from "../src/index.js";

const argv = process.argv.slice(2);
const topic = argv[0] && !argv[0].startsWith("-") ? argv[0] : "";

const n = getIntArg(argv, "-n", getIntArg(argv, "--n", 1));
const outDir = getArg(argv, "-o", getArg(argv, "--out", "./user-stories"));

const provider = getArg(argv, "--provider", "groq"); // ollama | groq

// defaults por provider
const ollamaHost = getArg(argv, "--ollama", "http://127.0.0.1:11434");
const ollamaModel = getArg(argv, "-m", getArg(argv, "--model", "llama3.2:3b"));

const groqModel = getArg(
  argv,
  "-m",
  getArg(argv, "--model", "llama-3.1-8b-instant")
);

// elegimos el model final según provider
const model = provider === "groq" ? groqModel : ollamaModel;

console.log(
  `📦 TASK con ${provider.toUpperCase()} (${model}) desde últimos ${n} commits...`
);

try {
  const filePath = await runTask({
    topic,
    n,
    outDir,
    provider,
    model,
    ollamaHost,
  });
  console.log(`✅ Generado: ${filePath}`);
} catch (e) {
  console.error("❌", e?.message || String(e));
  process.exit(1);
}
