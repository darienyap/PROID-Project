import { GENERIC_UNSAFE, type Concept, type Question } from '../data/shieldionAnswerBank'
const STOP = new Set(['a','an','the','and','or','of','to','in','on','at','for','is','are','was','were','be','it','its','that','this','with','by','as','they','them','their','you','your','i','my','we','so','if','do','does','did','not','but'])
export function normalise(s: string): string {
  return s.toLowerCase().replace(/[‘’']/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
}
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/,'').replace(/^(.{4,}?)e$/,'$1')
const toks = (s: string) => normalise(s).split(' ').filter(Boolean)
const content = (s: string) => toks(s).filter(w => !STOP.has(w)).map(stem)

/** Does the normalised answer match an alias? Phrase containment, or all content stems of a short alias present. */
function aliasMatches(answer: string, alias: string): boolean {
  const a = normalise(answer), al = normalise(alias)
  if (!al) return false
  if (a.includes(al)) return true
  const ac = new Set(content(answer)); const lc = content(alias)
  if (lc.length < 2) return false
  const hit = lc.filter(w => ac.has(w)).length
  return hit === lc.length
}
export type Verdict =
  | { kind: 'ok'; concept: Concept }
  | { kind: 'unsafe'; why: string }
  | { kind: 'empty' }
  | { kind: 'unknown' }
export function validate(q: Question, raw: string): Verdict {
  const text = raw.trim()
  if (normalise(text).length < 3) return { kind: 'empty' }
  for (const rule of [...q.unsafe, GENERIC_UNSAFE]) if (rule.patterns.some(p => p.test(text))) return { kind: 'unsafe', why: rule.why }
  let best: { c: Concept; score: number } | null = null
  const nt = normalise(text)
  for (const c of q.concepts) {
    for (const al of c.aliases) {
      if (!aliasMatches(text, al)) continue
      // prefer longer, more specific alias hits and rarer concepts on ties
      const score = normalise(al).length + (nt.includes(normalise(al)) ? 5 : 0)
      if (!best || score > best.score) best = { c, score }
    }
  }
  return best ? { kind: 'ok', concept: best.c } : { kind: 'unknown' }
}
