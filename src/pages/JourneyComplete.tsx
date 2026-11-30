import { Link, Navigate } from 'react-router-dom'
import { ACTIONS } from '../data/actions'
import { useProgress, CHAMPION } from '../hooks/useProgress'
import ShieldProgress from '../components/ShieldProgress'
const QS = [
  ['recog','Recognising online sexual harms'], ['report','Confidence in reporting'], ['bound','Understanding digital boundaries'], ['support','Confidence in supporting others'],
]
export default function JourneyComplete() {
  const { p, allDone, patch } = useProgress()
  if (!allDone) return <Navigate to="/dashboard" replace />
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 text-center">
      <div className="flex justify-center"><ShieldProgress done={p.done} allActive size={240} /></div>
      <p className="eyebrow mt-4 text-teal">{CHAMPION} unlocked · {p.xp} XP</p>
      <h1 className="h-display mt-2 text-4xl sm:text-5xl">YOUR DIGITAL SHIELD IS COMPLETE</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-300">You've explored four online safety actions to help recognise sexual-related online harms, navigate reporting and support others without judgement.</p>
      <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
        {ACTIONS.map((a, i) => <div key={a.id} className="glass animate-pop p-4" style={{ borderTop: `4px solid ${a.hex}`, animationDelay: `${i * 150}ms` }}>
          <p className="text-xs font-bold tracking-widest" style={{ color: a.hex }}>{a.name.toUpperCase()}</p><p className="mt-1 text-slate-100">"{a.summary}"</p></div>)}
      </div>
      <div className="glass mt-8 p-5 text-left">
        <h2 className="font-display text-xl font-bold">Optional reflection</h2>
        <p className="text-sm text-slate-400">1 = not at all confident, 5 = very confident. Saved only as numbers on this device. Skip any you like.</p>
        <div className="mt-4 space-y-4">
          {QS.map(([k, label]) => <div key={k}><p id={`q-${k}`} className="text-sm font-semibold">{label}</p>
            <div role="radiogroup" aria-labelledby={`q-${k}`} className="mt-1.5 flex gap-2">{[1,2,3,4,5].map(n =>
              <button key={n} role="radio" aria-checked={p.reflection[k] === n} onClick={() => patch(s => ({ ...s, reflection: { ...s.reflection, [k]: n } }))}
                className={`h-11 w-11 rounded-xl border text-sm font-bold transition ${p.reflection[k] === n ? 'border-teal bg-teal text-ink' : 'border-white/20 hover:bg-white/10'}`}>{n}</button>)}</div></div>)}
        </div>
        <p className="mt-4 text-xs text-slate-400">These activities build awareness and practice. They do not guarantee safety or replace professional support.</p>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/dashboard" className="btn-primary">Open My Digital Shield</Link><Link to="/support" className="btn-ghost">Get Support</Link><Link to="/shieldion" className="btn-ghost">Replay an experience</Link></div>
    </div>
  )
}
