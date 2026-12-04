import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Flag, ThumbsUp, ArrowRight, RotateCcw, Check, X, Zap, Lightbulb } from 'lucide-react'
import Rich from './Rich'
import Mascot from './Mascot'
import { useProgress } from '../hooks/useProgress'

import { ROUNDS, type Round } from '../data/spotIt'
const PER_GAME = 4
/** Shown while a message is waiting for an answer, so the space teaches something. */
const LOOK_FOR = ['🤫 Keep it secret', '📸 Asks for pics', '📲 Move to another app', '😤 Guilt or pressure', '🎁 Too-good offers', '⚠️ Threats']

/** Each sender gets a steady colour picked from their name, so no colour needs to be set by hand. */
const COLOURS = ['#F06BB0', '#12B3A4', '#8B5CF6', '#FF6B7A', '#5B9BF0', '#F2B84B', '#7BC96F', '#64748b']
const colourFor = (name: string) => COLOURS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLOURS.length]

/** Pick `n` random rounds, always with at least one red flag and one okay message. */
function draw(n = PER_GAME) {
  for (;;) {
    const a = [...ROUNDS]
    for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]] }
    const pick = a.slice(0, n)
    if (pick.some(r => r.flag) && pick.some(r => !r.flag)) return pick
  }
}

export default function SpotItQuiz() {
  const [rounds, setRounds] = useState(() => draw())
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const { patch } = useProgress()
  const done = i >= rounds.length
  const r = rounds[i]
  const answer = (flag: boolean) => { if (pick !== null) return; setPick(flag); if (flag === r.flag) setScore(s => s + 1) }
  const next = () => {
    setPick(null); setI(n => n + 1)
    // Keep the best score for the "4/4" side quest.
    if (i + 1 === rounds.length) patch(s => ({ ...s, spotit: { best: Math.max(s.spotit.best, score), plays: s.spotit.plays + 1 } }))
  }
  const restart = () => { setRounds(draw()); setI(0); setPick(null); setScore(0) }

  /** One message round. `ghost` renders a non-interactive copy ('open' = before answering, 'answered' = answer box showing), used only for sizing. */
  const roundView = (q: Round, n: number, correct: boolean, ghost: false | 'open' | 'answered') => {
    const answered = ghost ? ghost === 'answered' : pick !== null
    return <>
      <p className="text-sm text-slate-300">Message {n + 1} of {rounds.length}. Red flag, or seems okay?</p>
      <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-3">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: colourFor(q.from) }}>{q.from[0].toUpperCase()}</span><p className="text-xs font-bold text-slate-300">{q.from}</p></div>
        <p className={`mt-2 w-fit max-w-[90%] rounded-2xl rounded-tl-sm bg-white/10 px-3 py-2 text-[15px] ${ghost ? '' : 'origin-bottom-left animate-pop'}`}>{q.text}</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {([[true, 'Red flag', Flag, 'border-coral bg-coral/15 text-coral'], [false, 'Seems okay', ThumbsUp, 'border-teal bg-teal/15 text-teal']] as const).map(([val, label, Icon, on]) =>
          <button key={label} onClick={() => answer(val)} disabled={answered} tabIndex={ghost ? -1 : undefined}
            className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border text-sm font-extrabold transition-colors ${!ghost && pick === val ? on : answered ? 'border-white/10 opacity-40' : 'border-white/20 bg-white/5 hover:bg-white/10'}`}>
            <Icon aria-hidden size={18} /> {label}</button>)}
      </div>
      {!answered && <div className="mt-3 flex flex-1 flex-col justify-center rounded-xl border border-dashed border-white/15 bg-white/[.02] p-3">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400"><Lightbulb aria-hidden size={14} className={`text-teal ${ghost ? '' : 'animate-glow'}`} /> Common red flags</p>
        <div className="mt-2 flex flex-wrap gap-1.5">{LOOK_FOR.map(x => <span key={x} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200">{x}</span>)}</div>
        <p className="mt-2 text-xs text-slate-400">Red flag or all good? Tap one above 👆</p>
      </div>}
      {answered && <div className={`mt-3 flex flex-1 flex-col items-start justify-between gap-3 rounded-xl border p-3 text-sm ${ghost ? '' : 'animate-fadeUp'} ${correct ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100' : 'border-amber-400/40 bg-amber-400/10 text-amber-100'}`} aria-live={ghost ? undefined : 'polite'}>
        <p className="flex items-start gap-2">{correct ? <Check aria-hidden size={18} className="mt-0.5 shrink-0 text-emerald-300" /> : <X aria-hidden size={18} className="mt-0.5 shrink-0 text-amber-300" />}
          <span><b className={correct ? 'text-emerald-300' : 'text-amber-300'}>{correct ? 'Nice catch. ' : 'Not quite. '}</b><Rich text={q.why} /></span></p>
        <button className="btn-primary !min-h-[40px] !py-2" onClick={next} tabIndex={ghost ? -1 : undefined}>{n + 1 < rounds.length ? 'Next message' : 'See my score'} <ArrowRight aria-hidden size={15} /></button>
      </div>}
    </>
  }
  const scoreView = (ghost: boolean) => <div className={`flex h-full flex-col items-center justify-center text-center ${ghost ? '' : 'animate-fadeUp'}`}>
    <p className="h-display text-5xl text-teal">{score}/{rounds.length}</p>
    <p className="mt-2 text-slate-200">{score === rounds.length ? 'Sharp instincts! Now learn what to do when you spot one.' : 'Spotting it is a skill, and everyone can build it. The four experiences show you how.'}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      <Link to="/actions" className="btn-primary" tabIndex={ghost ? -1 : undefined}>BUILD MY DIGITAL SHIELD <ArrowRight aria-hidden size={16} /></Link>
      <button className="btn-ghost" onClick={restart} tabIndex={ghost ? -1 : undefined}><RotateCcw aria-hidden size={14} /> Try again</button>
    </div>
  </div>

  return (
    <section aria-labelledby="spotit-title" className="mx-auto max-w-3xl px-4 pb-6">
      <div className="glass relative overflow-hidden p-5 sm:p-7">
        <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-teal/20 blur-3xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow inline-flex items-center gap-1.5 text-teal"><Zap aria-hidden size={14} /> 30-second challenge</p>
            <h2 id="spotit-title" className="h-display mt-1 text-2xl sm:text-3xl">Would you spot it?</h2>
            {<div className={`mt-2 flex gap-1.5 ${done ? 'invisible' : ''}`} aria-hidden={done} aria-label={`Message ${i + 1} of ${rounds.length}`}>{rounds.map((_, k) => <span key={k} className={`h-1.5 w-6 rounded-full ${k < i ? 'bg-teal' : k === i ? 'bg-white/60' : 'bg-white/15'}`} />)}</div>}
          </div>
          <Mascot key={done ? 'd' : pick === null ? 't' + i : 'a' + i} size={56} className="mr-2 mt-3 shrink-0 animate-pop" mood={done ? (score >= rounds.length / 2 ? 'cheer' : 'happy') : pick === null ? 'think' : pick === r.flag ? 'cheer' : 'oops'} />
        </div>

        {/* Fixed height: invisible copies of every message (answer showing) and the score screen share one grid cell,
            so the box is always as tall as its tallest state and the page below never jumps. */}
        <div className="relative mt-4 grid">
          {ROUNDS.flatMap(g => (['open', 'answered'] as const).map(st => <div key={g.from + g.text + st} aria-hidden className="invisible [grid-area:1/1]">{roundView(g, 0, true, st)}</div>))}
          <div aria-hidden className="invisible [grid-area:1/1]">{scoreView(true)}</div>
          <div className="flex flex-col [grid-area:1/1]">{done ? scoreView(false) : <div key={i} className="flex flex-1 animate-fadeUp flex-col">{roundView(r, i, pick === r.flag, false)}</div>}</div>
        </div>
        <p className="relative mt-4 text-[11px] text-slate-400">All messages are fictional and non-explicit.</p>
      </div>
    </section>
  )
}
