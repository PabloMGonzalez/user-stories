export function getArg(argv, flag, def) {
  const i = argv.indexOf(flag);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("-") ? argv[i + 1] : def;
}

export function getPositional(argv, idx, def = "") {
  const pos = argv.filter((a) => !a.startsWith("-"));
  return pos[idx] ?? def;
}

export function getIntArg(argv, flag, def) {
  const v = getArg(argv, flag, null);
  if (v == null) return def;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : def;
}
