export function buildTaskPrompt({ topic, n, commitsText }) {
  const prompt = `
Devolvé SOLO texto plano (sin Markdown, sin JSON).
Usá EXACTAMENTE este formato y en este orden, sin secciones extra:

**TITULO**
<una línea que empiece con TASK ...>

**DESCRIPCION**
<2-4 líneas>

**CRITERIA**
1) <criterio 1 verificable>
2) <criterio 2 verificable>

**ESFUERZO (horas segun lo leido en el git)**
<un número: 2, 4, 8 o 16>

Tema (si aplica): ${topic || "(no especificada)"}

Commits (últimos ${n}):
${commitsText}

Reglas:
- Criteria: EXACTAMENTE 2 items numerados 1) y 2)
- No agregues nada fuera de esas secciones.
- No uses palabras genéricas como "rendimiento" o "estabilidad" si no aparecen en commits/archivos.
- Si aparece "Scanner", "Barcode", "ZXing", "MLKit", "Kiosk" en commits/paths, el título y descripción deben mencionarlo explícitamente.
- La descripción debe explicar el problema real y el resultado esperado (ej: que el kiosk lea códigos de barra).

`.trim();

  return { messages: [{ role: "user", content: prompt }] };
}
