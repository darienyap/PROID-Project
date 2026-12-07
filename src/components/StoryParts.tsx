import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, Shield, Target } from 'lucide-react'
import { actionById, type ActionId } from '../data/actions'
import { CHAPTERS, ORDER, type ChatLine } from '../data/chapters'
import { useProgress } from '../hooks/useProgress'
import Mascot from './Mascot'

/** "Chapter 2 of 4 · ~26 min left" with one segment per chapter. */
export function ChapterBar({ id, onStory }: { id: ActionId; onStory: () => void }) {
  const { p } = useProgress()
  const left = ORDER.filter(x => !p.done[x]).reduce((m, x) => m + CHAPTERS[x].mins, 0)
  return (
    <button onClick={onStory} className="flex items-center gap-3 rounded-full bg-snow/85 py-1.5 pl-3 pr-4 text-xs font-bold shadow-sm transition hover:shadow-md" aria-label={`Chapter ${CHAPTERS[id].n} of 4. Open the story so far.`}>
      <span className="flex gap-1">{ORDER.map(x => { const a = actionById(x)
        return <span key={x} className={`h-2.5 rounded-full transition-all ${x === id ? 'w-8' : 'w-4'}`} style={{ background: p.done[x] ? a.hex : x === id ? a.hex + '88' : '#E4DCF5' }} /> })}</span>
      <span>Chapter {CHAPTERS[id].n} of 4</span>
      {left > 0 && <span className="hidden items-center gap-1 text-slate-400 sm:inline-flex"><Clock aria-hidden size={12} /> ~{left} min left</span>}
      <BookOpen aria-hidden size={14} className="text-pink" />
    </button>
  )
}

/** Full-screen chapter card: previously, what this chapter is about (goal, action, barrier), time. Shown once per chapter, reopenable. */
export function ChapterIntro({ id, onStart }: { id: ActionId; onStart: () => void }) {
  const c = CHAPTERS[id], a = actionById(id)
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o } }, [])
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Chapter ${c.n}: ${c.title}`}>
      <div className="w-full max-w-lg animate-pop overflow-hidden rounded-[2rem] bg-snow shadow-2xl">
        <div className="relative px-6 pb-5 pt-7 text-snow" style={{ background: `linear-gradient(135deg, ${a.hex}, #8B5CF6)` }}>
          <p className="text-xs font-extrabold uppercase tracking-[.25em] opacity-90">Ari's story · Chapter {c.n} of 4</p>
          <h2 className="h-display mt-1 text-4xl">{c.title}</h2>
          <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold opacity-90"><Clock aria-hidden size={14} /> about {c.mins} minutes</p>
          <Mascot mood={c.n === 1 ? 'wave' : 'happy'} size={74} className="absolute -bottom-3 right-5" />
        </div>
        <div className="space-y-4 p-6">
          <div><p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">{c.n === 1 ? 'The story' : 'Previously'}</p><p className="mt-1 text-lg leading-snug">{c.previously}</p></div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-3"><p className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-widest" style={{ color: a.hex }}><Target aria-hidden size={13} /> The barrier</p><p className="mt-1 text-sm font-bold">{c.barrier}</p></div>
            <div className="rounded-2xl bg-white/5 p-3"><p className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-widest" style={{ color: a.hex }}><Shield aria-hidden size={13} /> You'll practise</p><p className="mt-1 text-sm font-bold">{c.practise}</p></div>
          </div>
          <p className="text-xs text-slate-400">IMDA action: <b className="text-white">{a.name}</b> · Goal: {c.goal}</p>
          <button className="btn-primary w-full" onClick={onStart} autoFocus>Start chapter {c.n} <ArrowRight aria-hidden size={16} /></button>
        </div>
      </div>
    </div>, document.body)
}

/** A short chat scene used for cliffhangers. */
export function ChatScene({ lines }: { lines: ChatLine[] }) {
  return <div className="mx-auto w-full max-w-sm space-y-1.5 rounded-3xl bg-[#F4F0FF] p-4 text-left text-sm shadow-inner">
    {lines.map((l, i) => <div key={i} className={`flex animate-pop flex-col ${l.me ? 'items-end' : 'items-start'}`} style={{ animationDelay: `${300 + i * 650}ms` }}>
      {!l.me && (i === 0 || lines[i - 1].from !== l.from) && <span className="mb-0.5 px-2 text-[11px] font-bold text-slate-400">{l.from}</span>}
      {l.text && <span className={`max-w-[85%] rounded-2xl px-3 py-2 ${l.me ? 'rounded-br-md bg-pink text-snow' : 'rounded-bl-md bg-snow shadow-sm'}`}>
        {l.text === '[screenshot]' ? <span className="block h-20 w-32 rounded-xl bg-gradient-to-br from-slate-500/40 to-slate-600/40 backdrop-blur" /> : l.text}</span>}
      {l.note && <span className="mt-0.5 px-2 text-[10px] font-bold italic text-slate-400">{l.note}</span>}
    </div>)}
  </div>
}

/** Chapter ending: the driving-question answer, the cliffhanger, and one tap to the next chapter. */
export function ChapterEnding({ id }: { id: ActionId }) {
  const { p, allDone } = useProgress()
  const c = CHAPTERS[id]
  const after = ORDER.slice(ORDER.indexOf(id) + 1).find(x => !p.done[x]) ?? ORDER.find(x => !p.done[x])
  const nextA = after && actionById(after)
  return (
    <div className="mt-6 text-center">
      <p className="mx-auto max-w-xl font-display text-2xl font-semibold leading-snug">"{c.now}"</p>
      <div className="mt-6 rounded-3xl border-2 border-dashed border-pink/30 p-4">
        <p className="text-xs font-extrabold uppercase tracking-widest text-pink">{c.n < 4 ? 'Meanwhile' : 'Epilogue'}</p>
        <p className="mt-1 font-semibold">{c.cliff.lead}</p>
        <div className="mt-3"><ChatScene lines={c.cliff.chat} /></div>
      </div>
      <div className="mt-6">
        {allDone
          ? <Link to={p.finale ? '/journey-complete' : '/finale'} className="btn-primary !px-7 !text-base">{p.finale ? 'See how it all ends' : "Final chapter: Mei's turn"} <ArrowRight aria-hidden size={18} /></Link>
          : after && nextA && <Link to={nextA.route} className="btn-primary !px-7 !text-base">Continue the story: Chapter {CHAPTERS[after].n} · {CHAPTERS[after].title} <ArrowRight aria-hidden size={18} /></Link>}
      </div>
    </div>
  )
}
