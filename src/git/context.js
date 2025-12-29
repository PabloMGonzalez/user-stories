import { execSync } from "child_process";

function run(cmd) {
  return execSync(cmd, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();
}

export function isGitRepo() {
  try {
    return run("git rev-parse --is-inside-work-tree").trim() === "true";
  } catch {
    return false;
  }
}

export function getRecentCommitsWithFiles(n) {
  const raw = run(
    `git log -n ${n} --date=short --pretty=format:"__C__%n%h|%s|%cd" --name-only`
  );

  const blocks = raw
    .split("__C__")
    .map((b) => b.trim())
    .filter(Boolean);

  const commits = [];
  for (const b of blocks) {
    const lines = b
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    const header = lines[0] ?? "";
    const files = lines.slice(1);
    const [hash, subject, date] = header.split("|");
    commits.push({ hash, subject, date, files });
  }
  return commits;
}

export function commitsToText(commits) {
  return commits
    .map(
      (c) =>
        `- [${c.hash}] ${c.subject} (${c.date}) :: ${
          c.files.join(", ") || "(sin archivos)"
        }`
    )
    .join("\n");
}
