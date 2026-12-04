import { Link } from 'react-router-dom'
import { Check, Crown, Flame, Flag, ThumbsUp, Lock } from 'lucide-react'
import { ACTIONS } from '../data/actions'
import { ROUNDS } from '../data/spotIt'
import { QUESTS, PIP_GEAR, today, yesterday } from '../data/pip'
import { useProgress, CHAMPION } from '../hooks/useProgress'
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

/** One message a day from Pip. Gentle streak: missing a day just starts a new one, no penalty. */
export function DailyPip() {
  const { p, patch } = useProgress()
  const t = today()
  const day = Math.floor(Date.parse(t) / 864e5)
  const q = ROUNDS[((day % ROUNDS.length) + ROUNDS.length) % ROUNDS.length]
  const pick = p.daily.last === t ? p.daily.pick : null
  const streak = p.daily.last === t || p.daily.last === yesterday() ? p.daily.streak : 0
  const answer = (flag: boolean) => patch(s => {
    if (s.daily.last === t) return s
    const n = s.daily.last === yesterday() ? s.daily.streak + 1 : 1
    return { ...s, daily: { last: t, streak: n, best: Math.max(s.daily.best, n), total: s.daily.total + 1, pick: flag } }
  })
  const right = pick === q.flag
  return (
    <div className="glass relative overflow-hidden p-5">
      <div aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sun/30 blur-2xl" />
      <div className="relative flex items-center justify-between gap-2">
        <p className="eyebrow text-coral">Pip's daily check-in</p>
        <span className="inline-flex items-center gap-1 rounded-full bg-sun/25 px-2.5 py-1 text-xs font-extrabold text-amber-200"><Flame aria-hidden size={13} /> {streak} day{streak === 1 ? '' : 's'}</span>
      </div>
      <div className="relative mt-3 flex items-start gap-3">
        <Mascot key={String(pick)} mood={pick === null ? 'think' : right ? 'cheer' : 'oops'} size={52} className="shrink-0 animate-pop" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-400">{q.from} sent:</p>
          <p className="mt-1 w-fit rounded-2xl rounded-tl-sm bg-white/5 px-3 py-2 text-sm">{q.text}</p>
        </div>
      </div>
      {pick === null ? <div className="relative mt-3 grid grid-cols-2 gap-2">
        <button className="btn !min-h-[44px] border-2 border-coral/50 bg-coral/10 text-coral hover:bg-coral/20" onClick={() => answer(true)}><Flag aria-hidden size={16} /> Red flag</button>
        <button className="btn !min-h-[44px] border-2 border-teal/50 bg-teal/10 text-teal hover:bg-teal/20" onClick={() => answer(false)}><ThumbsUp aria-hidden size={16} /> Seems okay</button>
      </div>
        : <div className="relative mt-3 animate-fadeUp rounded-2xl bg-white/5 p-3 text-sm" aria-live="polite">
          <b className={right ? 'text-emerald-300' : 'text-amber-300'}>{right ? 'You got it! ' : 'Not quite. '}</b><Rich text={q.why} />
          <p className="mt-2 text-xs font-bold text-slate-400">Come back tomorrow for a new one 💌</p></div>}
    </div>
  )
}

/** Side quests: replay challenges that unlock once a game is done. */
export function SideQuests() {
  const { p } = useProgress()
  const done = QUESTS.filter(q => q.have(p) >= q.goal).length
  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between"><p className="eyebrow text-teal">Pip's side quests</p><span className="text-xs font-bold text-slate-400">{done}/{QUESTS.length} done</span></div>
      <ul className="mt-3 space-y-2">
        {QUESTS.map(q => { const locked = q.need && !p.done[q.need], have = Math.min(q.have(p), q.goal), ok = have >= q.goal
          const need = q.need && ACTIONS.find(a => a.id === q.need)!
          return <li key={q.id}>
            <Link to={locked ? need!.route : q.to} className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition hover:-translate-y-0.5 ${ok ? 'border-emerald-400/40 bg-emerald-500/10' : 'border-white/10 bg-snow'} ${locked ? 'opacity-60' : ''}`}>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${ok ? 'bg-emerald-400 text-snow' : 'bg-white/5 text-slate-400'}`}>{ok ? <Check aria-hidden size={16} /> : locked ? <Lock aria-hidden size={14} /> : <span className="text-[11px] font-extrabold">{have}/{q.goal}</span>}</span>
              <span className="min-w-0 flex-1 text-sm font-semibold">{q.label}{locked && <span className="block text-xs font-normal text-slate-400">Finish {need!.feature} to unlock</span>}</span>
            </Link></li> })}
      </ul>
      {p.badges.includes(CHAMPION) && done === QUESTS.length && <p className="mt-3 text-center text-sm font-bold text-pink">Every side quest done. You're a legend! 🌟</p>}
    </div>
  )
}
