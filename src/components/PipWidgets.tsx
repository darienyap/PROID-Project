import { Link } from 'react-router-dom'
import { Check, Crown, RotateCcw } from 'lucide-react'
import { ACTIONS } from '../data/actions'
import { todaysDaily, type Verdict } from '../data/daily'
import { PIP_GEAR, today } from '../data/pip'
import { useState } from 'react'
import { useProgress } from '../hooks/useProgress'
import Mascot from './Mascot'
import Rich from './Rich'

/** Pip's journey: the four games as stops on one path, with Pip standing at the next one. */
export function PipJourney() {
  const { p, allDone } = useProgress()
  const at = allDone ? 4 : ACTIONS.findIndex(a => !p.done[a.id])
  const stops = [...ACTIONS.map(a => ({ key: a.id, to: a.route, label: a.feature, hex: a.hex, done: p.done[a.id], gear: PIP_GEAR[a.id] })),
    { key: 'champion', to: allDone ? '/journey-complete' : '/dashboard', label: 'Champion', hex: '#FFC94D', done: allDone, gear: PIP_GEAR.champion }]
  return (
    <div className="glass p-5">
      <p className="eyebrow text-pink">Pip's journey</p>
      <div className="relative mt-2 grid grid-cols-5 pt-16">
        <div aria-hidden className="absolute left-[10%] right-[10%] top-[calc(4rem+20px)] h-1.5 rounded-full bg-white/10" />
        <div aria-hidden className="absolute left-[10%] top-[calc(4rem+20px)] h-1.5 rounded-full bg-gradient-to-r from-teal via-violet to-pink transition-all duration-700" style={{ width: `${at * 20}%` }} />
        {stops.map((s, i) => (
          <Link key={s.key} to={s.to} className="group relative flex flex-col items-center text-center" aria-label={`${s.label}${s.done ? ', completed' : i === at ? ', you are here' : ''}`}>
            {i === at && <Mascot mood={allDone ? 'cheer' : 'wave'} size={56} className="absolute -top-16" />}
            <span className={`relative z-10 grid h-11 w-11 place-items-center rounded-full border-4 border-snow text-sm font-extrabold shadow-md transition group-hover:scale-110 ${s.done ? 'text-snow' : 'text-white/60'}`}
              style={{ background: s.done ? s.hex : i === at ? s.hex + '40' : '#EEE8F8' }}>
              {s.done ? <Check aria-hidden size={18} /> : i === 4 ? <Crown aria-hidden size={16} /> : i + 1}</span>
            <span className="mt-1.5 text-[11px] font-bold leading-tight sm:text-xs">{s.label}</span>
            <span className="hidden text-[10px] text-slate-400 sm:block">{s.done ? `Pip got ${s.gear}` : `Unlocks ${s.gear}`}</span>
          </Link>))}
      </div>
    </div>
  )
}

const VERDICT: Record<Verdict, { label: string; cls: string; mood: 'cheer' | 'think' | 'oops' }> = {
  good: { label: 'Strong move', cls: 'border-emerald-400 bg-emerald-500/10', mood: 'cheer' },
  okay: { label: "Okay, but there's a better move", cls: 'border-amber-400 bg-amber-400/10', mood: 'think' },
  risky: { label: 'Risky', cls: 'border-coral bg-coral/10', mood: 'oops' },
}

/** Daily "What would you do?": one new scenario a day, with consequences for each choice. You can try every option. No streaks, no penalty. */
export function DailyPip() {
  const { p, patch } = useProgress()
  const t = today(), d = todaysDaily()
  const first = p.daily.last === t && typeof p.daily.pick === 'number' ? p.daily.pick : null
  const [seen, setSeen] = useState<number | null>(first)
  const choose = (i: number) => {
    setSeen(i)
    if (first === null) patch(s => ({ ...s, daily: { last: t, pick: i, days: s.daily.days + 1, good: s.daily.good + (d.opts[i].v === 'good' ? 1 : 0) } }))
  }
  const o = seen === null ? null : d.opts[seen]
  return (
    <div className="glass relative overflow-hidden p-5">
      <div aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sun/30 blur-2xl" />
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow text-coral">Today: What would you do?</p>
        <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-400">#{d.theme}</span>
      </div>
      <div className="relative mt-3 flex items-start gap-3">
        <Mascot key={String(seen)} mood={o ? VERDICT[o.v].mood : 'think'} size={52} className="shrink-0 animate-pop" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-slate-400">{d.context}</p>
          <p className="mt-1 text-xs font-bold">{d.from}</p>
          <p className="mt-0.5 w-fit rounded-2xl rounded-tl-sm bg-white/5 px-3 py-2 text-sm">{d.msg}</p>
        </div>
      </div>
      <ul className="relative mt-3 space-y-2">{d.opts.map((x, i) => { const on = seen === i
        return <li key={i}><button onClick={() => choose(i)} aria-pressed={on} className={`w-full rounded-2xl border-2 p-3 text-left text-sm font-semibold transition ${on ? VERDICT[x.v].cls : 'border-white/10 bg-snow hover:-translate-y-0.5'}`}>{x.t}</button>
          {on && <p className="mt-1.5 animate-fadeUp px-1 text-sm text-slate-300" aria-live="polite"><b>{VERDICT[x.v].label}: </b><Rich text={x.then} /></p>}</li> })}</ul>
      {o && <p className="relative mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-400"><RotateCcw aria-hidden size={12} /> Curious? Tap the other options to see what happens. New scenario tomorrow 💌</p>}
      {p.daily.days > 0 && <p className="relative mt-1 text-[11px] text-slate-400">You've practised on {p.daily.days} day{p.daily.days === 1 ? '' : 's'}. Come back whenever. There's no streak to lose.</p>}
    </div>
  )
}
