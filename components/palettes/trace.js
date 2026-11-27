/** Stable operator color shared by the timeline, details and task chain. */
export function traceColorForName(name) {
  const original = String(name);
  const normalized = original.replace(/( )?\d+/g, '').trim() || original;
  let hash = 2166136261;
  for (let index = 0; index < normalized.length; index += 1) {
    hash ^= normalized.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const slot = String((hash % 18) + 1).padStart(2, '0');
  return { bg: 'var(--msi-trace-' + slot + '-bg)', fg: 'var(--msi-trace-task-fg)' };
}
