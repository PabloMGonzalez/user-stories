export function buildTaskPrompt({ topic, n, commitsText }) {
  const prompt = `
Devolvé SOLO texto plano.
Usá EXACTAMENTE este formato, con estos encabezados y signos, sin agregar secciones extra:

TITULO:
<una línea corta>

TASK:
<una línea que explique la tarea>

DESCRIPCION:
<2-4 líneas (pueden ser 2 párrafos), explicando problema real y resultado esperado>

CRITERIA:
1) <criterio 1 verificable>
2) <criterio 2 verificable>

ESFUERZO:
<X horas>

Reglas estrictas:
- Criteria: EXACTAMENTE 2 items numerados 1) y 2)
- ESFUERZO debe ser exactamente una sola línea al final: "ESFUERZO: <2|4|8|16> horas"
- No escribas nada después de la línea de ESFUERZO.
- No uses palabras genéricas como "rendimiento" o "estabilidad" si no aparecen en commits/snippet.
- Si aparecen "Scanner", "Barcode", "ZXing", "MLKit", "Kiosk" en commits/paths/snippet, mencionarlo explícitamente en TASK o DESCRIPCION.

Tema (si aplica): ${topic || "(no especificada)"}

Commits (últimos ${n}):
${commitsText}
`.trim();

  return { messages: [{ role: "user", content: prompt }] };
}
