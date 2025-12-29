export async function ollamaChat({ host, model, messages }) {
  const log = (m) => console.error(m);

  const payload = {
    model,
    stream: false,
    messages,
    options: {
      num_predict: 250, // salida máxima (subí/bajá)
      temperature: 0.2,
    },
  };

  // mini métricas para ver si se está yendo al carajo el prompt
  const chars = JSON.stringify(payload).length;
  const msgCount = Array.isArray(messages) ? messages.length : 0;
  const userChars = Array.isArray(messages)
    ? messages.reduce((acc, m) => acc + (m?.content?.length || 0), 0)
    : 0;

  log(`🤖 Ollama: enviando request...`);
  log(`   host: ${host}`);
  log(`   model: ${model}`);
  log(`   messages: ${msgCount}`);
  log(`   approx user chars: ${userChars}`);
  log(`   payload chars: ${chars}`);

  const t0 = Date.now();
  const res = await fetch(`${host}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const ms = Date.now() - t0;

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Ollama HTTP ${res.status} (${ms}ms): ${txt}`);
  }

  const data = await res.json();
  const out = (data?.message?.content || "").trim();

  log(`✅ Ollama: respuesta recibida (${ms}ms)`);
  log(`   output chars: ${out.length}`);

  return out;
}
