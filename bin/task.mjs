#!/usr/bin/env node
import { getArg, getIntArg } from "../src/utils/args.js";
import { runTask } from "../src/index.js";

const argv = process.argv.slice(2);
const topic = argv[0] && !argv[0].startsWith("-") ? argv[0] : "";

const n = getIntArg(argv, "-n", getIntArg(argv, "--n", 3));
const outDir = getArg(argv, "-o", getArg(argv, "--out", "./user-stories"));

const ollamaHost = getArg(argv, "--ollama", "http://127.0.0.1:11434");
const model = getArg(argv, "-m", getArg(argv, "--model", "llama3.1:8b"));

console.log(`📦 TASK con Ollama (${model}) desde últimos ${n} commits...`);

try {
  const filePath = await runTask({ topic, n, outDir, ollamaHost, model });
  console.log(`✅ Generado: ${filePath}`);
} catch (e) {
  console.error("❌", e?.message || String(e));
  process.exit(1);
}
