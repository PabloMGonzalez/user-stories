# us-cli — TASK generator (versión 1.0)

CLI para generar **tasks/user stories en Markdown** a partir de los **últimos commits de Git** del repositorio actual, usando **Groq** como motor de IA.

---

## Qué hace

- Verifica que estés dentro de un **repositorio Git**.
- Lee los **últimos N commits** (por defecto `3`), incluyendo:
  - hash corto
  - mensaje del commit
  - fecha
  - lista de archivos modificados
- Arma un prompt fijo y le pide al modelo que devuelva **solo Markdown** con esta estructura exacta:
  - `# Título`
  - `## Descripción`
  - `## Criteria` (checkboxes)
  - `## Esfuerzo (horas)` (número)
- Guarda el resultado en un archivo `.md` dentro de un directorio de salida.

---

## Requisitos

- Node.js (ESM)
- Git instalado y disponible en PATH
- Una API key de Groq

---

## Instalación

```bash
npm i
```
