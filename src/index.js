import path from "path";
import {
  isGitRepo,
  getRecentCommitsWithFiles,
  commitsToText,
} from "./git/context.js";
import { ollamaChat } from "./providers/ollama.js";
import { buildTaskPrompt } from "./templates/task.js";
import { writeTaskTxt } from "./render/text.js";

export async function runTask({ topic, n, outDir, ollamaHost, model }) {
  if (!isGitRepo()) throw new Error("No estás en un repo git.");

  const commits = getRecentCommitsWithFiles(n);
  const commitsText = commitsToText(commits);

  const { messages } = buildTaskPrompt({ topic, n, commitsText });

  const txt = await ollamaChat({ host: ollamaHost, model, messages });
  if (!txt) throw new Error("Respuesta vacía del modelo.");

  return writeTaskTxt({
    outDir: path.resolve(outDir),
    content: txt.trim() + "\n",
  });
}
