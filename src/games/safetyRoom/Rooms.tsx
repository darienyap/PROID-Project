import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Delete, ExternalLink, Lock, RotateCcw, Lightbulb } from 'lucide-react'
import { RESOURCES } from '../../data/safetyResources'
import Mascot from '../../components/Mascot'
import Rich from '../../components/Rich'

/* ───────────── Room data ───────────── */

export type PuzzleId = 'phone' | 'mirror' | 'evidence' | 'drawer' | 'board' | 'laptop'
export interface RoomDef { id: number; name: string; emoji: string; goal: string; puzzles: PuzzleId[]; hints: string[] }
export const ROOMS: RoomDef[] = [
  { id: 0, name: 'The Bedroom', emoji: '🛏️', goal: 'Ari can\'t bring themself to send a message. Help Ari get past the first wall: the fear and the self-blame.', puzzles: ['phone', 'mirror'],
    hints: ['Tap the glowing phone and the mirror. Each one hides a clue card with a number.', 'The door keypad shows two symbols. Type the number from each matching clue card, in that order.'] },
  { id: 1, name: 'The Evidence Desk', emoji: '🗂️', goal: 'Before reporting, Ari needs "receipts", the safe way. Sort out what to keep and what to leave alone.', puzzles: ['evidence', 'drawer'],
    hints: ['Open the laptop to sort the evidence, and check the drawer for notes.', 'Save things that show who, where and when. Don\'t spread the image itself, even "to warn people".'] },
  { id: 2, name: 'The Hallway of Help', emoji: '🧭', goal: 'Ari has more people to turn to than it feels like. Map who can help, then try reaching out to Jamie.', puzzles: ['board', 'laptop'],
    hints: ['Start with the noticeboard, then message Jamie on the tablet.', 'There\'s more than one good person for each need. Pick anyone who could genuinely help.'] },
  { id: 3, name: 'The Front Door', emoji: '🚪', goal: 'Put it all together. Help Ari plan the next three small steps, then open the door.', puzzles: [],
    hints: ['Use what you learned in each room: support first, save receipts safely, then report.'] },
]
export const PUZZLE_INFO: Record<PuzzleId, { label: string; emoji: string; symbol: string; title: string }> = {
  phone: { label: 'Phone', emoji: '📱', symbol: '💬', title: 'Text Jamie' },
  mirror: { label: 'Mirror', emoji: '🪞', symbol: '✨', title: 'The Mirror of Blame' },
  evidence: { label: 'Laptop', emoji: '💻', symbol: '🧾', title: 'Sort the Receipts' },
  drawer: { label: 'Desk drawer', emoji: '🗄️', symbol: '📎', title: 'Myth or Fact?' },
  board: { label: 'Noticeboard', emoji: '📌', symbol: '🫂', title: "Who's got Ari?" },
  laptop: { label: 'Tablet', emoji: '📲', symbol: '💗', title: 'Be Their Safe Person' },
}

/** Short names for each puzzle's clue card, used on the HUD, the reward card and the keypad. */
export const CLUE_NAME: Record<PuzzleId, string> = { phone: 'Phone', mirror: 'Mirror', evidence: 'Laptop', drawer: 'Drawer', board: 'Noticeboard', laptop: 'Tablet' }

/** Each run gets its own door codes (seeded), so replays don't reuse the same digits. */
export function digitFor(seed: number, p: PuzzleId) {
  let h = seed
  for (const c of p) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % 9 + 1
}

/* ───────────── Clue cards + keypad ───────────── */

export function ClueCards({ room, solved, seed }: { room: RoomDef; solved: Set<PuzzleId>; seed: number }) {
  return <div className="flex flex-wrap gap-2" aria-label="Clue cards">
    {room.puzzles.map(p => { const got = solved.has(p), i = PUZZLE_INFO[p]
      return <div key={p} className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-bold transition ${got ? 'animate-pop border-pink bg-pink/10' : 'border-dashed border-white/15 text-slate-400'}`}>
        <span aria-hidden className="text-lg">{i.symbol}</span>{got ? <span>Clue: <span className="h-display text-xl text-pink">{digitFor(seed, p)}</span></span> : <span>Clue locked</span>}</div> })}
  </div>
}

export function Keypad({ room, seed, onUnlock }: { room: RoomDef; seed: number; onUnlock: () => void }) {
  const code = room.puzzles.map(p => digitFor(seed, p)).join('')
  const [v, setV] = useState('')
  const [bad, setBad] = useState(0)
  const press = (d: string) => {
    if (v.length >= code.length) return
    const n = v + d; setV(n)
    if (n.length === code.length) { if (n === code) setTimeout(onUnlock, 350); else { setBad(b => b + 1); setTimeout(() => setV(''), 600) } }
  }
  const ok = v === code
  return <div className="mx-auto max-w-xs text-center">
    <p className="text-sm text-slate-300">Enter your clue cards in this order:</p>
    <div className="mt-2 flex items-center justify-center gap-2">{room.puzzles.map((p, i) => <div key={p} className="flex items-center gap-2">
      {i > 0 && <span className="text-xs font-bold text-slate-400">then</span>}
      <div className="w-24 rounded-2xl border-2 border-pink/50 bg-pink/10 p-2 text-center shadow-sm"><p className="text-[10px] font-extrabold uppercase tracking-widest text-pink">{CLUE_NAME[p]}</p><p className="h-display text-3xl">{digitFor(seed, p)}</p></div></div>)}</div>
    <div key={bad} className={`mt-4 flex justify-center gap-2 ${bad && !ok && v.length === 0 ? 'animate-shake' : ''}`} aria-live="polite">
      {code.split('').map((_, i) => <span key={i} className={`grid h-12 w-10 place-items-center rounded-xl border-2 font-display text-2xl font-bold ${ok ? 'border-emerald-400 bg-emerald-500/10 text-emerald-300' : 'border-white/20 bg-snow'}`}>{v[i] ?? ''}</span>)}
    </div>
    {bad > 0 && !ok && <p className="mt-2 text-xs font-bold text-amber-300">Not quite. Type the clue numbers in the order shown. No penalty, try again!</p>}
    <div className="mt-4 grid grid-cols-3 gap-2">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => <button key={d} onClick={() => press(d)} className="h-12 rounded-2xl border-2 border-white/10 bg-snow font-display text-xl font-bold transition hover:bg-pink/10 active:scale-95">{d}</button>)}
      <span />
      <button onClick={() => setV(v.slice(0, -1))} aria-label="Delete" className="col-span-2 grid h-12 place-items-center rounded-2xl border-2 border-white/10 bg-snow text-slate-400 hover:bg-white/5"><Delete aria-hidden size={18} /></button>
    </div>
  </div>
}

/* ───────────── Room view (rooms 2–4) ───────────── */

const LAYOUT: Record<number, Partial<Record<PuzzleId | 'door', [number, number]>>> = {
  1: { evidence: [58, 38], drawer: [78, 70], door: [12, 46] },
  2: { board: [55, 26], laptop: [74, 62], door: [12, 46] },
}
const WALL: Record<number, string> = { 1: 'from-[#fde7f3] to-[#efe4ff]', 2: 'from-[#e0f7f4] to-[#fdf0e6]', 3: 'from-[#fff4d6] to-[#ffe3ef]' }

/** A simple illustrated room: wall, floor, big tappable objects and a door. */
export function RoomStage({ room, solved, onOpen, onDoor }: { room: RoomDef; solved: Set<PuzzleId>; onOpen: (p: PuzzleId) => void; onDoor: () => void }) {
  const pos = LAYOUT[room.id] ?? {}
  const doorReady = room.puzzles.every(p => solved.has(p))
  const Obj = ({ id, x, y, emoji, label, done, onClick, glow }: { id: string; x: number; y: number; emoji: string; label: string; done?: boolean; onClick: () => void; glow?: boolean }) =>
    <button key={id} onClick={onClick} className="group absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${x}%`, top: `${y}%` }} aria-label={`${label}${done ? ', solved' : ''}`}>
      <span className={`relative grid h-16 w-16 place-items-center rounded-3xl bg-snow/80 text-4xl shadow-lg transition group-hover:-translate-y-1 group-hover:scale-110 sm:h-20 sm:w-20 sm:text-5xl ${glow && !done ? 'ring-4 ring-pink/40 animate-glow' : ''}`}>{emoji}
        {done && <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-emerald-400 text-snow"><Check aria-hidden size={14} /></span>}</span>
      <span className="mt-1 block whitespace-nowrap rounded-full bg-snow/90 px-2 py-0.5 text-[11px] font-bold shadow-sm">{label}</span>
    </button>
  return (
    <div className={`relative aspect-[16/10] w-full overflow-hidden rounded-3xl border-2 border-white/10 bg-gradient-to-b ${WALL[room.id]} shadow-inner`}>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-b from-[#d9c6f0] to-[#c4aee6]" />
      <div aria-hidden className="absolute left-1/2 top-[6%] h-[22%] w-[18%] -translate-x-1/2 rounded-2xl border-4 border-snow/80 bg-sky-200/40" />
      <div aria-hidden className="absolute inset-x-0 top-2 flex justify-around text-xs opacity-70">{'✦ ✧ ✦ ✧ ✦ ✧'.split(' ').map((s, i) => <span key={i} className="animate-glow text-pink" style={{ animationDelay: `${i * .4}s` }}>{s}</span>)}</div>
      {room.puzzles.map(p => { const [x, y] = pos[p] ?? [50, 50]; const i = PUZZLE_INFO[p]
        return <Obj key={p} id={p} x={x} y={y} emoji={i.emoji} label={i.label} done={solved.has(p)} onClick={() => onOpen(p)} glow /> })}
      {pos.door && <Obj id="door" x={pos.door[0]} y={pos.door[1]} emoji={doorReady ? '🚪' : '🔒'} label={doorReady ? 'Door: enter code' : 'Locked door'} onClick={onDoor} glow={doorReady} />}
    </div>
  )
}

/* ───────────── Pip hints ───────────── */

export function PipHint({ room }: { room: RoomDef }) {
  const [n, setN] = useState(0)
  return <div className="flex items-start gap-2">
    <Mascot mood={n ? 'happy' : 'think'} size={40} className="shrink-0" />
    {n === 0 ? <button className="btn-ghost !min-h-[38px] !py-1.5 text-xs" onClick={() => setN(1)}><Lightbulb aria-hidden size={14} /> Stuck? Ask Pip for a hint</button>
      : <div className="animate-fadeUp rounded-2xl rounded-bl-sm bg-snow px-3 py-2 text-sm shadow-sm"><p>{room.hints[n - 1]}</p>
        {n < room.hints.length && <button className="mt-1 text-xs font-bold text-pink underline" onClick={() => setN(n + 1)}>Another hint</button>}</div>}
  </div>
}

/* ───────────── Room 2 puzzle: sort the receipts ───────────── */

const RECEIPTS = [
  { id: 'url', t: 'Copy the link to the post', keep: true, why: 'The **link** tells the platform or police exactly where to look.' },
  { id: 'acct', t: 'Screenshot the account name and profile', keep: true, why: '**Who** posted it matters. Accounts can be deleted, so a screenshot keeps proof.' },
  { id: 'time', t: 'Note the dates and times you saw it', keep: true, why: 'A simple **timeline** makes a report clearer and stronger.' },
  { id: 'fwd', t: 'Forward the image to friends "to warn them"', keep: false, why: 'Forwarding **spreads the harm**, even with good intentions. Describe it instead of sharing it.' },
  { id: 'reply', t: 'Reply to the poster with threats', keep: false, why: 'It can **escalate** things and put you at risk. Leave it to the report.' },
  { id: 'delete', t: 'Delete every message right away', keep: false, why: 'Understandable, but it **erases the evidence**. Save receipts first, then mute or block.' },
]

export function EvidencePuzzle({ onSolve, solved }: { onSolve: () => void; solved: boolean }) {
  const order = useMemo(() => [...RECEIPTS].sort(() => Math.random() - .5), [])
  const [pick, setPick] = useState<Record<string, boolean>>({})
  const done = order.every(r => pick[r.id] === r.keep)
  const choose = (id: string, keep: boolean) => setPick(p => { const n = { ...p, [id]: keep }; if (order.every(r => n[r.id] === r.keep) && !solved) setTimeout(onSolve, 400); return n })
  return <div>
    <p className="text-sm text-slate-200">Jamie sends Ari a link: the fake image is on a forum. Ari wants to report it. For each action, decide: <b>keep as a receipt</b> or <b>don't do it</b>.</p>
    <ul className="mt-3 space-y-2">{order.map(r => { const v = pick[r.id], right = v === r.keep
      return <li key={r.id} className={`rounded-2xl border-2 p-3 transition ${v === undefined ? 'border-white/10 bg-snow' : right ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-amber-400/50 bg-amber-400/10'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{r.t}</p>
          <div className="flex gap-1.5">
            <button aria-pressed={v === true} onClick={() => choose(r.id, true)} className={`rounded-full border-2 px-3 py-1 text-xs font-bold ${v === true ? 'border-teal bg-teal text-snow' : 'border-white/15 hover:bg-white/5'}`}>🧾 Keep</button>
            <button aria-pressed={v === false} onClick={() => choose(r.id, false)} className={`rounded-full border-2 px-3 py-1 text-xs font-bold ${v === false ? 'border-coral bg-coral text-snow' : 'border-white/15 hover:bg-white/5'}`}>✋ Don't</button></div></div>
        {v !== undefined && <p className="mt-1.5 animate-fadeUp text-xs text-slate-300"><b className={right ? 'text-emerald-300' : 'text-amber-300'}>{right ? 'Yes. ' : 'Think again. '}</b><Rich text={r.why} /></p>}
      </li> })}</ul>
    {(done || solved) && <p className="mt-4 animate-pop rounded-2xl bg-pink/15 p-3 text-center font-semibold">🧾 Receipts sorted. A clue card slides out of the laptop!</p>}
    {!done && !solved && <button className="mt-3 text-xs text-slate-400 underline" onClick={onSolve}>Skip this puzzle and take the clue</button>}
  </div>
}

/* ───────────── Final room: plan the next steps ───────────── */

const PLAN = [
  { q: 'First, who should Ari tell?', opts: [
    { t: 'Jamie, the friend who replied kindly', ok: true, why: 'Starting with **someone safe** makes the next steps less lonely.' },
    { t: 'Nobody. Handle it alone so no one judges', ok: false, why: 'Very common, but staying silent is how this kind of harm **isolates** people. One safe person helps.' },
    { t: 'A school counsellor or trusted adult', ok: true, why: 'They can help with **reporting and support**, and it\'s confidential.' },
  ] },
  { q: 'Next, what does Ari do with the post?', opts: [
    { t: 'Save the link, account and dates, then report it on the platform', ok: true, why: '**Receipts first, then report.** That gives the report the best chance.' },
    { t: 'Message the poster and demand they take it down', ok: false, why: 'It can **escalate** and gives the poster more control. Let the platform act.' },
    { t: 'Share it in a group chat to find out who made it', ok: false, why: 'This **spreads the harm** further, even if the aim is to help.' },
  ] },
  { q: 'It\'s still up after the platform report. Now what?', opts: [
    { t: 'Report intimate image abuse to the Online Safety Commission', ok: true, why: 'The **OSC** can act on intimate image abuse, including AI-generated images.' },
    { t: 'Get support from SHECARES or AWARE SACC', ok: true, why: 'Support services help with **next steps and feelings**. You don\'t have to choose just one route.' },
    { t: 'Give up. Nothing will change', ok: false, why: 'It can feel that way, but there are **more routes** after a platform report, and support is available.' },
  ] },
]

export function FinalPlan({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const s = PLAN[step]
  if (open) return <div className="animate-fadeUp">
    <div className="rounded-3xl bg-gradient-to-b from-sun/40 to-pink/15 p-6 text-center">
      <Mascot mood="cheer" size={80} className="mx-auto" />
      <p className="eyebrow mt-2 text-amber-200">The door opens</p><p className="mt-1 font-display text-2xl">A calm space. Soft light. Nothing you have to do.</p>
      <p className="mx-auto mt-2 max-w-md text-slate-200">"You deserved care before you solved anything. Reaching out can happen at your own pace, and one conversation doesn't have to fix everything."</p></div>
    <p className="eyebrow mt-4 text-slate-400">Support you can explore</p>
    <ul className="mt-2 grid gap-2 sm:grid-cols-2">{RESOURCES.filter(r => r.url && r.id !== 'dfl').map(r => <li key={r.id} className="rounded-2xl border-2 bg-snow p-3 text-sm" style={{ borderColor: r.color + '55' }}>
      <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: r.color }}>{r.kind}</p>
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold underline">{r.name} <ExternalLink aria-hidden size={12} /><span className="sr-only"> (opens in new tab)</span></a></li>)}</ul>
    <p className="mt-3 text-xs text-slate-400">In immediate danger, call 999. <Link to="/support" className="underline">Get Support page</Link></p>
    <button className="btn-pink mt-5" onClick={onDone}>Step through the door</button>
  </div>
  const chosen = pick === null ? null : s.opts[pick]
  return <div>
    <div className="flex gap-1.5" aria-label={`Step ${step + 1} of ${PLAN.length}`}>{PLAN.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < step ? 'bg-pink' : i === step ? 'bg-pink/50' : 'bg-white/10'}`} />)}</div>
    <p key={step} className="mt-4 animate-fadeUp font-display text-xl font-semibold">{s.q}</p>
    <ul className="mt-3 space-y-2">{s.opts.map((o, i) => { const on = pick === i
      return <li key={o.t}><button disabled={chosen?.ok} onClick={() => setPick(i)} className={`w-full rounded-2xl border-2 p-3 text-left text-sm font-semibold transition ${on ? (o.ok ? 'border-emerald-400 bg-emerald-500/10' : 'animate-shake border-amber-400 bg-amber-400/10') : chosen?.ok ? 'border-white/10 opacity-40' : 'border-white/10 bg-snow hover:-translate-y-0.5'}`}>{o.t}</button>
        {on && <p className="mt-1.5 animate-fadeUp px-1 text-xs text-slate-300"><b className={o.ok ? 'text-emerald-300' : 'text-amber-300'}>{o.ok ? 'Good step. ' : 'Hmm, think about it. '}</b><Rich text={o.why} /></p>}</li> })}</ul>
    {chosen && !chosen.ok && <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-slate-400"><RotateCcw aria-hidden size={12} /> Pick another option. Mistakes are part of learning here.</p>}
    {chosen?.ok && <button className="btn-pink mt-4" onClick={() => { setPick(null); if (step + 1 < PLAN.length) setStep(step + 1); else setOpen(true) }}>{step + 1 < PLAN.length ? 'Next step' : <><Lock aria-hidden size={15} /> Unlock the door</>}</button>}
  </div>
}
