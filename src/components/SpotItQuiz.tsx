import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Flag, ThumbsUp, ArrowRight, RotateCcw, Check, X, Zap, Lightbulb } from 'lucide-react'
import Rich from './Rich'

/**
 * Fictional, non-explicit messages for a 30-second "would you spot it?" warm-up on the Home page.
 * To add one: { from: 'who sent it', text: 'the message', flag: true (red flag) or false (okay), why: 'reason, **bold** the key idea' }
 */
interface Round { from: string; text: string; flag: boolean; why: string }
const ROUNDS: Round[] = [
  { from: 'Jamie (classmate)', text: 'eh u coming for study sesh later? i chope seat for u', flag: false,
    why: '**Totally normal.** No pressure, nothing private asked, and it is easy to say no.' },
  { from: 'user_88213', text: 'saw ur ig stories, ur so cute 😏 add me on tele. dont tell ur friends ok', flag: true,
    why: '**Secrecy and moving you to a private app** are classic warning signs, especially from a stranger.' },
  { from: 'Rina (groupmate)', text: 'can i post the group pic from yesterday? wanna check u ok with it first', flag: false,
    why: '**Asking before posting** is exactly what respect looks like online.' },
  { from: 'n1ght.v1b3s_7', text: 'just one more pic la. if not i share the one u sent before', flag: true,
    why: '**This is a threat**, a form of sextortion. It is never your fault, and you can get help.' },
  { from: 'Wei Jie (CCA friend)', text: 'hey u ok? u seemed quiet at training today. no need to explain if u dont want', flag: false,
    why: '**A no-pressure check-in.** It shows care and lets you decide how much to share.' },
  { from: 'talentscout.sg', text: 'ur look is perfect for our modelling gig 💸 just send a few private pics first, dont tell ur parents', flag: true,
    why: '**Too-good-to-be-true offers plus secrecy** are a common way to pressure people into sending images.' },
  { from: 'Mum', text: 'u reach home already? dinner at 7 ok', flag: false,
    why: '**Normal family check-in.** Nothing private asked and no pressure.' },
  { from: 'Jonathan (ex)', text: 'if u really loved me u would send ur location every hour', flag: true,
    why: '**Guilt and constant tracking** are a form of control, not love. Healthy relationships respect boundaries.' },
  { from: 'xx_v3n0m', text: 'ur 16 right? im 25 but age is just a number 😉 lets keep this between us', flag: true,
    why: '**An older stranger asking for secrecy** is a key grooming warning sign. Tell someone you trust.' },
  { from: 'Y2 project group', text: 'pls upload ur slides to the drive by fri ya, thanks all 🙏', flag: false,
    why: '**Ordinary group chat.** A clear, reasonable request with no pressure.' },
  { from: 'kai_lim', text: 'lol someone sent rina\'s private pic in the class chat 😂 should i fwd to the other group?', flag: true,
    why: '**Sharing someone\'s private image without consent** causes real harm. Don\'t forward it. Report it instead.' },
  { from: 'Aisha (friend)', text: 'i took a funny vid of u at the party, ok if i post it? can delete if u dont like', flag: false,
    why: '**Asking first and offering to delete** respects your say over your own image.' },
]
const PER_GAME = 4
/** Shown while a message is waiting for an answer, so the space teaches something. */
const LOOK_FOR = ['🤫 Keep it secret', '📸 Asks for pics', '📲 Move to another app', '😤 Guilt or pressure', '🎁 Too-good offers', '⚠️ Threats']

/** Each sender gets a steady colour picked from their name, so no colour needs to be set by hand. */
const COLOURS = ['#D677A8', '#20B8A5', '#8B72D9', '#FF8066', '#5B9BF0', '#F2B84B', '#7BC96F', '#64748b']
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
  const done = i >= rounds.length
  const r = rounds[i]
  const answer = (flag: boolean) => { if (pick !== null) return; setPick(flag); if (flag === r.flag) setScore(s => s + 1) }
  const next = () => { setPick(null); setI(n => n + 1) }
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
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow inline-flex items-center gap-1.5 text-teal"><Zap aria-hidden size={14} /> 30-second challenge</p>
          {<div className={`flex gap-1.5 ${done ? 'invisible' : ''}`} aria-hidden={done} aria-label={`Message ${i + 1} of ${rounds.length}`}>{rounds.map((_, k) => <span key={k} className={`h-1.5 w-6 rounded-full ${k < i ? 'bg-teal' : k === i ? 'bg-white/60' : 'bg-white/15'}`} />)}</div>}
        </div>
        <h2 id="spotit-title" className="h-display relative mt-1 text-2xl sm:text-3xl">Would you spot it?</h2>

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
