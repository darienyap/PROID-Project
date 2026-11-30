export const KEY = 'dhs.progress.v2'
export function load<T>(fallback: T): T {
  try { const r = localStorage.getItem(KEY); return r ? { ...fallback, ...JSON.parse(r) } : fallback } catch { return fallback }
}
export function save(v: unknown) { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* storage unavailable */ } }
export function clear() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } }
