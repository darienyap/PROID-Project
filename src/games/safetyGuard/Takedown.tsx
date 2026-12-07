import { useEffect, useMemo, useRef, useState } from 'react'
import { Eye, Check, X, FolderOpen, ArrowRight, RotateCcw } from 'lucide-react'
import Rich from '../../components/Rich'

/**
 * Chapter 3 · "Takedown" (IMDA: Report · barrier: "reporting won't make a difference").
 * Ari's AI fake is live in two places. The player plays action cards and watches a live tracker:
 * some routes work, some stall, some make it worse. The lesson is that reporting is real but uneven, and there is more than one route.
 * Fictional and simplified; real timelines and outcomes vary.
 */
type Place = 'chat' | 'forum'
type Tone = 'good' | 'meh' | 'bad'
interface Card { id: string; title: string; sub: string; tone: Tone; day: string; result: string; removes?: Place; views?: number; flag?: 'receipts' | 'support' }
const PHASES: { title: string; brief: string; cards: Card[]; needs: (f: Flags) => boolean }[] = [
  { title: 'Day 1 · It\'s spreading', brief: 'The fake is in the class chat and on a forum. What does Ari do first? Play as many cards as you like.',
    needs: f => f.receipts && f.removed.chat,
    cards: [
      { id: 'receipts', title: 'Save the receipts', sub: 'Link, account name, date', tone: 'good', day: 'Day 1', flag: 'receipts', result: '**Proof saved.** Every report from here is stronger.' },
      { id: 'platform', title: 'Report it on both apps', sub: 'In-app report button', tone: 'good', day: 'Day 1', removes: 'chat', result: 'The chat app **removed it within hours**. The forum says "report received"… and nothing else yet.' },
      { id: 'callout', title: 'Post a callout on IG', sub: '"Whoever did this…"', tone: 'bad', day: 'Day 1', views: 260, result: 'More people went looking for it. **Callouts can spread the very thing you want gone.**' },
      { id: 'dm', title: 'DM the poster to take it down', sub: 'Confront them', tone: 'bad', day: 'Day 1', views: 90, result: 'They screenshotted Ari\'s message and posted that too. **Don\'t engage. Report instead.**' },
    ] },
  { title: 'Day 4 · The forum hasn\'t acted', brief: 'The chat is clean, but the forum post is still up. What next?',
    needs: f => f.removed.forum,
    cards: [
      { id: 'osc', title: 'Online Safety Commission', sub: 'Report intimate image abuse', tone: 'good', day: 'Day 4', removes: 'forum', result: '**Intimate image abuse, including AI fakes, can be reported directly.** The OSC can direct the platform to remove it. The forum post comes down.' },
      { id: 'police', title: 'Report to the police', sub: 'Singapore Police Force', tone: 'good', day: 'Day 4', result: '**Making or sharing intimate images without consent can be an offence.** Police can investigate. It takes time, and the post is still up for now.' },
      { id: 'mass', title: 'Get friends to mass-report', sub: '20 reports at once', tone: 'meh', day: 'Day 4', result: 'Kind, but **one clear report with evidence** usually matters more than many copies. Still up.' },
      { id: 'quit', title: 'Give up, nothing works', sub: 'Let it be', tone: 'bad', day: 'Day 4', views: 140, result: 'It kept getting views. **A stalled platform report is step one, not the end.**' },
    ] },
  { title: 'Day 6 · Gone, but Ari isn\'t okay', brief: 'Both posts are down. Ari can\'t sleep and keeps checking. One more move.',
    needs: f => f.support,
    cards: [
      { id: 'shecares', title: 'Contact SHECARES@SCWO', sub: 'Free, confidential support', tone: 'good', day: 'Day 6', flag: 'support', result: '**Support for the feelings, and help if it ever comes back.** Reporting and support go together.' },
      { id: 'adult', title: 'Tell a trusted adult', sub: 'Parent, counsellor', tone: 'good', day: 'Day 6', flag: 'support', result: '**Ari doesn\'t have to carry this alone.** A trusted adult can help with next steps.' },
      { id: 'alone', title: 'Keep it to yourself', sub: 'It\'s over now, right?', tone: 'bad', day: 'Day 6', result: 'The post is gone, but **the stress isn\'t**. Talking to someone helps it pass.' },
    ] },
]
interface Flags { receipts: boolean; support: boolean; removed: Record<Place, boolean> }

export default function Takedown({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0)
  const [played, setPlayed] = useState<string[]>([])
  const [flags, setFlags] = useState<Flags>({ receipts: false, support: false, removed: { chat: false, forum: false } })
  const [views, setViews] = useState({ chat: 41, forum: 173 })
  const [log, setLog] = useState<Card[]>([])
  const [last, setLast] = useState<Card | null>(null)
  const done = phase >= PHASES.length
  const ph = PHASES[Math.min(phase, PHASES.length - 1)]
  // Shuffle the cards for each phase (and each replay), so the good moves aren't always in the same spots.
  const [run, setRun] = useState(0)
  const cards = useMemo(() => { const a = [...ph.cards]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }, [ph, run])
  const logEnd = useRef<HTMLDivElement>(null)

  // views tick up while a post is still live: the reason to act
  useEffect(() => {
    if (done) return
    const t = setInterval(() => setViews(v => ({ chat: flags.removed.chat ? v.chat : v.chat + 2, forum: flags.removed.forum ? v.forum : v.forum + 3 })), 1200)
    return () => clearInterval(t)
  }, [flags.removed.chat, flags.removed.forum, done])
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [log])

  const play = (c: Card) => {
    if (played.includes(c.id)) return
    const f: Flags = { ...flags, removed: { ...flags.removed } }
    if (c.flag === 'receipts') f.receipts = true
    if (c.flag === 'support') f.support = true
    if (c.removes) f.removed[c.removes] = true
    if (c.views) setViews(v => ({ chat: v.chat, forum: v.forum + (c.views ?? 0) }))
    setFlags(f); setPlayed(p => [...p, c.id]); setLog(l => [...l, c]); setLast(c)
  }
  const ready = !done && ph.needs(flags)
  const next = () => { setLast(null); setPhase(phase + 1) }
  const worked = log.filter(c => c.tone === 'good'), didnt = log.filter(c => c.tone !== 'good')

  const Tracker = ({ place, label }: { place: Place; label: string }) => { const off = flags.removed[place]
    return <div className={`flex-1 rounded-2xl border-2 p-3 transition ${off ? 'border-emerald-400/60 bg-emerald-500/10' : 'border-coral/50 bg-coral/10'}`}>
      <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">{label}</p>
      <p className={`mt-0.5 flex items-center gap-1.5 font-display text-lg font-bold ${off ? 'text-emerald-300' : 'text-coral'}`}>{off ? <><Check aria-hidden size={18} /> Removed</> : <><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-coral" /> Live</>}</p>
      <p className="flex items-center gap-1 text-xs text-slate-400"><Eye aria-hidden size={12} /> {views[place].toLocaleString()} views</p>
    </div> }

  return (
    <div>
      <div className="flex items-center gap-2"><FolderOpen aria-hidden className="text-coral" size={20} /><p className="eyebrow text-coral">Case file · Ari's fake image</p></div>
      <h3 className="h-display mt-1 text-2xl sm:text-3xl">Takedown</h3>
      <p className="mt-1 text-sm text-slate-300">You're helping Ari get it taken down. Watch the tracker as you play.</p>

      {/* live tracker */}
      <div className="mt-4 flex gap-2"><Tracker place="chat" label="Class group chat" /><Tracker place="forum" label="Anonymous forum" /></div>

      {!done ? <div key={phase} className="mt-5 animate-fadeUp">
        <p className="font-display text-lg font-bold">{ph.title}</p>
        <p className="text-sm text-slate-300">{ph.brief}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{cards.map(c => { const used = played.includes(c.id)
          return <button key={c.id} onClick={() => play(c)} disabled={used}
            className={`rounded-2xl border-2 p-3 text-left transition ${used ? (c.tone === 'good' ? 'border-emerald-400/60 bg-emerald-500/10' : c.tone === 'meh' ? 'border-amber-400/60 bg-amber-400/10' : 'border-coral/60 bg-coral/10') : 'border-white/10 bg-snow hover:-translate-y-1 hover:shadow-md'}`}>
            <span className="flex items-center justify-between gap-2"><span className="font-bold">{c.title}</span>{used && (c.tone === 'good' ? <Check aria-hidden size={18} className="text-emerald-300" /> : <X aria-hidden size={18} className={c.tone === 'meh' ? 'text-amber-300' : 'text-coral'} />)}</span>
            <span className="text-xs text-slate-400">{c.sub}</span></button> })}</div>
        {last && <div key={last.id} className={`mt-3 animate-pop rounded-2xl p-3 text-sm ${last.tone === 'good' ? 'bg-emerald-500/10' : last.tone === 'meh' ? 'bg-amber-400/10' : 'bg-coral/10'}`}><Rich text={last.result} /></div>}
        {ready
          ? <button className="btn-coral mt-4" onClick={next}>{phase + 1 < PHASES.length ? 'Skip ahead a few days' : 'Close the case'} <ArrowRight aria-hidden size={16} /></button>
          : <p className="mt-3 text-xs font-bold text-slate-400">{phase === 0 ? 'Tip: get proof first, and get it off the apps.' : phase === 1 ? 'Tip: when a platform stalls, there are other routes.' : 'Tip: reporting is one half. Support is the other.'}</p>}
      </div>
      : <div className="mt-5 animate-fadeUp">
        <p className="font-display text-2xl font-bold">Case closed. Both posts are down.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-500/10 p-3"><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">What worked</p><ul className="mt-1 space-y-1 text-sm">{worked.map(c => <li key={c.id}>✓ {c.title}</li>)}</ul></div>
          <div className="rounded-2xl bg-coral/10 p-3"><p className="text-xs font-extrabold uppercase tracking-widest text-coral">What didn't help</p><ul className="mt-1 space-y-1 text-sm">{didnt.length ? didnt.map(c => <li key={c.id}>✗ {c.title}</li>) : <li className="text-slate-400">Nothing. Clean run!</li>}</ul></div>
        </div>
        <p className="mt-4 rounded-2xl bg-white/5 p-3 text-sm"><b>The takeaway:</b> reporting works, but not always on the first try. If one route stalls, there's another, and support goes alongside it.</p>
        <button className="btn-coral mt-4" onClick={onDone}>Finish chapter 3 <ArrowRight aria-hidden size={16} /></button>
      </div>}

      {/* timeline */}
      {log.length > 0 && <div className="mt-5"><p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Case timeline</p>
        <ol className="mt-2 max-h-40 space-y-1.5 overflow-y-auto border-l-2 border-white/10 pl-3 text-xs">{log.map(c => <li key={c.id} className="relative"><span className={`absolute -left-[17px] top-1 h-2.5 w-2.5 rounded-full ${c.tone === 'good' ? 'bg-emerald-400' : c.tone === 'meh' ? 'bg-amber-400' : 'bg-coral'}`} /><b>{c.day}:</b> {c.title}</li>)}<div ref={logEnd} /></ol></div>}
      <p className="mt-4 text-[11px] text-slate-400">Fictional and simplified. Real timelines and outcomes vary. This prototype does not submit reports. <button className="inline-flex items-center gap-1 underline" onClick={() => { setRun(n => n + 1); setPhase(0); setPlayed([]); setLog([]); setLast(null); setFlags({ receipts: false, support: false, removed: { chat: false, forum: false } }); setViews({ chat: 41, forum: 173 }) }}><RotateCcw aria-hidden size={11} /> Replay the case</button></p>
    </div>
  )
}
