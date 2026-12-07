import { useEffect, useRef, useState } from 'react'
import { ArrowRight, RotateCcw, Users } from 'lucide-react'
import Rich from '../../components/Rich'

/**
 * Chapter 2's final round (IMDA: Think Before You Act · barrier: normalisation, "it's just a joke").
 * The class chat starts laughing at a photo of Ari. The player picks a reply and the chat reacts, so they see
 * how one message changes what everyone else does. They can rewind and try other replies.
 */
interface Msg { from: string; text: string; me?: boolean; sys?: boolean; img?: boolean }
interface Reply { id: string; label: string; text: string; tone: 'best' | 'good' | 'meh' | 'bad'; then: Msg[]; ripple: string; spread: number }
const OPENING: Msg[] = [
  { from: 'Darren', text: '', img: true },
  { from: 'Darren', text: 'LOL look at this 😂' },
  { from: 'Kai', text: '😂😂😂 who sent this' },
  { from: 'Bella', text: 'wait… is that ari??' },
  { from: 'Darren', text: 'relax it\'s just a joke' },
]
const REPLIES: Reply[] = [
  { id: 'laugh', label: 'Laugh along', text: '😂😂', tone: 'bad', spread: 3,
    then: [{ from: 'Kai', text: 'fwd to the cca grp 😂' }, { from: 'Darren', text: 'see even they think it\'s funny' }],
    ripple: 'Laughing signals it\'s okay. **It spread to 3 more chats**, and Ari saw every reaction.' },
  { id: 'callout', label: 'Call it out, calmly', text: 'not cool. she didn\'t agree to this, and it might be fake. pls delete', tone: 'best', spread: 0,
    then: [{ from: 'Bella', text: 'ya true… that\'s actually messed up' }, { from: 'Darren', text: 'ok ok my bad' }, { from: '', text: 'Darren deleted a photo', sys: true }],
    ripple: 'One calm message gave others permission to agree. **Two people backed you up and the photo was deleted.**' },
  { id: 'rage', label: 'Go off at everyone', text: 'you\'re all disgusting, I\'m reporting every single one of you', tone: 'meh', spread: 1,
    then: [{ from: 'Darren', text: 'chill la drama' }, { from: 'Kai', text: 'lol triggered 😂' }],
    ripple: 'The anger made it about you, not the photo. **The chat got defensive and the "joke" kept going.** Calm and clear works better.' },
  { id: 'private', label: 'Stay quiet, report it, DM Ari', text: '', tone: 'good', spread: 1,
    then: [{ from: '', text: 'You reported the message', sys: true }, { from: 'Ari (private)', text: 'thank u for checking on me. it\'s fake btw' }],
    ripple: '**Private support really matters**, and reporting helps. But the chat didn\'t hear anyone object, so it lingered a while longer.' },
]
const COLORS: Record<string, string> = { Darren: '#5B9BF0', Kai: '#F2B84B', Bella: '#12B3A4', 'Ari (private)': '#F06BB0' }

export default function GroupChat({ onDone }: { onDone: () => void }) {
  const [pick, setPick] = useState<Reply | null>(null)
  const [shown, setShown] = useState(OPENING.length >= 1 ? 1 : 0) // reveal messages one by one
  const [tried, setTried] = useState<string[]>([])
  const end = useRef<HTMLDivElement>(null)
  const thread: Msg[] = [...OPENING, ...(pick ? [...(pick.text ? [{ from: 'You', text: pick.text, me: true }] : []), ...pick.then] : [])]
  useEffect(() => { if (shown >= thread.length) return; const t = setTimeout(() => setShown(n => n + 1), 750); return () => clearTimeout(t) }, [shown, thread.length])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [shown])
  const choose = (r: Reply) => { setPick(r); setTried(t => t.includes(r.id) ? t : [...t, r.id]) }
  const rewind = () => { setPick(null); setShown(OPENING.length) }
  const settled = pick && shown >= thread.length
  const canFinish = tried.some(id => ['callout', 'private'].includes(id))

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="glass p-5 sm:p-7">
        <p className="eyebrow text-violet">Final round · The group chat</p>
        <h2 className="h-display mt-1 text-3xl">"It's just a joke"</h2>
        <p className="mt-1 text-slate-300">You've named the excuses. Now it's happening in your class chat. What do you send?</p>
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
          {/* chat */}
          <div className="overflow-hidden rounded-3xl border-[6px] border-[#2D2A3E] bg-[#F4F0FF] shadow-xl">
            <div className="flex items-center gap-2 border-b border-black/5 bg-snow px-4 py-2.5"><span className="grid h-8 w-8 place-items-center rounded-full bg-violet text-snow"><Users aria-hidden size={16} /></span>
              <div><p className="text-sm font-bold leading-tight">Class 2B 📚</p><p className="text-[11px] text-slate-400">38 members</p></div></div>
            <div className="h-72 space-y-1.5 overflow-y-auto p-3 text-sm">
              {thread.slice(0, shown).map((m, i) => m.sys
                ? <p key={i} className="mx-auto w-fit animate-pop rounded-full bg-black/5 px-2.5 py-0.5 text-[11px] font-bold text-slate-400">{m.text}</p>
                : <div key={i} className={`flex animate-pop flex-col ${m.me ? 'items-end' : 'items-start'}`}>
                  {!m.me && (i === 0 || thread[i - 1].from !== m.from) && <span className="px-2 text-[11px] font-bold" style={{ color: COLORS[m.from] ?? '#6B6190' }}>{m.from}</span>}
                  {m.img ? <span className="grid h-24 w-36 place-items-center rounded-2xl bg-gradient-to-br from-slate-400/50 to-slate-500/50 text-[11px] font-bold text-snow backdrop-blur">photo hidden</span>
                    : <span className={`max-w-[85%] rounded-2xl px-3 py-2 ${m.me ? 'rounded-br-md bg-violet text-snow' : 'rounded-bl-md bg-snow shadow-sm'}`}>{m.text}</span>}
                </div>)}
              <div ref={end} />
            </div>
          </div>
          {/* choices / ripple */}
          <div>
            {!pick ? <>
              <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Your move</p>
              <div className="mt-2 space-y-2">{REPLIES.map(r => <button key={r.id} disabled={shown < OPENING.length} onClick={() => choose(r)}
                className={`w-full rounded-2xl border-2 p-3 text-left text-sm transition disabled:opacity-40 ${tried.includes(r.id) ? 'border-white/10 bg-white/5' : 'border-violet/30 bg-snow hover:-translate-y-0.5 hover:border-violet'}`}>
                <b>{r.label}</b>{r.text && <span className="mt-0.5 block text-xs text-slate-400">"{r.text}"</span>}{tried.includes(r.id) && <span className="mt-0.5 block text-[10px] font-bold text-slate-400">tried</span>}</button>)}</div>
            </> : settled ? <div className="animate-fadeUp">
              <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Ripple effect</p>
              <div className={`mt-2 rounded-2xl p-3 text-sm ${pick.tone === 'best' ? 'bg-emerald-500/10' : pick.tone === 'good' ? 'bg-teal/10' : pick.tone === 'meh' ? 'bg-amber-400/10' : 'bg-coral/10'}`}>
                <p className="font-display text-lg font-bold">{pick.tone === 'best' ? 'You changed the chat.' : pick.tone === 'good' ? 'You helped Ari.' : pick.tone === 'meh' ? 'Right idea, wrong way.' : 'It spread.'}</p>
                <p className="mt-1"><Rich text={pick.ripple} /></p>
                <p className="mt-2 text-xs font-bold text-slate-400">Spread to other chats: {pick.spread}</p>
              </div>
              <button className="btn-ghost mt-3 w-full" onClick={rewind}><RotateCcw aria-hidden size={14} /> Rewind and try another reply</button>
              {canFinish && <button className="btn-violet mt-2 w-full" onClick={onDone}>Finish chapter 2 <ArrowRight aria-hidden size={16} /></button>}
              {!canFinish && <p className="mt-2 text-xs font-bold text-slate-400">Rewind and find a reply that actually helps Ari.</p>}
            </div> : <p className="text-sm text-slate-400">Sending…</p>}
          </div>
        </div>
        <p className="mt-4 text-[11px] text-slate-400">Fictional chat. If something like this happens for real: don't forward it, report it, and check on the person.</p>
      </div>
    </div>
  )
}
