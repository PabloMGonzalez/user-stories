import { execSync } from "child_process";

const run = (cmd) =>
  execSync(cmd, {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trimEnd();

const log = (msg) => console.error(msg);

// Ajustables
const MAX_FILES_LIST = 4;
const DIFF_LINES = 10;
const UNIFIED = 2;

const NOISE_PARTS = [
  "/node_modules/",
  "/dist/",
  "/build/",
  "/out/",
  "/target/",
  "/bin/",
  "/obj/",
  "/.gradle/",
  "/.idea/",
  "/.vscode/",
  "/intermediates/",
  "/generated/",
  "/outputs/",
  "/coverage/",
  "/.next/",
  "/.nuxt/",
  "/.cache/",
];

const isNoisePath = (p) => {
  const s = p.replaceAll("\\", "/");
  return NOISE_PARTS.some((x) => s.includes(x));
};

export function isGitRepo() {
  try {
    return run("git rev-parse --is-inside-work-tree").trim() === "true";
  } catch {
    return false;
  }
}

function parseNumstat(raw) {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, d, ...rest] = l.split("\t");
      const added = a === "-" ? 0 : parseInt(a, 10) || 0;
      const deleted = d === "-" ? 0 : parseInt(d, 10) || 0;
      const file = rest.join("\t");
      return { file, added, deleted, changed: added + deleted };
    })
    .filter((x) => x.file && !isNoisePath(x.file))
    .sort((x, y) => y.changed - x.changed);
}

function parseNameStatus(raw) {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const parts = l.split(/\s+/);
      const status = parts[0];
      const path = parts.slice(1).join(" ");
      return { status, path };
    })
    .filter((x) => x.path && !isNoisePath(x.path))
    .slice(0, MAX_FILES_LIST);
}

function getDiffSnippet(hash, filePath) {
  if (!DIFF_LINES) return "";
  try {
    const diff = run(
      `git show ${hash} -U${UNIFIED} --no-color -- "${filePath}"`
    );
    return diff.split("\n").slice(0, DIFF_LINES).join("\n");
  } catch {
    return "";
  }
}

function getCommits(limit) {
  log(`🔎 Git: leyendo últimos ${limit} commits...`);
  const raw = run(
    `git log -n ${limit} --date=short --pretty=format:"%H|%h|%ad|%s"`
  );
  if (!raw) return [];
  return raw.split("\n").map((line) => {
    const [hash, short, date, subject] = line.split("|");
    return { hash, short, date, subject };
  });
}

function safeShow(hash, args) {
  try {
    return run(`git show ${hash} ${args} --pretty=format:""`);
  } catch {
    return "";
  }
}

export function getRecentCommitsWithFiles(n) {
  const commits = getCommits(n);
  if (!commits.length) return [];

  return commits.map((c, i) => {
    log(`📦 Git: commit ${i + 1}/${commits.length} ${c.short} "${c.subject}"`);

    const shortStat = safeShow(c.hash, "--shortstat");
    const nameStatusRaw = safeShow(c.hash, "--name-status");
    const numStatRaw = safeShow(c.hash, "--numstat");

    const files = parseNameStatus(nameStatusRaw);
    const numstat = parseNumstat(numStatRaw);

    const topFile = numstat[0]?.file || files[0]?.path || "";
    if (topFile) log(`   ↳ topFile: ${topFile}`);

    const diffSnippet = topFile ? getDiffSnippet(c.hash, topFile) : "";
    if (diffSnippet)
      log(`   ↳ diff: ${diffSnippet.split("\n").length} líneas (recortado)`);

    return {
      hash: c.short,
      subject: c.subject,
      date: c.date,
      shortStat,
      files, // [{status, path}]
      topFile,
      diffSnippet,
    };
  });
}

export function commitsToText(commits) {
  return commits
    .map((c) => {
      const filesTxt = c.files?.length
        ? c.files.map((f) => `${f.status} ${f.path}`).join(", ")
        : "(sin archivos relevantes)";

      const statTxt = c.shortStat ? `\n  Stats: ${c.shortStat}` : "";
      const diffTxt = c.diffSnippet
        ? `\n  Top diff (${c.topFile}):\n${c.diffSnippet}`
        : "";

      return `- [${c.hash}] ${c.subject} (${c.date})\n  Files: ${filesTxt}${statTxt}${diffTxt}`;
    })
    .join("\n\n");
}
