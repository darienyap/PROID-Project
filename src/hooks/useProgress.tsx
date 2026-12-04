import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ACTIONS, type ActionId } from '../data/actions'
import { load, save, clear } from '../utils/storage'

export const XP_PER_ACTIVITY = 100
export const CHAMPION = 'Digital Safety Champion'
export interface Progress {
  xp: number
  done: Record<ActionId, boolean>
  badges: string[]
  optional: { daily: number; scanner: number; redesign: number; cases: string[] }
  best: { shieldion: number }
  room: { pieces: number[]; explored: string[]; mirror: boolean; door: boolean }
  /** "Would you spot it?" best score out of 4 (used by a side quest). */
  spotit: { best: number; plays: number }
  /** Pip's daily check-in. `pick` is today's answer so it survives a reload. */
  daily: { last: string; streak: number; best: number; total: number; pick: boolean | null }
}
const empty = (): Progress => ({
  xp: 0, done: { boundaries:false, think:false, report:false, support:false }, badges: [],
  optional: { daily:0, scanner:0, redesign:0, cases:[] }, best: { shieldion: 0 },
  room: { pieces: [], explored: [], mirror: false, door: false },
  spotit: { best: 0, plays: 0 },
  daily: { last: '', streak: 0, best: 0, total: 0, pick: null },
})
interface Ctx {
  p: Progress; completed: number; allDone: boolean; toast: string | null
  complete: (id: ActionId) => boolean
  patch: (fn: (p: Progress) => Progress) => void
  reset: () => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useProgress = () => useContext(C)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(() => load(empty()))
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => { save(p) }, [p])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3800); return () => clearTimeout(t) }, [toast])
  const patch = useCallback((fn: (p: Progress) => Progress) => setP(fn), [])
  const complete = useCallback((id: ActionId) => {
    if (p.done[id]) return false
    const a = ACTIONS.find(x => x.id === id)!
    setP(prev => {
      if (prev.done[id]) return prev
      const done = { ...prev.done, [id]: true }
      const badges = [...prev.badges, a.badge]
      if (Object.values(done).every(Boolean) && !badges.includes(CHAMPION)) badges.push(CHAMPION)
      return { ...prev, done, badges, xp: prev.xp + XP_PER_ACTIVITY }
    })
    setToast(`+${XP_PER_ACTIVITY} XP. Shield component unlocked: ${a.badge}`)
    return true
  }, [p.done])
  const reset = useCallback(() => { clear(); setP(empty()) }, [])
  const value = useMemo(() => {
    const completed = Object.values(p.done).filter(Boolean).length
    return { p, completed, allDone: completed === 4, toast, complete, patch, reset }
  }, [p, toast, complete, patch, reset])
  return <C.Provider value={value}>{children}</C.Provider>
}
