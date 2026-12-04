import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ACTIONS, type ActionId } from '../data/actions'
import ShieldProgress from '../components/ShieldProgress'
import { useProgress } from '../hooks/useProgress'
import { PipSays } from '../components/Mascot'
import Rich from '../components/Rich'
import { PIP_ACTION } from '../data/pip'

const PREVIEW: Record<ActionId, string[]> = {
  boundaries: ['Feed · Messages · Requests', 'Profile inspector', 'Privacy lab with live effects', 'Redesign the platform: before / after'],
  think: ['5 rounds · curated answer bank', 'Rarity tiers: common to ultra rare', 'Why-it-matters reveals', 'Optional daily challenge'],
  report: ['Four fictional cases', 'Singapore reporting navigator', 'Five-stage reporting journey', 'Outcome explorer + message scanner'],
  support: ['Explorable room with 7 objects', '4 puzzles with branching dialogue', 'Open the door: final symbol', 'No timers, no penalties'],
}

export default function FourSafetyActions() {
  const [sel, setSel] = useState<ActionId>('boundaries')
  const { p } = useProgress()
  const nav = useNavigate()
  const a = ACTIONS.find(x => x.id === sel)!
  const first = ACTIONS.find(x => !p.done[x.id]) ?? ACTIONS[0]
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="eyebrow text-teal">IMDA's four online safety actions</p>
      <h1 className="h-display mt-2 text-4xl sm:text-5xl">YOUR DIGITAL SHIELD HAS FOUR LAYERS.</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-300">Online sexual safety is more than recognising inappropriate behaviour. It's knowing how to set boundaries, think critically, navigate reporting and support one another.</p>
      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="flex flex-col items-center"><ShieldProgress done={p.done} selected={sel} onSelect={setSel} size={300} />
          <p className="mt-2 text-xs text-slate-400">Tap a segment. Filled segments are completed experiences.</p></div>
        <div key={sel} className="glass animate-fadeUp p-6" style={{ borderColor: a.hex + 'aa', borderWidth: 2 }}>
          <p className="eyebrow" style={{ color: a.hex }}>Shield {a.n} · {a.name}</p>
          <h2 className="h-display mt-1 text-3xl">{a.feature}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="font-bold text-white">What the IMDA action means</dt><dd className="text-slate-300">{a.meaning}</dd></div>
            <div><dt className="font-bold text-white">Root cause being addressed</dt><dd className="text-slate-300">{a.rootCause}</dd></div>
            <div><dt className="font-bold text-white">Main objective</dt><dd className="text-slate-300">{a.objective}</dd></div>
          </dl>
          <PipSays mood="happy" size={48} className="mt-4"><Rich className="font-extrabold" text={PIP_ACTION[sel]} /></PipSays>
          <div className="mt-4 rounded-xl bg-black/30 p-3"><p className="eyebrow text-slate-400">Interface preview</p>
            <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">{PREVIEW[sel].map(t => <li key={t} className="rounded-lg bg-white/5 px-3 py-2" style={{ borderLeft: `3px solid ${a.hex}` }}>{t}</li>)}</ul></div>
          <button className={`mt-5 ${a.id === 'boundaries' ? 'btn-primary' : a.id === 'think' ? 'btn-violet' : a.id === 'report' ? 'btn-coral' : 'btn-pink'}`} onClick={() => nav(a.route)}>START {a.feature.toUpperCase()} <ArrowRight aria-hidden size={16} /></button>
        </div>
      </div>
      <div className="mt-10 flex justify-center">
        <button className="btn-primary" onClick={() => nav(first.route)}>START MY SAFETY JOURNEY</button>
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIONS.map(x => <Link key={x.id} to={x.route} className="glass p-4 transition hover:-translate-y-1" style={{ borderTop: `4px solid ${x.hex}` }}>
          <p className="text-xs font-bold tracking-widest" style={{ color: x.hex }}>{x.verb}{p.done[x.id] ? ' · COMPLETED' : ''}</p><p className="font-display text-lg font-semibold">{x.feature}</p></Link>)}
      </div>
      <p className="mt-4 text-center text-sm text-slate-400">Suggested order: 1 → 2 → 3 → 4. Every experience is open from the start, so you can play in any order.</p>
    </div>
  )
}
