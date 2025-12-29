import { execSync } from "child_process";

const run = (cmd) =>
  execSync(cmd, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();

export const isGitRepo = () => {
  try {
    return run("git rev-parse --is-inside-work-tree").trim() === "true";
  } catch {
    return false;
  }
};

const MAX_FILES = 4;
const MAX_AREAS = 4;

const area2 = (p) => {
  const parts = p.split("/").filter(Boolean);
  return parts.slice(0, Math.min(3, parts.length)).join("/"); // 3 niveles suele ser suficiente
};

export const getRecentCommitsWithFiles = (n) => {
  // name-status: A/M/D + path
  const raw = run(
    `git log -n ${n} --pretty=format:"__C__%n%h|%s" --name-status`
  );

  return raw
    .split("__C__")
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const lines = b
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
      const [header, ...fileLines] = lines;

      const [hash, subject] = (header || "").split("|");

      const files = fileLines.slice(0, MAX_FILES).map((l) => {
        const [status, ...rest] = l.split(/\s+/);
        return { status, path: rest.join(" ") };
      });

      const areas = [...new Set(files.map((f) => area2(f.path)))].slice(
        0,
        MAX_AREAS
      );

      return { hash, subject, files, areas };
    });
};

export const commitsToText = (commits) =>
  commits
    .map((c) => {
      const filesTxt = c.files.map((f) => `${f.status} ${f.path}`).join(", ");
      const areasTxt = c.areas?.length ? ` (areas: ${c.areas.join(", ")})` : "";
      return `- [${c.hash}] ${c.subject} :: ${
        filesTxt || "(sin archivos)"
      }${areasTxt}`;
    })
    .join("\n");
