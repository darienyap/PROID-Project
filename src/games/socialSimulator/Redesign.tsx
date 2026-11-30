import { Ban, Flag, ShieldCheck, Lock, EyeOff, AlertTriangle, ImageOff } from 'lucide-react'
import { PICKS, type Pick5 } from './types'
import { Avatar } from './Phone'

function MiniPhone({ label, picks, after }: { label: string; picks: Set<Pick5>; after: boolean }) {
  const on = (p: Pick5) => after && picks.has(p)
  return (
    <div className="w-full max-w-[300px]">
      <p className={`mb-2 text-center text-xs font-extrabold tracking-widest ${after ? 'text-teal' : 'text-coral'}`}>{label}</p>
      <div className="rounded-[1.8rem] border-[6px] border-slate-700 bg-[#0f1b2e] p-2.5" aria-label={`${label} interface`}>
        <div className="flex flex-wrap gap-1 pb-2 text-[9px] font-bold">
          {on('defaults') ? <><span className="inline-flex items-center gap-0.5 rounded bg-teal/20 px-1.5 py-0.5 text-teal"><Lock aria-hidden size={9} /> Private by default</span><span className="rounded bg-teal/20 px-1.5 py-0.5 text-teal">Requests: followers</span><span className="rounded bg-teal/20 px-1.5 py-0.5 text-teal">Comments: followers</span></>
            : <><span className="rounded bg-coral/20 px-1.5 py-0.5 text-coral">Public by default</span><span className="rounded bg-coral/20 px-1.5 py-0.5 text-coral">Requests: everyone</span></>}
        </div>
        <div className="rounded-xl bg-white/5 p-2.5 text-xs">
          <div className="flex items-center gap-2"><Avatar name="user_88213" color="#64748b" size={28} /><b>user_88213</b><span className="text-[9px] text-slate-400">new account</span></div>
          {on('filters')
            ? <div className="mt-2 rounded-lg border border-teal/40 bg-teal/10 p-2 text-[11px]"><p className="flex items-center gap-1 font-bold text-teal"><EyeOff aria-hidden size={11} /> Likely unwanted message hidden</p><p className="text-slate-300">You can ignore, report or view.</p></div>
            : <p className="mt-2 rounded-lg bg-white/10 px-2 py-1.5">hey cutie 😏 send a pic, don't tell anyone ok?</p>}
        </div>
        {on('repeat')
          ? <div className="mt-2 rounded-lg border border-violet/50 bg-violet/10 p-2 text-[11px]"><p className="flex items-center gap-1 font-bold text-violet"><ShieldCheck aria-hidden size={11} /> Request held for review</p><p className="text-slate-300">This account looks similar to one you blocked. It was not delivered.</p></div>
          : <div className="mt-2 rounded-lg bg-white/5 p-2 text-[11px]"><div className="flex items-center gap-2"><Avatar name="n1ght" color="#7c3aed" size={22} /><b>n1ght.v1b3s_7</b></div><p className="mt-1 rounded bg-white/10 px-2 py-1">its me again 🙂 u blocked me?</p></div>}
        <div className="mt-2 rounded-lg bg-white/5 p-2 text-[11px]">
          {on('reporting')
            ? <div className="flex gap-1"><span className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-coral px-2 py-1.5 font-bold text-ink"><Flag aria-hidden size={11} /> Report</span><span className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-white/15 px-2 py-1.5 font-bold"><Ban aria-hidden size={11} /> Block</span></div>
            : <p className="text-slate-400">Report is 4 taps away: ⋯ › More › Safety › Report</p>}
        </div>
        <div className="mt-2 rounded-lg bg-white/5 p-2 text-[11px]">
          {on('ncii')
            ? <p className="flex items-start gap-1 text-teal"><ImageOff aria-hidden size={12} className="mt-0.5 shrink-0" /> Reported intimate images are blocked from re-sharing. Fast takedown request available.</p>
            : <p className="flex items-start gap-1 text-coral"><AlertTriangle aria-hidden size={12} className="mt-0.5 shrink-0" /> A reported image can be forwarded again until someone removes each copy.</p>}
        </div>
      </div>
    </div>)
}

export default function Redesign({ picks, toggle }: { picks: Set<Pick5>; toggle: (p: Pick5) => void }) {
  return (
    <div>
      <p className="eyebrow text-teal">Stage 6 · Redesign the platform</p>
      <h2 className="h-display mt-1 text-2xl sm:text-3xl">IF YOU COULD MAKE THIS PLATFORM SAFER, WHAT WOULD YOU CHANGE?</h2>
      <p className="mt-1 text-sm text-slate-300">Pick up to three improvements. Watch the right-hand phone change. Choosing is the point, so there are no wrong answers.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {PICKS.map(p => { const sel = picks.has(p.id); const full = !sel && picks.size >= 3
          return <button key={p.id} role="checkbox" aria-checked={sel} disabled={full} onClick={() => toggle(p.id)}
            className={`rounded-xl border p-3 text-left transition disabled:opacity-40 ${sel ? 'border-teal bg-teal/15' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
            <span className="flex items-center justify-between gap-2 text-sm font-bold">{p.label}<span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[11px] ${sel ? 'border-teal bg-teal text-ink' : 'border-white/30'}`}>{sel ? '✓' : ''}</span></span>
            <span className="mt-1 block text-xs text-slate-300">{p.blurb}</span></button> })}
      </div>
      <p className="mt-2 text-xs text-slate-400">{picks.size} of 3 selected</p>
      <div className="mt-5 grid justify-items-center gap-6 md:grid-cols-2"><MiniPhone label="BEFORE" picks={picks} after={false} /><MiniPhone label="AFTER · YOUR REDESIGN" picks={picks} after /></div>
    </div>)
}
