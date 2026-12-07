import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, CheckCircle2, Timer, SkipForward } from 'lucide-react'
import { TIERS, TIER_ORDER, type Concept, type Question } from '../../data/shieldionAnswerBank'
import { useProgress } from '../../hooks/useProgress'
import Mascot from '../../components/Mascot'
import Rich, { SAFETY_KEYS } from '../../components/Rich'
import RarityReveal from './RarityReveal'

/**
 * Full-screen feedback after each round. Three layers, kept short:
 * 1. Your answer and why it helps.  2. Another strong answer.  3. A "hidden knowledge" ultra-rare answer, with a one-tap reflection.
 * The reflection ("new to me") is saved locally and feeds the Wrapped recap's "lesson you discovered".
 */
export default function AnswerPopup({ q, concept, answer, timedOut, last, onNext }: { q: Question; concept: Concept | null; answer: string; timedOut?: boolean; last: boolean; onNext: () => void }) {
  const { p, patch } = useProgress()
  const [all, setAll] = useState(false)
  const others = q.concepts.filter(c => c.id !== concept?.id)
  const strong = others.find(c => c.tier === 'common') ?? others.find(c => c.tier === 'less') ?? others[0]
  const hidden = others.find(c => c.tier === 'ultra' && c.id !== strong?.id) ?? others.find(c => c.tier === 'rare' && c.id !== strong?.id)
  const key = hidden ? `${q.id}:${hidden.id}` : ''
  const reflected = p.lessons.includes(key) ? 'new' : p.known.includes(key) ? 'knew' : null
  const reflect = (v: 'new' | 'knew') => patch(s => ({ ...s, lessons: v === 'new' ? [...new Set([...s.lessons, key])] : s.lessons.filter(x => x !== key), known: v === 'knew' ? [...new Set([...s.known, key])] : s.known.filter(x => x !== key) }))
  const Card = ({ c, title, glow }: { c: Concept; title: string; glow?: boolean }) => { const t = TIERS[c.tier]
    return <div className={`rounded-3xl border-2 p-4 ${glow ? 'shadow-xl' : ''}`} style={{ borderColor: t.color + (glow ? 'cc' : '66'), background: t.color + (glow ? '1c' : '10'), boxShadow: glow ? `0 0 40px ${t.color}55` : undefined }}>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: t.color }}>{title}</p>
        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-snow" style={{ background: t.color }}>{t.label} · +{t.pts}</span></div>
      <p className={`mt-1.5 font-display font-semibold leading-snug ${glow ? 'text-xl' : 'text-lg'}`}>{c.label}</p>
      <p className="mt-1 text-sm text-slate-300"><Rich text={c.why} keys={SAFETY_KEYS} smart /></p>
    </div> }
  // Lock page scroll while open.
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o } }, [])
  // Portal to <body>: the round card is animated (transform) and clips overflow, which would trap a fixed overlay inside it.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Round feedback">
      <div className="max-h-[94vh] w-full max-w-2xl animate-pop overflow-y-auto rounded-t-[2rem] border-2 border-violet/30 bg-navy p-5 shadow-2xl sm:rounded-[2rem] sm:p-7">
        {/* 1 · your answer */}
        {concept ? <>
          <div className="flex items-start justify-between gap-3"><RarityReveal tier={concept.tier} /><Mascot mood="cheer" size={64} className="shrink-0" /></div>
          <p className="mt-4 flex items-start gap-2 font-display text-2xl font-bold leading-tight"><CheckCircle2 aria-hidden className="mt-1 shrink-0 text-teal" size={22} /> {concept.label}</p>
          <p className="mt-1 text-sm text-slate-400">You typed: "{answer}"</p>
          <p className="mt-3 rounded-2xl bg-violet/10 p-4 text-slate-100"><b className="text-violet">Why it helps: </b><Rich text={concept.why} keys={SAFETY_KEYS} smart /></p>
        </> : <div className="flex items-start gap-3"><Mascot mood="oops" size={64} className="shrink-0" />
          <div><p className="flex items-center gap-2 font-display text-2xl font-bold">{timedOut ? <><Timer aria-hidden size={22} className="text-coral" /> Time's up!</> : <><SkipForward aria-hidden size={22} /> Round skipped</>}</p>
            <p className="mt-1 text-slate-300">No points this time, and that's fine. Here's what you could have said:</p></div></div>}

        {/* 2 · another strong answer */}
        {strong && <div className="mt-5 animate-fadeUp" style={{ animationDelay: '250ms' }}><Card c={strong} title={concept ? '👍 Another strong answer' : '👍 A strong answer'} /></div>}

        {/* 3 · hidden knowledge */}
        {hidden && <div className="mt-4 animate-fadeUp" style={{ animationDelay: '500ms' }}>
          <Card c={hidden} title="🤯 Hidden knowledge: most people miss this" glow />
          <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
            <span className="text-sm font-bold">Had you thought of this?</span>
            <button aria-pressed={reflected === 'knew'} onClick={() => reflect('knew')} className={`rounded-full border-2 px-3 py-1 text-xs font-bold ${reflected === 'knew' ? 'border-teal bg-teal text-snow' : 'border-white/15 bg-snow'}`}>Yes, I knew it</button>
            <button aria-pressed={reflected === 'new'} onClick={() => reflect('new')} className={`rounded-full border-2 px-3 py-1 text-xs font-bold ${reflected === 'new' ? 'border-pink bg-pink text-snow' : 'border-white/15 bg-snow'}`}>💡 New to me</button>
            {reflected === 'new' && <span className="animate-pop text-xs font-bold text-pink">Saved to your Wrapped ✨</span>}
          </div></div>}

        {/* everything else, on demand */}
        <button className="mt-4 text-sm font-bold text-violet underline" onClick={() => setAll(v => !v)} aria-expanded={all}>{all ? 'Hide' : 'See'} all {q.concepts.length} answers that count</button>
        {all && <ul className="mt-2 grid animate-fadeUp gap-1.5 text-sm sm:grid-cols-2">{[...q.concepts].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)).map(c =>
          <li key={c.id} className="rounded-xl border bg-snow px-3 py-2" style={{ borderColor: TIERS[c.tier].color + '55' }}><span className="text-[10px] font-extrabold tracking-widest" style={{ color: TIERS[c.tier].color }}>{TIERS[c.tier].label}</span><br />{c.label}</li>)}</ul>}
        <p className="mt-3 text-[11px] text-slate-400">Rarity tiers are a demo estimate from a predefined answer bank, not real player data.</p>

        <button className="btn-violet mt-5 w-full sm:w-auto" onClick={onNext} autoFocus>{last ? 'See my results' : 'Next round'} <ArrowRight aria-hidden size={16} /></button>
      </div>
    </div>,
    document.body,
  )
}
