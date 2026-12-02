import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

/** Every game's in-progress state lives under this prefix in the player's own browser (localStorage). */
export const GAME_PREFIX = 'dhs.game.'

// Sets don't survive JSON, so tag them on the way in and rebuild them on the way out.
const encode = (v: unknown) => JSON.stringify(v, (_k, x) => (x instanceof Set ? { __set: [...x] } : x))
const decode = (s: string) => JSON.parse(s, (_k, x) => (x && typeof x === 'object' && Array.isArray(x.__set) ? new Set(x.__set) : x))

/**
 * Like useState, but the value is remembered in this browser, so leaving the page and coming back
 * picks up where the player left off. Values must be JSON-friendly (plus Sets).
 */
export function usePersistedState<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const full = GAME_PREFIX + key
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(full); if (raw != null) return decode(raw) as T } catch { /* storage unavailable or corrupt */ }
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  useEffect(() => { try { localStorage.setItem(full, encode(value)) } catch { /* storage unavailable */ } }, [full, value])
  return [value, setValue]
}

/** Read one saved value without a hook (e.g. to show "Continue" on a menu). */
export function readSaved<T>(key: string): T | undefined {
  try { const raw = localStorage.getItem(GAME_PREFIX + key); return raw == null ? undefined : decode(raw) as T } catch { return undefined }
}

/** Remove saved state for one game (keys starting with `game.`), or every game when no name is given. */
export function clearSaved(game?: string) {
  try {
    const prefix = GAME_PREFIX + (game ? game + '.' : '')
    Object.keys(localStorage).filter(k => k.startsWith(prefix)).forEach(k => localStorage.removeItem(k))
  } catch { /* ignore */ }
}
