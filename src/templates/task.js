export function buildTaskPrompt({ topic, n, commitsText }) {
  const prompt = `
Generá un output en Markdown (sin texto extra) con esta estructura EXACTA:

# Título
<una línea>

## Descripción
<2 líneas, claro y orientado a valor>

## Criteria
- [ ] <criterio 1 verificable>
- [ ] <criterio 2 verificable>

## Esfuerzo (horas)
<number>

Preferencia de tema (si aplica): ${topic || "(no especificada)"}

Commits (últimos ${n}):
${commitsText}

Reglas:
- El esfuerzo debe ser un número (ej: 2, 4, 8, 16).
- No incluyas secciones adicionales.
- No incluyas código.
`.trim();

  return { messages: [{ role: "user", content: prompt }] };
}
