import path from "path";
import {
  isGitRepo,
  getRecentCommitsWithFiles,
  commitsToText,
} from "./git/context.js";
import { ollamaChat } from "./providers/ollama.js";
import { groqChat } from "./providers/groq.js";
import { buildTaskPrompt } from "./templates/task.js";
import { writeTaskTxt } from "./render/text.js"; // o tu writer actual

export async function runTask({
  topic,
  n,
  outDir,
  provider,
  model,
  ollamaHost,
}) {
  if (!isGitRepo()) throw new Error("No estás en un repo git.");

  const commits = getRecentCommitsWithFiles(n);
  const commitsText = commitsToText(commits);

  const { messages } = buildTaskPrompt({ topic, n, commitsText });

  let txt = "";
  if (provider === "groq") {
    txt = await groqChat({ model, messages });
  } else {
    txt = await ollamaChat({ host: ollamaHost, model, messages });
  }

  txt = txt.trim().replace(/\n(2|4|8|16)\s*$/, "\nESFUERZO: $1 horas");

  if (!txt) throw new Error("Respuesta vacía del modelo.");

  return writeTaskTxt({
    outDir: path.resolve(outDir),
    content: txt.trim() + "\n",
  });
}
