import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, RotateCcw, ExternalLink, Lock, Heart, CloudOff, Users, MessageCircle } from 'lucide-react'
import { MIRROR, JAMIE_1, JAMIE_2, type Choice } from '../../data/conversationBranches'
import { RESOURCES } from '../../data/safetyResources'
import Rich from '../../components/Rich'

const PINK = '#F06BB0'
export const PIECES = [
  { n:1, label:'Courage to Reach Out', Icon: Heart }, { n:2, label:'Freedom From Self-Blame', Icon: CloudOff },
  { n:3, label:'Trusted Support', Icon: Users }, { n:4, label:'Non-Judgemental Communication', Icon: MessageCircle },
]
interface Done { onSolve: () => void; solved: boolean }
const Skip = ({ onSkip, solved }: { onSkip: () => void; solved: boolean }) => solved ? null :
  <button className="mt-4 text-xs text-slate-400 underline" onClick={onSkip}>Skip this puzzle and take the piece. You don't have to solve anything to deserve support.</button>
const Takeaway = ({ children }: { children: React.ReactNode }) => <p className="mt-4 animate-fadeUp rounded-xl border border-pink/40 bg-pink/10 p-3 text-sm" aria-live="polite"><b className="text-pink">Learning takeaway: </b>{children}</p>

/* 1 · Smartphone: "Text Jamie" — build the first message bubble by bubble from suggested replies, then send. */
const TEXT_STEPS: { prompt: string; opts: { t: string; ok: boolean; why: string }[] }[] = [
  { prompt: 'Start the chat', opts: [
    { t: 'hey, can I talk to you about something?', ok: true, why: 'Simple and low pressure.' },
    { t: 'nvm it\'s nothing', ok: false, why: 'This shuts the door before it opens. You deserve the chat.' },
    { t: 'could we talk somewhere private?', ok: true, why: 'Asking for privacy is totally okay.' },
  ] },
  { prompt: 'Say a little (not everything)', opts: [
    { t: 'it\'s all my fault and I\'m so stupid', ok: false, why: 'Self-blame talking. Someone else chose to make and share it.' },
    { t: 'something happened online and I\'m finding it hard', ok: true, why: 'Enough to explain, without the whole story.' },
    { t: 'I\'m not ready to explain everything yet', ok: true, why: 'Setting your pace is a strength.' },
  ] },
  { prompt: 'Say what you need', opts: [
    { t: 'I just need someone to listen rn', ok: true, why: 'Clear and kind to yourself.' },
    { t: 'forget I said anything', ok: false, why: 'Taking it back makes it harder to ask again later.' },
    { t: 'pls go gently, I\'m scared you\'ll judge me', ok: true, why: 'Naming the fear helps them respond well.' },
  ] },
]
export function MessagePuzzle({ onSolve, solved }: Done) {
  const [sent, setSent] = useState<string[]>([])
  const [oops, setOops] = useState<string | null>(null)
  const [phase, setPhase] = useState<'write' | 'sending' | 'typing' | 'reply'>(solved ? 'reply' : 'write')
  const step = TEXT_STEPS[sent.length]
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [sent, phase, oops])
  const pick = (o: { t: string; ok: boolean; why: string }) => {
    if (!o.ok) { setOops(o.why); return }
    setOops(null); const n = [...sent, o.t]; setSent(n)
    if (n.length === TEXT_STEPS.length) { setPhase('sending'); setTimeout(() => setPhase('typing'), 700); setTimeout(() => { setPhase('reply'); if (!solved) onSolve() }, 2200) }
  }
  const final = solved && sent.length === 0 ? ['hey, can I talk to you about something?', 'something happened online and I\'m finding it hard', 'I just need someone to listen rn'] : sent
  return <div>
    {/* phone */}
    <div className="mx-auto max-w-sm overflow-hidden rounded-[2rem] border-[6px] border-[#2D2A3E] bg-[#F7F4FF] shadow-xl">
      <div className="flex items-center gap-2 border-b border-black/5 bg-snow px-4 py-2.5"><span className="grid h-8 w-8 place-items-center rounded-full bg-teal font-display font-bold text-snow">J</span>
        <div><p className="text-sm font-bold leading-tight">Jamie</p><p className="text-[11px] text-slate-400">{phase === 'typing' ? 'typing…' : 'online'}</p></div></div>
      <div className="h-56 space-y-1.5 overflow-y-auto px-3 py-3 text-sm">
        <p className="mx-auto w-fit rounded-full bg-black/5 px-2.5 py-0.5 text-[10px] font-bold text-slate-400">2:16 AM</p>
        {final.map((t, i) => <p key={i} className="ml-auto w-fit max-w-[80%] origin-bottom-right animate-pop rounded-2xl rounded-br-md bg-pink px-3 py-2 text-snow">{t}</p>)}
        {(phase === 'typing' || phase === 'reply') && final.length > 0 && <p className="ml-auto w-fit text-[10px] font-bold text-slate-400">Delivered ✓✓</p>}
        {phase === 'typing' && <p className="flex w-fit items-center gap-1 rounded-2xl bg-snow px-3 py-3 shadow-sm">{[0, 150, 300].map(d => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />)}</p>}
        {phase === 'reply' && <><p className="w-fit max-w-[80%] origin-bottom-left animate-pop rounded-2xl rounded-bl-md bg-snow px-3 py-2 shadow-sm">of course. thank you for telling me 💗</p>
          <p className="w-fit max-w-[80%] origin-bottom-left animate-pop rounded-2xl rounded-bl-md bg-snow px-3 py-2 shadow-sm" style={{ animationDelay: '400ms' }}>want to call, or meet tmr?</p></>}
        <div ref={end} />
      </div>
      {/* suggested replies */}
      {phase === 'write' && step && <div className="border-t border-black/5 bg-snow p-2.5">
        <p className="px-1 text-[10px] font-extrabold uppercase tracking-widest text-pink">{step.prompt} · {sent.length + 1}/{TEXT_STEPS.length}</p>
        <div className="mt-1.5 flex flex-col gap-1.5">{step.opts.map(o => <button key={o.t} onClick={() => pick(o)} className="rounded-full border-2 border-pink/30 bg-pink/5 px-3 py-1.5 text-left text-sm font-semibold transition hover:border-pink hover:bg-pink/10 active:scale-[.98]">{o.t}</button>)}</div>
        {oops && <p className="mt-2 animate-shake rounded-xl bg-amber-400/10 px-3 py-2 text-xs"><b className="text-amber-300">Hmm, delete that? </b>{oops}</p>}
      </div>}
    </div>
    {phase === 'reply' && <Takeaway>You don't have to explain everything at once. A simple "can we talk?" is a brave first step.</Takeaway>}
    {phase === 'write' && <Skip solved={solved} onSkip={onSolve} />}
  </div>
}

/* 2 · Mirror */
export function MirrorPuzzle({ onSolve, solved, onClear }: Done & { onClear: () => void }) {
  const [i, setI] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [cleared, setCleared] = useState<number[]>([])
  const [right, setRight] = useState(false)
  const done = cleared.length === MIRROR.length || solved
  const pick = (o: { ok: boolean; why?: string }) => {
    if (right) return
    if (o.ok) { setWrong(null); setRight(true) }
    else setWrong(o.why ?? '')
  }
  const next = () => {
    const n = [...cleared, i]; setCleared(n); setRight(false)
    if (n.length === MIRROR.length) { onSolve(); onClear() } else setI(i + 1)
  }
  const correct = MIRROR[i]?.opts.find(o => o.ok)
  const opts = useMemo(() => {
    const a = [...(MIRROR[i]?.opts ?? [])]
    for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]] }
    return a
  }, [i])
  if (done) return <div><div className="grid h-28 place-items-center rounded-2xl bg-gradient-to-b from-sky-200/40 to-pink/30 text-center text-lg font-semibold animate-pop">The mirror clears. A clue appears: <br />"Freedom From Self-Blame."</div>
    <Takeaway>Internalised shame can make seeking help more difficult, even though the responsibility for abuse belongs to the person causing it.</Takeaway></div>
  return <div>
    <p className="text-sm text-slate-200">The mirror shows thoughts that Ari's mind keeps repeating. Select the supportive and accurate response for each one. If you pick something else, you'll see why. You can try again.</p>
    <div className="mt-3 flex gap-1.5" aria-label="Mirror progress">{MIRROR.map((_, k) => <span key={k} className={`h-2 flex-1 rounded-full ${cleared.includes(k) ? 'bg-pink' : k === i ? 'bg-white/50' : 'bg-white/15'}`} />)}</div>
    <div key={i} className="mt-3 animate-fadeUp rounded-2xl border border-pink/40 bg-gradient-to-b from-violet/15 to-pink/10 p-4"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Thought {i + 1} of {MIRROR.length}</p><p className="mt-1 font-display text-xl italic">"{MIRROR[i].q}"</p></div>
    <p className="mt-3 text-sm font-semibold">A supportive, accurate response:</p>
    <div className="mt-2 grid gap-2">{opts.map(o => { const hit = right && o.ok
      return <button key={o.t} onClick={() => pick(o)} disabled={right} className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${hit ? 'border-emerald-400/70 bg-black/40' : right ? 'border-white/15 bg-white/5 opacity-40' : 'border-white/15 bg-white/5 hover:border-pink hover:bg-pink/10'}`}>
        {hit && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check aria-hidden size={13} strokeWidth={3} /></span>}{o.t}</button> })}</div>
    {wrong && !right && <p role="alert" className="mt-3 animate-fadeUp rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100"><Rich text={wrong} /> Try another response.</p>}
    {right && correct && <div className="mt-3 animate-fadeUp rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-sm text-emerald-100" aria-live="polite"><b className="text-emerald-300">That's right. </b><Rich text={correct.why ?? ''} />
      <div className="mt-3"><button className="btn-pink !min-h-[40px] !py-2" onClick={next}>{cleared.length + 1 === MIRROR.length ? 'Clear the mirror' : 'Next thought'}</button></div></div>}
    <Skip solved={solved} onSkip={() => { onSolve(); onClear() }} />
  </div>
}

/* 3 · Noticeboard: "Who's got Ari?" — 4 quick rounds, tap who can help. Short lines, more than one right answer. */
type Verdict = 'good' | 'soft' | 'bad'
interface Contact { name: string; role: string; color: string; v: Verdict; line: string }
const SQUAD_ROUNDS: { need: string; options: Contact[] }[] = [
  { need: 'I just need someone to listen tonight.', options: [
    { name: 'Jamie', role: 'Best friend', color: '#12B3A4', v: 'good', line: 'A friend can just listen. No forms, no pressure.' },
    { name: 'Class group chat', role: '40 people', color: '#8C8AA3', v: 'bad', line: 'Big chats spread things fast. Keep it to someone you trust.' },
    { name: 'Mr Tan', role: 'Teacher', color: '#5B9BF0', v: 'soft', line: 'Kind, but teachers may need to act on it. Maybe not for just venting.' },
  ] },
  { need: 'What if someone posts it again?', options: [
    { name: 'Hope it does’ happen', role: 'No plan', color: '#8C8AA3', v: 'bad', line: 'Hoping is’ a plan. It helps to know who to go to.' },
    { name: 'Online Safety Commission', role: 'Government', color: '#8B5CF6', v: 'good', line: 'They can act on intimate image abuse, AI fakes included.' },
    { name: 'Ms Lim', role: 'School counsellor', color: '#F06BB0', v: 'good', line: 'Counsellors can walk you through every reporting option.' },
  ] },
  { need: 'I\'m scared to tell my mum.', options: [
    { name: 'SHECARES', role: 'Support service', color: '#FF6B7A', v: 'good', line: 'Free and confidential. They can help you plan what to say.' },
    { name: 'Keep it secret', role: 'Forever', color: '#8C8AA3', v: 'bad', line: 'Secrets make it heavier. You deserve backup.' },
    { name: 'Ms Lim', role: 'School counsellor', color: '#F06BB0', v: 'good', line: 'A counsellor can be there when you tell her, if you want.' },
  ] },
  { need: 'I feel really low and can\'t stop thinking about it.', options: [
    { name: 'Scroll it away', role: 'Doomscroll', color: '#8C8AA3', v: 'bad', line: 'It numbs for a bit but usually makes it worse.' },
    { name: 'Samaritans (SOS)', role: '1767 · 24/7', color: '#12B3A4', v: 'good', line: 'Someone to talk to any time, day or night. Call 1767.' },
    { name: 'Mum or Dad', role: 'Trusted adult', color: '#FFC94D', v: 'good', line: 'A trusted adult can check in on you and get you help.' },
  ] },
]
export function TrustMap({ onSolve, solved }: Done) {
  const [round, setRound] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [squad, setSquad] = useState<Contact[]>([])
  const [tries, setTries] = useState(0)
  const [streak, setStreak] = useState(0)
  const done = round >= SQUAD_ROUNDS.length
  const r = SQUAD_ROUNDS[Math.min(round, SQUAD_ROUNDS.length - 1)]
  const chosen = pick === null ? null : r.options[pick]
  const choose = (i: number) => {
    if (chosen?.v === 'good') return
    const c = r.options[i]; setPick(i); setTries(t => t + 1)
    if (c.v === 'good') { setSquad(s => s.some(x => x.name === c.name) ? s : [...s, c]); setStreak(st => tries === 0 ? st + 1 : 0) }
  }
  const next = () => { setPick(null); setTries(0); const n = round + 1; setRound(n); if (n >= SQUAD_ROUNDS.length && !solved) onSolve() }
  const Avatar = ({ c, size = 40 }: { c: Contact; size?: number }) => <span className="grid shrink-0 place-items-center rounded-full font-display font-bold text-snow shadow" style={{ width: size, height: size, background: c.color, fontSize: size * .42 }}>{c.name[0]}</span>
  return <div>
    {/* Ari's squad: fills up as you pick helpers */}
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-pink/10 px-3 py-2">
      <div className="flex items-center gap-2"><span className="text-xs font-extrabold uppercase tracking-widest text-pink">Ari's squad</span>
        <div className="flex -space-x-2">{squad.map(c => <span key={c.name} className="animate-pop rounded-full ring-2 ring-snow"><Avatar c={c} size={30} /></span>)}{squad.length === 0 && <span className="text-xs text-slate-400">empty… for now</span>}</div></div>
      {!done && <div className="flex items-center gap-2 text-xs font-bold text-slate-400">{streak >= 2 && <span className="animate-pop rounded-full bg-sun/30 px-2 py-0.5 text-amber-200">Streak x{streak}</span>}{round + 1}/{SQUAD_ROUNDS.length}</div>}
    </div>
    {!done ? <div key={round} className="animate-fadeUp">
      {/* Ari's message */}
      <div className="mt-4 flex items-end gap-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pink font-display font-bold text-snow">A</span>
        <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/5 px-4 py-3 text-lg font-semibold">{r.need}</p></div>
      <p className="mt-4 text-sm font-bold text-slate-300">Who's got Ari? Tap one.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">{r.options.map((c, i) => { const on = pick === i
        return <button key={c.name + i} onClick={() => choose(i)} disabled={chosen?.v === 'good' && !on}
          className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition sm:flex-col sm:text-center ${on ? (c.v === 'good' ? 'scale-[1.03] border-emerald-400 bg-emerald-500/10' : c.v === 'soft' ? 'border-amber-400 bg-amber-400/10' : 'animate-shake border-coral bg-coral/10') : chosen?.v === 'good' ? 'border-white/10 opacity-40' : 'border-white/10 bg-snow hover:-translate-y-1 hover:shadow-md'}`}>
          <Avatar c={c} /><span><span className="block font-bold leading-tight">{c.name}</span><span className="text-xs text-slate-400">{c.role}</span></span></button> })}</div>
      {chosen && <div className={`mt-3 flex animate-pop items-center justify-between gap-3 rounded-2xl p-3 text-sm ${chosen.v === 'good' ? 'bg-emerald-500/10' : chosen.v === 'soft' ? 'bg-amber-400/10' : 'bg-coral/10'}`}>
        <p><b className={chosen.v === 'good' ? 'text-emerald-300' : chosen.v === 'soft' ? 'text-amber-300' : 'text-coral'}>{chosen.v === 'good' ? 'Added to the squad! ' : chosen.v === 'soft' ? 'Hmm, maybe. ' : 'Not this one. '}</b>{chosen.line}</p>
        {chosen.v === 'good' ? <button className="btn-pink !min-h-[40px] shrink-0 !py-2" onClick={next}>{round + 1 < SQUAD_ROUNDS.length ? 'Next' : 'Done'}</button> : <span className="shrink-0 text-xs font-bold text-slate-400">Try another</span>}
      </div>}
    </div>
    : <div className="mt-4 animate-fadeUp text-center">
      <p className="font-display text-2xl font-bold">Ari's got a squad.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-3">{squad.map(c => <div key={c.name} className="flex animate-pop flex-col items-center gap-1"><Avatar c={c} size={52} /><span className="text-xs font-bold">{c.name}</span></div>)}</div>
      <Takeaway>Different people help in different ways. You don't have to start with the scariest one.</Takeaway>
    </div>}
    {!done && !solved && <Skip solved={false} onSkip={() => { setRound(SQUAD_ROUNDS.length); onSolve() }} />}
  </div>
}

/* 4 · Laptop */
export function ConversationPuzzle({ onSolve, solved }: Done) {
  const first = { from: 'ari' as const, t: 'Someone shared a fake intimate picture of me. I\'m scared people will judge me.' }
  const [step, setStep] = useState(0)
  const [fb, setFb] = useState<Choice | null>(null)
  const [typing, setTyping] = useState(false)
  const [log, setLog] = useState<{ from: 'ari' | 'jamie'; t: string }[]>([first])
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const choose = (c: Choice) => { if (fb?.ok) return; setFb(c) }
  const send = () => {
    if (!fb?.ok) return
    const reply = step === 0 ? 'Thank you. I\'m afraid everyone at school will find out.' : 'Thanks. I think I want to look at my options, a bit at a time.'
    setLog(l => [...l, { from: 'jamie', t: fb.t.replace(/"/g, '') }])
    setStep(step + 1); setTyping(true)
    timer.current = window.setTimeout(() => { setTyping(false); setLog(l => [...l, { from: 'ari', t: reply }]) }, 900)
    if (step === 1) onSolve()
    else setFb(null)
  }
  const shuffle = <T,>(arr: T[]) => { const a = [...arr]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]] } return a }
  const order = useMemo(() => [shuffle(JAMIE_1), shuffle(JAMIE_2)], [])
  const choices = step < 2 ? order[step] : []
  const restart = () => { window.clearTimeout(timer.current); setTyping(false); setStep(0); setFb(null); setLog([first]) }
  return <div>
    <p className="text-sm text-slate-200">You're Jamie. Ari has messaged you. Choose how to reply. Different choices lead to different conversations. Try them all.</p>
    <div className="mt-3 space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3 text-sm" aria-live="polite">
      {log.map((m, i) => <p key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 ${i > 0 ? 'animate-pop' : ''} ${m.from === 'jamie' ? 'ml-auto origin-bottom-right bg-pink text-ink' : 'origin-bottom-left bg-white/10'}`}><span className="block text-[10px] font-bold opacity-70">{m.from === 'ari' ? 'Ari' : 'You (Jamie)'}</span>{m.t}</p>)}
      {typing && <p className="flex w-fit origin-bottom-left animate-pop items-center gap-1 rounded-2xl bg-white/10 px-3 py-3" aria-label="Ari is typing">{[0, 150, 300].map(d => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300" style={{ animationDelay: `${d}ms` }} />)}</p>}</div>
    {choices.length > 0 && <div className="mt-3 grid gap-2">{choices.map(c => { const hit = fb?.ok && fb.t === c.t; const locked = !!fb?.ok
      return <button key={c.t} onClick={() => choose(c)} disabled={locked} className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${hit ? 'border-emerald-400/70 bg-black/40' : locked ? 'border-white/15 bg-white/5 opacity-40' : 'border-white/15 bg-white/5 hover:border-pink hover:bg-pink/10'}`}>
        {hit && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check aria-hidden size={13} strokeWidth={3} /></span>}{c.t}</button> })}</div>}
    {fb && !fb.ok && <div key={fb.t} role="alert" className="mt-3 animate-fadeUp rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100"><p><b>How that might land:</b> <Rich text={fb.why} /></p><p className="mt-1 text-xs">Ari goes quiet for a moment. Try another reply.</p></div>}
    {fb && fb.ok && step < 2 && <div className="mt-3 animate-fadeUp rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-sm text-emerald-100"><b className="text-emerald-300">That's right. </b><Rich text={fb.why} />
      <div className="mt-3"><button className="btn-pink !min-h-[40px] !py-2" onClick={send}>Send reply</button></div></div>}
    {fb && fb.ok && step === 2 && !typing && <div className="animate-fadeUp">
      <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">{['Listening without blame', 'Respecting privacy', 'Avoiding unrealistic promises', 'Asking what support is wanted', 'Offering information without pressure'].map(x => <li key={x} className="flex gap-1.5 rounded-lg bg-white/5 px-3 py-2"><Check aria-hidden size={15} className="mt-0.5 shrink-0 text-teal" />{x}</li>)}</ul>
      <Takeaway>A supportive response doesn't fix everything. It tells the person they are not alone, not to blame, and in control of what happens next.</Takeaway></div>}
    {solved && step < 2 && <p className="mt-3 text-xs text-slate-400">Piece collected. You can keep exploring the conversation.</p>}
    <div className="mt-3 flex gap-2"><button className="btn-ghost !min-h-[40px]" onClick={restart}><RotateCcw aria-hidden size={14} /> Start the chat again</button></div>
    <Skip solved={solved} onSkip={onSolve} />
  </div>
}

/* Drawer */
const MYTHS: { t: string; fact: boolean; why: string }[] = [
  { t: 'It has to be really serious before I can ask for help.', fact: false, why: 'If it bothers you, it counts. You don\'t need to be sure.' },
  { t: 'Most apps let you report a post or an account.', fact: true, why: 'Report buttons are usually in the ••• menu. It\'s often the first step.' },
  { t: 'If the image is fake, it\'s not real harm.', fact: false, why: 'AI fakes cause real fear and damage. Making or sharing them isn\'t harmless.' },
  { t: 'If you\'re under 18, you\'ll get in trouble for asking for help.', fact: false, why: 'You won\'t. A trusted adult or counsellor can help you report.' },
  { t: 'SHECARES and AWARE offer free, confidential support.', fact: true, why: 'Real people, no judgement, and it\'s free.' },
]
export function Drawer({ onSolve, solved }: Done) {
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const done = i >= MYTHS.length
  const c = MYTHS[Math.min(i, MYTHS.length - 1)]
  const right = ans !== null && ans === c.fact
  const answer = (v: boolean) => { if (ans !== null) return; setAns(v); if (v === c.fact) { setScore(n => n + 1); setStreak(n => n + 1) } else setStreak(0) }
  const next = () => { setAns(null); const n = i + 1; setI(n); if (n >= MYTHS.length && !solved) onSolve() }
  return <div>
    <p className="text-sm text-slate-300">Ari's drawer is full of things people say. Myth or fact? Go with your gut.</p>
    {!done ? <>
      <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-400"><span>Card {i + 1}/{MYTHS.length}</span>{streak >= 2 && <span className="animate-pop rounded-full bg-sun/30 px-2 py-0.5 text-amber-200">Streak x{streak}</span>}<span>Score {score}</span></div>
      {/* the card stack */}
      <div className="relative mt-2 h-48">
        {[2, 1].map(d => i + d < MYTHS.length && <div key={d} className="absolute inset-x-0 top-0 h-full rounded-3xl border-2 border-white/10 bg-snow" style={{ transform: `translateY(${d * 8}px) scale(${1 - d * .04})`, opacity: .6 }} />)}
        <div key={i} className={`absolute inset-0 flex animate-pop flex-col justify-center rounded-3xl border-2 p-5 text-center shadow-lg transition-colors ${ans === null ? 'border-pink/40 bg-snow' : right ? 'border-emerald-400 bg-emerald-500/10' : 'animate-shake border-amber-400 bg-amber-400/10'}`}>
          {ans !== null && <p className={`text-xs font-extrabold uppercase tracking-widest ${c.fact ? 'text-teal' : 'text-coral'}`}>{c.fact ? 'Fact' : 'Myth'} · {right ? 'you got it!' : 'not quite'}</p>}
          <p className="mt-1 font-display text-xl font-semibold leading-snug">"{c.t}"</p>
          {ans !== null && <p className="mt-2 animate-fadeUp text-sm text-slate-300">{c.why}</p>}
        </div>
      </div>
      {ans === null ? <div className="mt-4 grid grid-cols-2 gap-2">
        <button className="btn border-2 border-coral bg-coral/10 text-coral hover:bg-coral/20" onClick={() => answer(false)}>Myth</button>
        <button className="btn border-2 border-teal bg-teal/10 text-teal hover:bg-teal/20" onClick={() => answer(true)}>Fact</button></div>
        : <button className="btn-pink mt-4 w-full" onClick={next}>{i + 1 < MYTHS.length ? 'Next card' : 'Finish'}</button>}
      <Skip solved={solved} onSkip={() => { setI(MYTHS.length); onSolve() }} />
    </> : <div className="mt-4 animate-fadeUp text-center">
      <p className="font-display text-3xl font-bold">{score}/{MYTHS.length}</p>
      <p className="text-sm text-slate-300">{score === MYTHS.length ? 'Myth-buster! Every single one.' : score >= 3 ? 'Nice instincts. Now you know the rest too.' : 'These myths fool loads of people. Now you know.'}</p>
      <Link to="/support" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-pink underline">See all support in Singapore <ExternalLink aria-hidden size={13} /></Link>
    </div>}
  </div>
}

/* Diary */
export function Diary({ pieces, solved }: { pieces: Set<number>; solved: boolean }) {
  const entries = [
    { n:1, t:'I wrote three messages and sent none. Maybe the first one just needs to be a request to talk, not the whole story.' },
    { n:2, t:'Someone else made that picture. I didn\'t. Someone else chose to share it. I keep forgetting that.' },
    { n:3, t:'There are more people I could tell than I thought: Jamie, the counsellor, maybe even Mum. I don\'t have to pick the scariest one first.' },
    { n:4, t:'If Jamie replies kindly, maybe I can say what I need. Not everything, just the next small thing.' },
  ]
  if (pieces.size < 2 && !solved) return <div className="py-6 text-center"><Lock aria-hidden className="mx-auto text-slate-400" /><p className="mt-2 font-semibold">The diary is locked.</p><p className="mt-1 text-sm text-slate-300">Collect two pieces from the room (the phone, mirror, noticeboard or laptop) and the diary opens a little at a time. You have {pieces.size}.</p></div>
  return <div><p className="text-sm text-slate-300">Ari's private diary. It opens a little more as you find each piece.</p>
    <ul className="mt-3 space-y-2">{entries.map(e => pieces.has(e.n) ? <li key={e.n} className="animate-fadeUp rounded-xl border border-violet/40 bg-violet/10 p-3 text-sm italic">"{e.t}"</li> : <li key={e.n} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-500"><Lock aria-hidden size={14} /> Locked entry</li>)}</ul></div>
}

/* Door */
export function FinalDoor({ pieces, onOpen, opened }: { pieces: Set<number>; onOpen: () => void; opened: boolean }) {
  const [placed, setPlaced] = useState<Record<number, number>>({})
  const [sel, setSel] = useState<number | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const slots = [1, 2, 3, 4]
  const filled = Object.keys(placed).length
  const place = (slot: number) => {
    if (sel === null) { setHint('Pick a piece first.'); return }
    if (sel === slot) { setPlaced(p => ({ ...p, [slot]: sel })); setSel(null); setHint(null); if (Object.keys(placed).length + 1 === 4) onOpen() }
    else setHint('That piece doesn\'t fit there. Check the symbol on each slot and try another. There is no penalty.')
  }
  if (pieces.size < 4 && !opened) return <div className="text-center"><Lock aria-hidden className="mx-auto text-slate-400" /><p className="mt-2 font-semibold">The door has a four-part symbol.</p>
    <p className="mt-1 text-sm text-slate-300">You have {pieces.size} of 4 pieces. Explore the phone, mirror, noticeboard and laptop.</p>
    <div className="mt-3 grid grid-cols-2 gap-2">{PIECES.map(p => <div key={p.n} className={`flex items-center gap-2 rounded-xl border p-2 text-xs font-bold ${pieces.has(p.n) ? 'border-pink bg-pink/15' : 'border-white/10 opacity-50'}`}><p.Icon aria-hidden size={16} />{pieces.has(p.n) ? p.label : '???'}</div>)}</div></div>
  return <div>
    {!opened && <><p className="text-sm text-slate-200">Place each piece into its matching slot to open the door. Tap a piece, then a slot.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">{PIECES.filter(p => !Object.values(placed).includes(p.n)).map(p => <button key={p.n} aria-pressed={sel === p.n} onClick={() => { setSel(p.n); setHint(null) }} className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-bold ${sel === p.n ? 'border-pink bg-pink/25' : 'border-white/20 bg-white/5'}`}><p.Icon aria-hidden size={18} />{p.label}</button>)}</div>
      <div className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-2" aria-label="Symbol slots">{slots.map(s => { const P = PIECES[s - 1]; return <button key={s} onClick={() => place(s)} aria-label={`Slot ${s}: ${P.label.split(' ')[0]} symbol`} className={`grid h-24 place-items-center rounded-2xl border-2 border-dashed transition ${placed[s] ? 'border-pink bg-pink/30' : 'border-white/30 hover:bg-white/10'}`}>
        {placed[s] ? <P.Icon aria-hidden size={34} className="animate-pop" /> : <P.Icon aria-hidden size={34} className="opacity-25" />}</button> })}</div>
      {hint && <p role="alert" className="mt-3 rounded-lg bg-white/5 p-2 text-sm text-slate-200">{hint}</p>}<p className="mt-2 text-xs text-slate-400">{filled} of 4 placed</p></>}
    {opened && <div className="animate-fadeUp"><div className="rounded-2xl bg-gradient-to-b from-amber-200/20 to-pink/10 p-5 text-center"><p className="eyebrow text-amber-200">The door opens</p><p className="mt-2 font-display text-xl">A calm space. Soft light. Nothing you have to do.</p>
      <p className="mx-auto mt-2 max-w-md text-slate-200">"You deserved care before you solved anything. Reaching out can happen at your own pace, and one conversation doesn't have to fix everything. If something feels urgent or unsafe, that's the moment to reach out sooner."</p></div>
      <p className="mt-4 eyebrow text-slate-400">Support you can explore</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">{RESOURCES.filter(r => r.url && r.id !== 'dfl').map(r => <li key={r.id} className="rounded-xl border bg-white/5 p-3 text-sm" style={{ borderColor: PINK + '66' }}><p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: r.color }}>{r.kind}</p><a href={r.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">{r.name}<span className="sr-only"> (opens in new tab)</span></a></li>)}</ul>
      <p className="mt-3 text-xs text-slate-400">In immediate danger, call 999.</p></div>}
  </div>
}
