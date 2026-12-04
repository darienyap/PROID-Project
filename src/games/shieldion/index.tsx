import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, Lightbulb, SkipForward, Zap, CalendarDays, RotateCcw, ArrowRight, CheckCircle2, ShieldAlert, Timer, TimerOff } from 'lucide-react'
import GameHeader from '../../components/GameHeader'
import Mascot from '../../components/Mascot'
import CompletionScreen from '../../components/CompletionScreen'
import { QUESTIONS, DAILY_POOL, TIERS, ROUNDS, type Concept, type Question } from '../../data/shieldionAnswerBank'
import { validate } from '../../utils/answerValidation'
import { dailyIndexes } from '../../utils/scoring'
import { useProgress } from '../../hooks/useProgress'
import RarityReveal from './RarityReveal'
import { usePersistedState } from '../../hooks/usePersistedState'
import Rich, { SAFETY_KEYS } from '../../components/Rich'

type Mode = 'menu' | 'main' | 'daily'
interface RoundResult { q: Question; concept: Concept | null; points: number; answer: string; timedOut?: boolean }
const ROUND_SECONDS = 20
const ALL_Q = [...QUESTIONS, ...DAILY_POOL]
/** A run in progress, saved as ids because questions hold regexes that can't be stored. */
interface SavedRun { mode: 'main' | 'daily'; qIds: string[]; idx: number; results: { qId: string; cId: string | null; points: number; answer: string; timedOut?: boolean }[] }
type Feedback = { kind: 'unknown' | 'unsafe' | 'empty'; text: string } | null

/** Random sample of `n` questions, preferring ones not played last time. */
function pickQuestions(pool: Question[], n: number, avoid: Set<string>): Question[] {
  const shuffle = (a: Question[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
  const fresh = pool.filter(q => !avoid.has(q.id))
  const base = fresh.length >= n ? fresh : pool
  return shuffle(base).slice(0, n)
}

export default function Shieldion() {
  const { p, patch, complete } = useProgress()
  const [mode, setMode] = useState<Mode>('menu')
  const [idx, setIdx] = useState(0)
  const [results, setResults] = useState<RoundResult[]>([])
  const [current, setCurrent] = useState<RoundResult | null>(null)
  const [fb, setFb] = useState<Feedback>(null)
  const [text, setText] = useState('')
  const [showEx, setShowEx] = useState(false)
  const [tries, setTries] = useState(0)
  const [finished, setFinished] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const lastMain = useRef<Set<string>>(new Set())
  const [questions, setQuestions] = useState<Question[]>([])
  const q = questions[idx]
  const score = results.reduce((s, r) => s + r.points, 0)

  // Per-round countdown. `round` bumps on every new round (incl. restarts) so the clock always resets.
  // Wrong/unknown answers don't stop it; a valid answer or skip does. Players can switch it off on the menu.
  const [timed, setTimed] = usePersistedState('shieldion.timed', true)
  const [round, setRound] = useState(0)
  const [left, setLeft] = useState(ROUND_SECONDS)
  const playing = mode !== 'menu' && !finished && !current && !!q
  useEffect(() => {
    if (!playing || !timed) return
    const end = Date.now() + ROUND_SECONDS * 1000
    setLeft(ROUND_SECONDS)
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) { clearInterval(t); setFb(null); setCurrent(c => c ?? { q, concept: null, points: 0, answer: '', timedOut: true }) }
    }, 200)
    return () => clearInterval(t)
  }, [playing, timed, round, q])

  // Remember the run as it goes, so leaving the page (or "Exit to menu") can be continued later.
  const [saved, setSaved] = usePersistedState<SavedRun | null>('shieldion.run', null)
  useEffect(() => {
    if (mode === 'menu') return
    if (finished) { setSaved(null); return }
    setSaved({ mode, qIds: questions.map(x => x.id), idx, results: results.map(r => ({ qId: r.q.id, cId: r.concept?.id ?? null, points: r.points, answer: r.answer, timedOut: r.timedOut })) })
  }, [mode, finished, questions, idx, results, setSaved])
  const resume = () => {
    if (!saved) return
    const qs = saved.qIds.map(id => ALL_Q.find(x => x.id === id))
    if (qs.some(x => !x)) { setSaved(null); return }
    const rs: RoundResult[] = saved.results.map(r => { const qq = ALL_Q.find(x => x.id === r.qId)!; return { q: qq, concept: qq.concepts.find(c => c.id === r.cId) ?? null, points: r.points, answer: r.answer, timedOut: r.timedOut } })
    setQuestions(qs as Question[]); setMode(saved.mode); setIdx(saved.idx); setResults(rs); setCurrent(null); setFb(null); setText(''); setShowEx(false); setTries(0); setFinished(false); setRound(r => r + 1); setLeft(ROUND_SECONDS)
  }
  const canResume = !!saved && saved.idx < saved.qIds.length

  const start = (m: Mode) => {
    if (m === 'daily') setQuestions(dailyIndexes(DAILY_POOL.length).map(i => DAILY_POOL[i]))
    else if (m === 'main') { const picked = pickQuestions(QUESTIONS, ROUNDS, lastMain.current); lastMain.current = new Set(picked.map(x => x.id)); setQuestions(picked) }
    setMode(m); setIdx(0); setResults([]); setCurrent(null); setFb(null); setText(''); setShowEx(false); setTries(0); setFinished(false); setRound(r => r + 1); setLeft(ROUND_SECONDS) }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (current) return
    const v = validate(q, text)
    setTries(t => t + 1)
    if (v.kind === 'ok') { setFb(null); setCurrent({ q, concept: v.concept, points: TIERS[v.concept.tier].pts, answer: text.trim() }) }
    else if (v.kind === 'unsafe') setFb({ kind: 'unsafe', text: v.why })
    else if (v.kind === 'empty') setFb({ kind: 'empty', text: 'Type a short answer first, a few words is enough.' })
    else setFb({ kind: 'unknown', text: 'We don\'t have that one in our demo answer bank yet. That doesn\'t mean it\'s wrong. Try another answer, or view examples.' })
  }
  const skip = () => { setCurrent({ q, concept: null, points: 0, answer: '' }); setFb(null) }
  const next = () => {
    if (!current) return
    const all = [...results, current]
    setResults(all); setCurrent(null); setFb(null); setText(''); setShowEx(false); setTries(0)
    if (idx + 1 >= questions.length) {
      setFinished(true)
      const total = all.reduce((s, r) => s + r.points, 0)
      if (mode === 'main') { patch(s => ({ ...s, best: { shieldion: Math.max(s.best.shieldion, total) } })); complete('think') }
      else patch(s => ({ ...s, optional: { ...s.optional, daily: s.optional.daily + 1 } }))
    } else { setIdx(idx + 1); setRound(r => r + 1); setLeft(ROUND_SECONDS); setTimeout(() => input.current?.focus(), 50) }
  }

  if (mode === 'menu') return (
    <div>
      <GameHeader id="think" title="SHIELDION" tagline="THINK BEYOND THE OBVIOUS." />
      <div className="mx-auto mt-6 max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-3xl border border-violet/40 bg-gradient-to-br from-violet/20 via-snow to-pink/10 p-6 sm:p-10">
          <div aria-hidden className="absolute -right-10 -top-10 h-56 w-56 animate-drift rounded-full bg-violet/30 blur-3xl" />
          <div className="relative grid gap-8 md:grid-cols-[1.2fr_.8fr]">
            <div>
              <p className="eyebrow text-violet">A rare-answer word game</p>
              <h2 className="h-display mt-2 text-3xl sm:text-4xl">Name it. Make it count.</h2>
              <p className="mt-3 text-slate-200">Five rounds, drawn at random from a bank of {QUESTIONS.length} questions, so every game is different. You get {ROUND_SECONDS} seconds per round. Each one asks you to name something about online sexual harm, digital consent or how to respond. Your answer must be <b>correct, relevant and safe</b> first. Only then does rarity score it: less common valid answers earn more.</p>
              <div className="mt-5 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                {Object.values(TIERS).map(t => <div key={t.label} className="rounded-xl border p-3 text-center" style={{ borderColor: t.color + '88' }}><p className="text-[11px] font-extrabold tracking-widest" style={{ color: t.color }}>{t.label}</p><p className="h-display text-2xl">{t.pts}</p></div>)}
              </div>
              <p className="mt-3 text-xs text-slate-400">Rarity tiers are a demo, based on a predefined answer bank. They do not reflect real community response frequencies.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {canResume && saved && <button className="btn-violet" onClick={resume}><RotateCcw aria-hidden size={16} /> CONTINUE {saved.mode === 'daily' ? 'DAILY CHALLENGE' : 'GAME'} · ROUND {saved.idx + 1} OF {saved.qIds.length}</button>}
                <button className={canResume ? 'btn-ghost' : 'btn-violet'} onClick={() => start('main')}><Zap aria-hidden size={16} /> {canResume ? 'START A NEW GAME' : p.done.think ? 'REPLAY SHIELDION' : 'START SHIELDION'}</button>
                <button className="btn-ghost" onClick={() => start('daily')}><CalendarDays aria-hidden size={16} /> Daily challenge (3 questions)</button>
              </div>
              <button role="switch" aria-checked={timed} onClick={() => setTimed(t => !t)} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10">
                {timed ? <Timer aria-hidden size={14} className="text-violet" /> : <TimerOff aria-hidden size={14} />} {ROUND_SECONDS}-second timer: {timed ? 'On' : 'Off'}
                <span className={`relative h-4 w-7 rounded-full transition ${timed ? 'bg-violet' : 'bg-slate-600'}`}><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-snow transition-all ${timed ? 'left-[14px]' : 'left-0.5'}`} /></span></button>
              <p className="mt-1 text-xs text-slate-400">Need more time to read or type? Turn the timer off. Scoring stays the same.</p>
              {p.best.shieldion > 0 && <p className="mt-3 text-sm text-slate-300">Your best score: <b className="text-white">{p.best.shieldion}</b> / 500</p>}
            </div>
            <div className="hidden items-center md:flex"><div className="w-full space-y-3" aria-hidden>
              {(['ultra','rare','less','common'] as const).map((t, i) => <div key={t} className="animate-fadeUp rounded-2xl border bg-black/30 p-3" style={{ borderColor: TIERS[t].color + '88', animationDelay: `${i * 120}ms`, marginLeft: i * 14 }}>
                <p className="text-[10px] font-extrabold tracking-widest" style={{ color: TIERS[t].color }}>{TIERS[t].label} · +{TIERS[t].pts}</p><p className="text-sm text-slate-300">{['Challenge a norm among friends','Spot how feeds reward it','Name a consent violation','"It\'s just a joke."'][i]}</p></div>)}
            </div></div>
          </div>
        </div>
      </div>
    </div>
  )

  if (finished) {
    const found = results.filter(r => r.concept)
    const byTier = (t: string) => found.filter(r => r.concept!.tier === t).length
    const missed = results.flatMap(r => r.q.concepts.filter(c => c.id !== r.concept?.id).slice(0, 2).map(c => ({ q: r.q, c })))
    const body = (
      <div className="space-y-4 text-left">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat l="Total score" v={score} /><Stat l="Answers submitted" v={found.length} />
          <Stat l="Rare + ultra rare" v={byTier('rare') + byTier('ultra')} /><Stat l="New concepts discovered" v={found.length} />
        </div>
        <div><p className="eyebrow text-violet">Rarity tiers achieved</p><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(TIERS) as (keyof typeof TIERS)[]).map(t => <span key={t} className="rounded-full border px-3 py-1 text-xs font-bold" style={{ borderColor: TIERS[t].color, color: TIERS[t].color }}>{TIERS[t].label} × {byTier(t)}</span>)}</div></div>
        <div><p className="eyebrow text-violet">Educational takeaways</p>
          <ul className="mt-2 space-y-2 text-sm">{results.map(r => <li key={r.q.id} className="rounded-xl bg-white/5 p-3"><b>{r.q.title}:</b> {r.concept ? <>{r.concept.label}. <span className="text-slate-300"><Rich text={r.concept.why} keys={SAFETY_KEYS} smart /></span></> : <span className="text-slate-300">{r.timedOut ? 'Time ran out.' : 'Skipped.'} Valid answers include {r.q.examples.join(', ')}.</span>}</li>)}</ul></div>
        {mode === 'main' && missed.length > 0 && <div><p className="eyebrow text-violet">More valid answers to discover next time</p><ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">{missed.slice(0, 6).map(m => <li key={m.q.id + m.c.id} className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">{m.c.label}</li>)}</ul></div>}
      </div>)
    if (mode === 'main') return <div><GameHeader id="think" title="SHIELDION COMPLETE" tagline="Think before you act." /><div className="px-4 py-8"><CompletionScreen id="think" title="SHIELDION COMPLETE" unlocked="SMART THINKER" extra={body} onReplay={() => start('main')} replayLabel="TRY ANOTHER CHALLENGE" /></div></div>
    return (
      <div><GameHeader id="think" title="DAILY CHALLENGE COMPLETE" tagline="Optional challenge" />
        <div className="mx-auto max-w-3xl px-4 py-8"><div className="glass animate-fadeUp space-y-4 p-6 text-center"><p className="h-display text-4xl text-violet">{score} points</p>{body}
          <p className="text-xs text-slate-400">Daily challenges are optional and do not award XP. A new set appears tomorrow.</p>
          <div className="flex flex-wrap justify-center gap-3"><button className="btn-violet" onClick={() => start('main')}>Play the full game</button><button className="btn-ghost" onClick={() => setMode('menu')}>Back to SHIELDION</button><Link className="btn-ghost" to="/dashboard">CONTINUE MY DIGITAL SHIELD JOURNEY</Link></div></div></div></div>
    )
  }

  return (
    <div>
      <GameHeader id="think" title={mode === 'daily' ? 'SHIELDION · Daily' : 'SHIELDION'} tagline="THINK BEYOND THE OBVIOUS." />
      <div className="mx-auto mt-6 max-w-3xl px-4">
        <div className="mb-3 flex items-center justify-between text-sm font-bold">
          <span className="rounded-full bg-violet/20 px-3 py-1 text-violet">Round {idx + 1} / {questions.length}</span>
          <span aria-live="polite" className="rounded-full bg-white/10 px-3 py-1">Score: <span className="text-white">{score + (current?.points ?? 0)}</span></span>
        </div>
        {timed && (() => {
          const frac = current ? (current.timedOut ? 0 : left / ROUND_SECONDS) : left / ROUND_SECONDS
          const col = left <= 5 ? 'bg-coral' : left <= 10 ? 'bg-amber-400' : 'bg-violet'
          const txt = left <= 5 ? 'text-coral' : left <= 10 ? 'text-amber-300' : 'text-slate-200'
          return <div className="mb-3 flex items-center gap-3" role="timer" aria-label={`${left} seconds left`}>
            <span className={`inline-flex w-16 shrink-0 items-center gap-1 text-sm font-extrabold tabular-nums ${txt} ${!current && left <= 5 && left > 0 ? 'animate-pulse' : ''}`}><Timer aria-hidden size={16} /> {current ? (current.timedOut ? '0s' : 'Done') : `${left}s`}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className={`h-full rounded-full transition-all duration-200 ease-linear ${current && !current.timedOut ? 'bg-teal' : col}`} style={{ width: `${frac * 100}%` }} /></div>
            {/* screen readers: announce only at 10s and 5s, not every tick */}
            <span className="sr-only" aria-live="polite">{!current && (left === 10 || left === 5) ? `${left} seconds left` : ''}</span>
          </div>
        })()}
        <div className="mb-5 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={idx + (current ? 1 : 0)} aria-label="Round progress"><div className="h-full rounded-full bg-violet transition-all duration-500" style={{ width: `${((idx + (current ? 1 : 0)) / questions.length) * 100}%` }} /></div>

        <div key={q.id} className="relative animate-fadeUp overflow-hidden rounded-3xl border border-violet/50 bg-gradient-to-br from-violet/25 to-navy p-6 sm:p-9">
          <p className="eyebrow text-violet">{q.title}</p>
          <h2 className="h-display mt-3 text-2xl leading-snug sm:text-4xl">{q.prompt}</h2>
          {q.note && <p className="mt-3 flex items-start gap-2 rounded-xl bg-black/25 p-3 text-sm text-slate-200"><ShieldAlert aria-hidden size={16} className="mt-0.5 shrink-0 text-violet" /> {q.note}</p>}

          {!current ? (
            <form onSubmit={submit} className="mt-6">
              <label htmlFor="ans" className="sr-only">Your answer</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input id="ans" ref={input} value={text} onChange={e => setText(e.target.value)} autoComplete="off" maxLength={140} placeholder="Type your answer…" autoFocus
                  className="min-h-[52px] flex-1 rounded-xl border border-white/20 bg-base/70 px-4 text-base text-white placeholder:text-slate-500 focus:border-violet" />
                <button type="submit" className="btn-violet"><Send aria-hidden size={16} /> Submit</button>
              </div>
              <p className="mt-2 text-xs text-slate-400">Please don't type personal details. Answers are checked on this device only and are not saved.</p>
              {fb && <div role="alert" className={`mt-4 animate-shake rounded-xl border p-3 text-sm ${fb.kind === 'unsafe' ? 'border-coral/60 bg-coral/10' : 'border-white/20 bg-white/5'}`}>
                <p className="flex items-start gap-2"><Mascot mood={fb.kind === 'unsafe' ? 'oops' : 'think'} size={36} still className="-my-1 shrink-0" /> <span><Rich text={fb.text} keys={SAFETY_KEYS} smart /></span></p></div>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost !min-h-[40px] !py-2" onClick={() => setShowEx(s => !s)} aria-expanded={showEx}><Lightbulb aria-hidden size={15} /> {showEx ? 'Hide examples' : 'View examples'}</button>
                <button type="button" className="btn-ghost !min-h-[40px] !py-2" onClick={skip}><SkipForward aria-hidden size={15} /> Skip round{tries >= 2 ? ' (stuck?)' : ''}</button>
              </div>
              {showEx && <ul className="mt-3 space-y-1.5 text-sm text-slate-200 animate-fadeUp">{q.examples.map(x => <li key={x} className="rounded-lg bg-white/5 px-3 py-2">{x}</li>)}</ul>}
            </form>
          ) : (
            <div className="mt-6 animate-fadeUp" aria-live="polite">
              {current.concept ? <>
                <RarityReveal tier={current.concept.tier} />
                <p className="mt-4 flex items-start gap-2 text-lg font-semibold"><CheckCircle2 aria-hidden className="mt-1 shrink-0 text-teal" size={20} /> {current.concept.label}</p>
                <p className="mt-1 text-sm text-slate-400">You answered: "{current.answer}"</p>
                <p className="mt-3 rounded-xl bg-black/30 p-4 text-slate-100"><b className="text-violet">Why it matters: </b><Rich text={current.concept.why} keys={SAFETY_KEYS} smart /></p>
              </> : current.timedOut
                ? <div className="animate-shake rounded-xl border border-coral/50 bg-coral/10 p-4 text-slate-200"><p className="flex items-center gap-2 text-lg font-bold text-coral"><Timer aria-hidden size={20} /> Time's up!</p><p className="mt-1">No points this round. Some valid answers: {q.examples.join(' · ')}.</p></div>
                : <p className="rounded-xl bg-black/30 p-4 text-slate-200">Round skipped, no points this time. Some valid answers: {q.examples.join(' · ')}.</p>}
              <details className="mt-3 text-sm text-slate-300"><summary className="cursor-pointer font-semibold">Other valid answers in this round</summary>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">{q.concepts.filter(c => c.id !== current.concept?.id).map(c => <li key={c.id} className="rounded-lg bg-white/5 px-3 py-2"><span className="text-[10px] font-bold" style={{ color: TIERS[c.tier].color }}>{TIERS[c.tier].label}</span> {c.label}</li>)}</ul></details>
              <button className="btn-violet mt-5" onClick={next} autoFocus>{idx + 1 >= questions.length ? 'See my results' : 'Next round'} <ArrowRight aria-hidden size={16} /></button>
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-between text-xs text-slate-400"><button className="underline" onClick={() => setMode('menu')}>Exit to menu</button><button className="inline-flex items-center gap-1 underline" onClick={() => start(mode)}><RotateCcw aria-hidden size={12} /> Restart</button></div>
      </div>
    </div>
  )
}
const Stat = ({ l, v }: { l: string; v: number }) => <div className="rounded-xl bg-white/5 p-3 text-center"><p className="h-display text-2xl">{v}</p><p className="text-[11px] text-slate-400">{l}</p></div>
