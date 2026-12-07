import { Link, Navigate } from 'react-router-dom'
import { ACTIONS } from '../data/actions'
import { useProgress, CHAMPION } from '../hooks/useProgress'
import ShieldProgress from '../components/ShieldProgress'
import Mascot from '../components/Mascot'
export default function JourneyComplete() {
  const { p, allDone } = useProgress()
  if (!allDone) return <Navigate to="/dashboard" replace />
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 text-center">
      <div className="flex items-end justify-center"><ShieldProgress done={p.done} allActive size={240} /><Mascot mood="cheer" size={110} className="-ml-6" /></div>
      <p className="eyebrow mt-4 text-teal">{CHAMPION} unlocked · {p.xp} XP</p>
      <h1 className="h-display mt-2 text-4xl sm:text-5xl">YOUR DIGITAL SHIELD IS COMPLETE</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-300">You've explored four online safety actions to help recognise sexual-related online harms, navigate reporting and support others without judgement.</p>
      <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
        {ACTIONS.map((a, i) => <div key={a.id} className="glass animate-pop p-4" style={{ borderTop: `4px solid ${a.hex}`, animationDelay: `${i * 150}ms` }}>
          <p className="text-xs font-bold tracking-widest" style={{ color: a.hex }}>{a.name.toUpperCase()}</p><p className="mt-1 text-slate-100">"{a.summary}"</p></div>)}
      </div>
      <p className="mt-4 text-xs text-slate-400">These activities build awareness and practice. They do not guarantee safety or replace professional support.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/wrapped" className="btn-pink">✨ SEE MY DIGITAL SURVIVAL WRAPPED</Link><Link to="/dashboard" className="btn-ghost">Open My Digital Shield</Link><Link to="/support" className="btn-ghost">Get Support</Link><Link to="/shieldion" className="btn-ghost">Replay an experience</Link></div>
    </div>
  )
}
