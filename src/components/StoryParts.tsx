import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import { actionById, type ActionId } from '../data/actions'
import { CHAPTERS, ORDER, type ChatLine } from '../data/chapters'
import { useProgress } from '../hooks/useProgress'

/** "Chapter 2 of 4 · ~26 min left" with one segment per chapter. Links to the journey on My Shield. */
export function ChapterBar({ id }: { id: ActionId }) {
  const { p } = useProgress()
  const left = ORDER.filter(x => !p.done[x]).reduce((m, x) => m + CHAPTERS[x].mins, 0)
  return (
    <Link to="/dashboard" className="flex items-center gap-3 rounded-full bg-snow/85 py-1.5 pl-3 pr-4 text-xs font-bold shadow-sm transition hover:shadow-md" aria-label={`Chapter ${CHAPTERS[id].n} of 4. Open your journey.`}>
      <span className="flex gap-1">{ORDER.map(x => { const a = actionById(x)
        return <span key={x} className={`h-2.5 rounded-full transition-all ${x === id ? 'w-8' : 'w-4'}`} style={{ background: p.done[x] ? a.hex : x === id ? a.hex + '88' : '#E4DCF5' }} /> })}</span>
      <span>Chapter {CHAPTERS[id].n} of 4</span>
      {left > 0 && <span className="hidden items-center gap-1 text-slate-400 sm:inline-flex"><Clock aria-hidden size={12} /> ~{left} min left</span>}
    </Link>
  )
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
