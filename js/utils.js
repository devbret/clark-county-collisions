export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function uniqSorted(arr) {
  return Array.from(new Set(arr.filter(Boolean))).sort((a, b) =>
    String(a).localeCompare(String(b)),
  );
}

export function toNum(v, fallback = null) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function inRange(n, min, max) {
  if (!Number.isFinite(n)) return false;
  if (min != null && n < min) return false;
  if (max != null && n > max) return false;
  return true;
}

export function normalizeStr(s) {
  return String(s ?? "").trim();
}
