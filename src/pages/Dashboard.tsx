import { Link } from 'react-router-dom'
import { RotateCcw, ArrowRight, Trash2 } from 'lucide-react'
import { ACTIONS, STORY } from '../data/actions'
import { useProgress, CHAMPION } from '../hooks/useProgress'
import ShieldProgress from '../components/ShieldProgress'
import AchievementBadge from '../components/AchievementBadge'
import { useState } from 'react'

export default function Dashboard() {
  const { p, completed, allDone, reset } = useProgress()
  const [confirm, setConfirm] = useState(false)
  const next = ACTIONS.find(a => !p.done[a.id])
  const optional = p.optional.daily + p.optional.scanner + p.optional.redesign + p.optional.cases.length
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow text-teal">My Digital Shield</p>
      <h1 className="h-display mt-1 text-4xl sm:text-5xl">Your Game Profile</h1>
      <p className="mt-2 text-slate-300">Only non-sensitive progress is saved, in this browser only. No names, no messages, no incident details.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="glass flex flex-col items-center p-6">
          <ShieldProgress done={p.done} size={250} allActive={allDone} />
          <p className="mt-3 font-display text-xl font-bold">{completed} of 4 shield components</p>
          <p className="text-sm text-slate-400">{allDone ? 'Fully activated' : 'Complete an experience to activate a segment'}</p>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Activities done', `${completed}/4`], ['Total XP', p.xp], ['Achievements', `${p.badges.length}/5`], ['Optional challenges', optional]].map(([l, v]) =>
              <div key={l as string} className="glass p-4"><p className="h-display text-3xl">{v}</p><p className="text-xs text-slate-400">{l}</p></div>)}
          </div>
          <div className="glass p-5">
            <p className="eyebrow text-slate-400">Continue learning</p>
            {next ? <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><div><p className="font-display text-xl font-semibold" style={{ color: next.hex }}>{next.feature}</p><p className="text-sm text-slate-300">{STORY[next.id].title}: {next.objective}</p></div>
              <Link to={next.route} className="btn-primary">Start <ArrowRight aria-hidden size={16} /></Link></div>
              : <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><p className="font-semibold">All four experiences complete.</p><Link to="/journey-complete" className="btn-primary">See my journey summary</Link></div>}
          </div>
          <div className="glass p-5">
            <p className="eyebrow text-slate-400">Replay</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Link to="/shieldion" className="btn-ghost justify-start"><RotateCcw aria-hidden size={16} /> Replay SHIELDION{p.best.shieldion ? ` (best ${p.best.shieldion})` : ''}</Link>
              <Link to="/simulator" className="btn-ghost justify-start"><RotateCcw aria-hidden size={16} /> Explore other simulator interactions</Link>
              <Link to="/safety-guard" className="btn-ghost justify-start"><RotateCcw aria-hidden size={16} /> Try another Safety Guard case</Link>
              <Link to="/safety-room" className="btn-ghost justify-start"><RotateCcw aria-hidden size={16} /> Revisit escape-room puzzles</Link>
            </div>
          </div>
        </div>
      </div>
      <h2 className="h-display mt-10 text-2xl">Achievements</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACTIONS.map(a => <AchievementBadge key={a.id} name={a.badge} desc={a.badgeDesc} hex={a.hex} earned={p.badges.includes(a.badge)} />)}
        <AchievementBadge name={CHAMPION} desc="Complete all four experiences" hex="#F5C451" earned={p.badges.includes(CHAMPION)} />
      </div>
      <h2 className="h-display mt-10 text-2xl">Learning summary</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {ACTIONS.map(a => <div key={a.id} className="glass p-4" style={{ borderLeft: `4px solid ${a.hex}`, opacity: p.done[a.id] ? 1 : .55 }}>
          <p className="text-xs font-bold tracking-widest" style={{ color: a.hex }}>{a.name.toUpperCase()}</p>
          <p className="mt-1 text-sm text-slate-200">{p.done[a.id] ? a.takeaway : 'Complete this experience to unlock its key learning outcome.'}</p></div>)}
      </div>
      <div className="mt-10 border-t border-white/10 pt-6">
        {!confirm ? <button className="btn-ghost text-sm" onClick={() => setConfirm(true)}><Trash2 aria-hidden size={15} /> Reset all my progress</button>
          : <div className="flex flex-wrap items-center gap-3 text-sm"><span>Clear XP, badges and shield progress from this browser?</span>
            <button className="btn-coral" onClick={() => { reset(); setConfirm(false) }}>Yes, reset</button><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button></div>}
      </div>
    </div>
  )
}
