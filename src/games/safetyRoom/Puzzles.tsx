import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, RotateCcw, ExternalLink, Lock, Heart, CloudOff, Users, MessageCircle } from 'lucide-react'
import { FRAGMENTS, MIRROR, NEEDS, SOURCES, JAMIE_1, JAMIE_2, type Choice } from '../../data/conversationBranches'
import { RESOURCES } from '../../data/safetyResources'
import Rich from '../../components/Rich'

const PINK = '#D677A8'
export const PIECES = [
  { n:1, label:'Courage to Reach Out', Icon: Heart }, { n:2, label:'Freedom From Self-Blame', Icon: CloudOff },
  { n:3, label:'Trusted Support', Icon: Users }, { n:4, label:'Non-Judgemental Communication', Icon: MessageCircle },
]
interface Done { onSolve: () => void; solved: boolean }
const Skip = ({ onSkip, solved }: { onSkip: () => void; solved: boolean }) => solved ? null :
  <button className="mt-4 text-xs text-slate-400 underline" onClick={onSkip}>Skip this puzzle and take the piece. You don't have to solve anything to deserve support.</button>
const Takeaway = ({ children }: { children: React.ReactNode }) => <p className="mt-4 animate-fadeUp rounded-xl border border-pink/40 bg-pink/10 p-3 text-sm" aria-live="polite"><b className="text-pink">Learning takeaway: </b>{children}</p>

/* 1 · Smartphone */
export function MessagePuzzle({ onSolve, solved }: Done) {
  const [chosen, setChosen] = useState<string[]>([])
  const [msg, setMsg] = useState<string | null>(null)
  const items = chosen.map(id => FRAGMENTS.find(f => f.id === id)!)
  const bad = items.find(f => f.kind === 'bad')
  const hasOpen = items.some(f => f.kind === 'open' || f.kind === 'need')
  const hasCtx = items.some(f => f.kind === 'context' || f.kind === 'need')
  const ok = items.length >= 2 && hasOpen && hasCtx && !bad
  const toggle = (id: string) => { setMsg(null); setChosen(c => c.includes(id) ? c.filter(x => x !== id) : c.length < 4 ? [...c, id] : c) }
  const send = () => { if (ok) { setMsg('ok'); onSolve() } else setMsg('retry') }
  return <div>
    <div className="rounded-2xl border border-white/10 bg-black/30 p-3 text-sm"><p className="eyebrow text-slate-400">Unsent drafts on Ari's phone</p>
      <ul className="mt-1 space-y-1 text-slate-400">{['"Can I talk to you about something?"', '"I\'m scared you\'ll judge me."', '"Something happened online..."'].map(t => <li key={t} className="italic">{t} <span className="text-[10px] not-italic">· not sent</span></li>)}</ul></div>
    <p className="mt-3 text-sm text-slate-200">Build a first message to someone Ari trusts. Tap fragments to add (up to four), tap again to remove. Many combinations work.</p>
    <div className="mt-2 grid gap-2 sm:grid-cols-2">{FRAGMENTS.map(f => { const on = chosen.includes(f.id)
      return <button key={f.id} aria-pressed={on} onClick={() => toggle(f.id)} className={`rounded-xl border p-2.5 text-left text-sm transition ${on ? 'border-pink bg-pink/20' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>{f.text}</button> })}</div>
    <div className="mt-3 min-h-[64px] rounded-2xl border border-pink/40 bg-ink/60 p-3" aria-live="polite"><p className="text-[10px] font-bold uppercase tracking-widest text-pink">Your message</p>
      {items.length ? <p className="mt-1 text-sm">{items.map(i => i.text).join(' ')}</p> : <p className="mt-1 text-sm text-slate-500">Nothing yet…</p>}</div>
    {bad && <p className="mt-2 rounded-lg bg-amber-400/10 p-2 text-xs text-amber-200"><Rich text={bad.why ?? ''} /></p>}
    {msg === 'retry' && !bad && <p className="mt-2 rounded-lg bg-white/5 p-2 text-xs text-slate-300">Almost. A good first message usually asks for a chat <i>and</i> says what you need, like privacy or someone to listen.</p>}
    <div className="mt-3 flex gap-2"><button className="btn-pink" onClick={send} disabled={solved || items.length === 0}>Send to Jamie</button><button className="btn-ghost" onClick={() => { setChosen([]); setMsg(null) }}><RotateCcw aria-hidden size={14} /> Clear</button></div>
    {(msg === 'ok' || solved) && <div className="mt-4 animate-fadeUp rounded-2xl border border-white/10 bg-black/30 p-3 text-sm"><p className="eyebrow text-slate-400">Conversation preview (fictional)</p>
      <p className="mt-2 ml-auto w-fit max-w-[85%] rounded-2xl bg-pink px-3 py-2 text-ink">{items.length ? items.map(i => i.text).join(' ') : 'Hey, can I talk to you about something? Could we talk somewhere private?'}</p>
      <p className="mt-2 w-fit max-w-[85%] rounded-2xl bg-white/10 px-3 py-2">Of course. Thank you for telling me. Where would feel comfortable?</p></div>}
    {(msg === 'ok' || solved) && <Takeaway>Seeking support doesn't require explaining everything at once. Starting with a simple request for a private conversation can be a manageable first step.</Takeaway>}
    <Skip solved={solved} onSkip={onSolve} />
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
    <div key={i} className="mt-3 animate-fadeUp rounded-2xl border border-pink/40 bg-gradient-to-b from-[#3b3668] to-[#2b2b55] p-4"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Thought {i + 1} of {MIRROR.length}</p><p className="mt-1 font-display text-xl italic">"{MIRROR[i].q}"</p></div>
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

/* 3 · Noticeboard */
export function TrustMap({ onSolve, solved }: Done) {
  const [links, setLinks] = useState<Record<string, string[]>>({})
  const toggle = (need: string, src: string) => setLinks(l => { const cur = l[need] ?? []; return { ...l, [need]: cur.includes(src) ? cur.filter(x => x !== src) : [...cur, src] } })
  const reasonable = (id: string) => (links[id] ?? []).some(s => NEEDS.find(n => n.id === id)!.good.includes(s))
  const all = NEEDS.every(n => reasonable(n.id))
  const [fin, setFin] = useState(false)
  return <div>
    <p className="text-sm text-slate-200">Ari finds notes on the board. For each need, connect it to people or services who could help. There's more than one good path, so pick as many as make sense.</p>
    <div className="mt-3 space-y-3">{NEEDS.map(n => <div key={n.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <p className="font-semibold">"{n.text}"</p>
      <div className="mt-2 flex flex-wrap gap-1.5">{SOURCES.map(s => { const on = (links[n.id] ?? []).includes(s.id); const good = n.good.includes(s.id)
        return <button key={s.id} aria-pressed={on} onClick={() => toggle(n.id, s.id)} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${on ? (good ? 'border-teal bg-teal/20' : 'border-amber-400 bg-amber-400/15') : 'border-white/20 hover:bg-white/10'}`}>{s.label}</button> })}</div>
      {(links[n.id] ?? []).length > 0 && <ul className="mt-2 space-y-1 text-xs text-slate-300">{(links[n.id] ?? []).map(sid => { const good = n.good.includes(sid); const s = SOURCES.find(x => x.id === sid)!
        const verdict = good ? 'A reasonable pathway.' : n.soft.includes(sid) ? 'Can help a little, but there may be better choices.' : 'May not be the best fit for this need.'
        return <li key={sid}>{good ? '✓' : '→'} <b>{s.label}:</b> <span className={good ? 'text-teal' : 'text-amber-300'}>{verdict}</span>{n.why[sid] ? <> <Rich text={n.why[sid]} /></> : ''}</li> })}</ul>}
    </div>)}</div>
    <button className="btn-pink mt-4" disabled={!all || solved} onClick={() => { setFin(true); onSolve() }}>{all ? 'Reveal the clue' : 'Connect each need to at least one good source'}</button>
    {(fin || solved) && <><p className="mt-4 animate-pop rounded-xl bg-pink/15 p-3 text-center font-semibold">A clue is revealed behind the notes: "Trusted Support."</p><Takeaway>Support can take different forms. Friends, family, school staff and professional services each help in different ways, and you can start with whoever feels safest.</Takeaway></>}
    <Skip solved={solved || fin} onSkip={() => { setFin(true); onSolve() }} />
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
export function Drawer({ onSolve, solved }: Done) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const items = [
    { t:'Folded note: "You don\'t need to be sure it counts."', b:'You don\'t have to be certain what happened is serious enough before reaching out. If it bothers you, it matters.' },
    { t:'Sticky note: "Platforms have report buttons."', b:'Many platforms let you report messages, posts and accounts. It is often the first official step for harassment, though outcomes are not guaranteed.' },
    { t:'Leaflet: Singapore support', b:'SHECARES and AWARE SACC offer support. The Online Safety Commission can act on some online harms. The police handle suspected crimes. If someone is in immediate danger, call 999.' },
    { t:'Card: "Under 18?"', b:'Tell a trusted adult, a teacher or a school counsellor. You are not in trouble for asking for help.' },
  ]
  const toggle = (i: number) => { setOpen(o => { const n = new Set(o); if (n.has(i)) n.delete(i); else n.add(i); if (n.size >= 3) onSolve(); return n }) }
  return <div><p className="text-sm text-slate-200">Ari keeps a few things in the drawer. Open at least three.</p>
    <ul className="mt-3 space-y-2">{items.map((it, i) => <li key={it.t} className="rounded-xl border border-white/10 bg-white/5"><button className="w-full p-3 text-left text-sm font-semibold" aria-expanded={open.has(i)} onClick={() => toggle(i)}>{it.t}</button>{open.has(i) && <p className="border-t border-white/10 p-3 text-sm text-slate-300 animate-fadeUp">{it.b}</p>}</li>)}</ul>
    <Link to="/support" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-pink underline">Open the full Get Support page <ExternalLink aria-hidden size={13} /></Link>
    {(solved || open.size >= 3) && <p className="mt-3 text-xs text-teal">Clues gathered: this adds to Ari's diary.</p>}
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
