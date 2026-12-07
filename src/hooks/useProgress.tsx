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
  /** Unsent Room: current room (0–3), solved puzzle ids, mirror cleared, and the seed for this run's door codes. */
  room: { stage: number; solved: string[]; mirror: boolean; seed: number; sparks: string[]; time?: number; runSparks?: number; best?: number }
  /** "Would you spot it?" best score out of 4 (used by a side quest). */
  spotit: { best: number; plays: number }
  /** Daily "What would you do?": `pick` is today's first choice (survives reload), `days` = days practised, `good` = days the first pick was a good one. No streaks. */
  daily: { last: string; pick: number | null; days: number; good: number }
  /** SHIELDION "hidden knowledge" answers the player marked as new to them / already known ("qId:conceptId"). Feeds the Wrapped recap. */
  lessons: string[]
  /** Finale: which of the four skills were got right on the first try (null until played). */
  finale?: Partial<Record<ActionId, boolean>>
  known: string[]
}
const empty = (): Progress => ({
  xp: 0, done: { boundaries:false, think:false, report:false, support:false }, badges: [],
  optional: { daily:0, scanner:0, redesign:0, cases:[] }, best: { shieldion: 0 },
  room: { stage: 0, solved: [], mirror: false, seed: 0, sparks: [] },
  spotit: { best: 0, plays: 0 },
  daily: { last: '', pick: null, days: 0, good: 0 },
  lessons: [], known: [],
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
