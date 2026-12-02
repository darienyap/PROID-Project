import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Flag, ThumbsUp, ArrowRight, RotateCcw, Check, X, Zap } from 'lucide-react'
import Rich from './Rich'

/** Fictional, non-explicit messages for a 30-second "would you spot it?" warm-up on the Home page. */
const ROUNDS = [
  { from: 'Jamie (classmate)', avatar: '#D677A8', text: 'eh u coming for study sesh later? i chope seat for u', flag: false,
    why: '**Totally normal.** No pressure, nothing private asked, and it is easy to say no.' },
  { from: 'user_88213', avatar: '#64748b', text: 'saw ur ig stories, ur so cute 😏 add me on tele. dont tell ur friends ok', flag: true,
    why: '**Secrecy and moving you to a private app** are classic warning signs, especially from a stranger.' },
  { from: 'Rina (groupmate)', avatar: '#20B8A5', text: 'can i post the group pic from yesterday? wanna check u ok with it first', flag: false,
    why: '**Asking before posting** is exactly what respect looks like online.' },
  { from: 'n1ght.v1b3s_7', avatar: '#7c3aed', text: 'just one more pic la. if not i share the one u sent before', flag: true,
    why: '**This is a threat**, a form of sextortion. It is never your fault, and you can get help.' },
]

export default function SpotItQuiz() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const done = i >= ROUNDS.length
  const r = ROUNDS[i]
  const answer = (flag: boolean) => { if (pick !== null) return; setPick(flag); if (flag === r.flag) setScore(s => s + 1) }
  const next = () => { setPick(null); setI(n => n + 1) }
  const restart = () => { setI(0); setPick(null); setScore(0) }
  const right = pick !== null && pick === r?.flag

  return (
    <section aria-labelledby="spotit-title" className="mx-auto max-w-3xl px-4 pb-6">
      <div className="glass relative overflow-hidden p-5 sm:p-7">
        <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow inline-flex items-center gap-1.5 text-teal"><Zap aria-hidden size={14} /> 30-second challenge</p>
          {!done && <div className="flex gap-1.5" aria-label={`Message ${i + 1} of ${ROUNDS.length}`}>{ROUNDS.map((_, k) => <span key={k} className={`h-1.5 w-6 rounded-full ${k < i ? 'bg-teal' : k === i ? 'bg-white/60' : 'bg-white/15'}`} />)}</div>}
        </div>
        <h2 id="spotit-title" className="h-display relative mt-1 text-2xl sm:text-3xl">Would you spot it?</h2>

        {!done ? <div key={i} className="relative mt-4 animate-fadeUp">
          <p className="text-sm text-slate-300">Message {i + 1} of {ROUNDS.length}. Red flag, or seems okay?</p>
          <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-3">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: r.avatar }}>{r.from[0].toUpperCase()}</span><p className="text-xs font-bold text-slate-300">{r.from}</p></div>
            <p className="mt-2 w-fit max-w-[90%] origin-bottom-left animate-pop rounded-2xl rounded-tl-sm bg-white/10 px-3 py-2 text-[15px]">{r.text}</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([[true, 'Red flag', Flag, 'border-coral bg-coral/15 text-coral'], [false, 'Seems okay', ThumbsUp, 'border-teal bg-teal/15 text-teal']] as const).map(([val, label, Icon, on]) =>
              <button key={label} onClick={() => answer(val)} disabled={pick !== null}
                className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border text-sm font-extrabold transition-colors ${pick === val ? on : pick !== null ? 'border-white/10 opacity-40' : 'border-white/20 bg-white/5 hover:bg-white/10'}`}>
                <Icon aria-hidden size={18} /> {label}</button>)}
          </div>
          {pick !== null && <div className={`mt-3 animate-fadeUp rounded-xl border p-3 text-sm ${right ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100' : 'border-amber-400/40 bg-amber-400/10 text-amber-100'}`} aria-live="polite">
            <p className="flex items-start gap-2">{right ? <Check aria-hidden size={18} className="mt-0.5 shrink-0 text-emerald-300" /> : <X aria-hidden size={18} className="mt-0.5 shrink-0 text-amber-300" />}
              <span><b className={right ? 'text-emerald-300' : 'text-amber-300'}>{right ? 'Nice catch. ' : 'Not quite. '}</b><Rich text={r.why} /></span></p>
            <button className="btn-primary mt-3 !min-h-[40px] !py-2" onClick={next}>{i + 1 < ROUNDS.length ? 'Next message' : 'See my score'} <ArrowRight aria-hidden size={15} /></button>
          </div>}
        </div>
          : <div className="relative mt-4 animate-fadeUp text-center">
            <p className="h-display text-5xl text-teal">{score}/{ROUNDS.length}</p>
            <p className="mt-2 text-slate-200">{score === ROUNDS.length ? 'Sharp instincts! Now learn what to do when you spot one.' : 'Spotting it is a skill, and everyone can build it. The four experiences show you how.'}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link to="/actions" className="btn-primary">BUILD MY DIGITAL SHIELD <ArrowRight aria-hidden size={16} /></Link>
              <button className="btn-ghost" onClick={restart}><RotateCcw aria-hidden size={14} /> Try again</button>
            </div>
          </div>}
        <p className="relative mt-4 text-[11px] text-slate-400">All messages are fictional and non-explicit.</p>
      </div>
    </section>
  )
}
