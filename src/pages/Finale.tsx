import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { actionById, type ActionId } from '../data/actions'
import { CHAPTERS, ORDER } from '../data/chapters'
import { useProgress } from '../hooks/useProgress'
import Mascot from '../components/Mascot'
import Rich from '../components/Rich'

/**
 * The finale: a brand-new case (Mei, not Ari) that needs all four skills, one scene each.
 * It checks transfer: can the player apply each IMDA action to a situation they haven't seen?
 * First-try results are saved locally and shown back in Wrapped.
 */
interface Opt { t: string; ok: boolean; why: string }
const SCENES: Record<ActionId, { scene: string; from: string; msg: string; ask: string; opts: Opt[] }> = {
  boundaries: { scene: 'A few weeks later, Mei shows you her phone.', from: 'unknown_acc_88', msg: 'ur cute. send a pic? don\'t tell ur friends ok 😉', ask: 'What should Mei do?', opts: [
    { t: 'Reply "no thanks" and keep chatting', ok: false, why: 'Secrecy plus a pic request is a **red flag**. Chatting on gives them more chances.' },
    { t: 'Block, report the account, and hide message requests', ok: true, why: '**Use the app\'s own tools.** Block, report, then tighten who can message her.' },
    { t: 'Ignore it but leave requests open', ok: false, why: 'Better than replying, but **open requests let the next stranger in**.' },
  ] },
  think: { scene: 'A week later, a screenshot of Mei\'s old post lands in your group chat.', from: 'Group chat', msg: 'LOL look what mei posted in sec 3 😂 fwd fwd', ask: 'What do you do?', opts: [
    { t: 'React 😂 so it\'s not awkward', ok: false, why: 'Laughing **tells everyone it\'s fine**, and it keeps spreading.' },
    { t: 'Forward it to show it\'s "harmless"', ok: false, why: 'Every forward **multiplies the harm**, even "harmless" ones.' },
    { t: '"not cool, she didn\'t say we could share this. pls delete"', ok: true, why: '**Calm and clear.** One voice gives others permission to stop.' },
  ] },
  report: { scene: 'Someone posts an edited, sexualised version of Mei\'s photo on a page.', from: 'Mei', msg: 'it\'s on a page now. reporting won\'t do anything right?', ask: 'What do you tell Mei?', opts: [
    { t: '"Screenshot the link + account, report it on the app. If it stays up, there are other routes."', ok: true, why: '**Receipts first, then report**, and a stalled report isn\'t the end.' },
    { t: '"Post about it so everyone knows it\'s fake"', ok: false, why: 'Callouts can **spread the image further**.' },
    { t: '"Ya, platforms never do anything"', ok: false, why: 'Reporting is **uneven but real**, and some harms can go to the Online Safety Commission.' },
  ] },
  support: { scene: 'Late that night, Mei texts you.', from: 'Mei', msg: 'i feel so stupid. it\'s my fault for posting that pic', ask: 'What do you send?', opts: [
    { t: '"Ya you should be more careful next time"', ok: false, why: 'That **puts the blame on Mei**, which makes people stop reaching out.' },
    { t: '"It\'s not your fault. I\'m here. Want me to help you look at options tmr?"', ok: true, why: '**Believe, don\'t blame, offer help at her pace.**' },
    { t: '"Just delete your account lol"', ok: false, why: 'It **dismisses** how she feels, and she didn\'t do anything wrong.' },
  ] },
}

export default function Finale() {
  const { p, allDone, patch } = useProgress()
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [miss, setMiss] = useState(false) // missed once on this step
  const [first, setFirst] = useState<Partial<Record<ActionId, boolean>>>({})
  if (!allDone) return <Navigate to="/dashboard" replace />
  const done = step >= ORDER.length
  const id = ORDER[Math.min(step, ORDER.length - 1)], s = SCENES[id], a = actionById(id), c = CHAPTERS[id]
  const chosen = pick === null ? null : s.opts[pick]
  const choose = (i: number) => {
    if (chosen?.ok) return
    setPick(i)
    if (s.opts[i].ok) { setFirst(f => ({ ...f, [id]: !miss })) } else setMiss(true)
  }
  const next = () => {
    setPick(null); setMiss(false); const n = step + 1; setStep(n)
    if (n >= ORDER.length) patch(x => ({ ...x, finale: { ...first } }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const score = ORDER.filter(x => first[x]).length

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow text-pink">Finale · Ari's story is done. Now it's your turn.</p>
      <h1 className="h-display mt-1 text-4xl sm:text-5xl">Mei's turn</h1>
      <p className="mt-2 text-slate-300">Remember Mei, who warned Ari about the photo? Now it’s happening to her. Use everything you learned, one skill at a time.</p>
      {/* four skills */}
      <div className="mt-5 grid grid-cols-4 gap-2">{ORDER.map((x, i) => { const ax = actionById(x)
        return <div key={x} className={`rounded-2xl border-2 p-2 text-center transition ${i < step ? 'border-emerald-400/50 bg-emerald-500/10' : i === step && !done ? 'bg-snow shadow-md' : 'border-white/10 opacity-60'}`} style={i === step && !done ? { borderColor: ax.hex } : undefined}>
          <p className="text-[10px] font-extrabold uppercase tracking-widest" style={{ color: ax.hex }}>{ax.short}</p>
          <p className="mt-0.5 text-xs font-bold">{i < step ? (first[x] ? '✓ first try' : '✓ done') : i === step && !done ? 'Now' : ''}</p></div> })}</div>

      {!done ? <div key={step} className="glass mt-5 animate-fadeUp p-5 sm:p-7">
        <p className="text-xs font-bold text-slate-400">Skill {step + 1} of 4 · <span style={{ color: a.hex }}>{a.name}</span> · Barrier: {c.barrier}</p>
        <p className="mt-3 text-lg">{s.scene}</p>
        <div className="mt-3 rounded-2xl bg-white/5 p-3"><p className="text-xs font-bold text-slate-400">{s.from}</p><p className="mt-1 w-fit rounded-2xl rounded-tl-sm bg-snow px-3 py-2 shadow-sm">{s.msg}</p></div>
        <p className="mt-4 font-display text-xl font-bold">{s.ask}</p>
        <div className="mt-2 space-y-2">{s.opts.map((o, i) => { const on = pick === i
          return <button key={i} onClick={() => choose(i)} disabled={chosen?.ok && !on}
            className={`w-full rounded-2xl border-2 p-3 text-left text-sm font-semibold transition ${on ? (o.ok ? 'border-emerald-400 bg-emerald-500/10' : 'animate-shake border-amber-400 bg-amber-400/10') : chosen?.ok ? 'border-white/10 opacity-40' : 'border-white/10 bg-snow hover:-translate-y-0.5'}`}>{o.t}</button> })}</div>
        {chosen && <div className={`mt-3 flex animate-pop items-center justify-between gap-3 rounded-2xl p-3 text-sm ${chosen.ok ? 'bg-emerald-500/10' : 'bg-amber-400/10'}`}>
          <p><b className={chosen.ok ? 'text-emerald-300' : 'text-amber-300'}>{chosen.ok ? 'Yes. ' : 'Try again. '}</b><Rich text={chosen.why} /></p>
          {chosen.ok && <button className="btn-pink !min-h-[40px] shrink-0 !py-2" onClick={next}>{step + 1 < ORDER.length ? 'Next' : 'Finish'} <ArrowRight aria-hidden size={15} /></button>}
        </div>}
      </div>
      : <div className="glass mt-5 animate-fadeUp p-6 text-center sm:p-8">
        <Mascot mood="cheer" size={100} className="mx-auto" />
        <p className="h-display mt-2 text-4xl">{score}/4 first try</p>
        <p className="mt-1 text-slate-300">{score === 4 ? 'You handled every barrier on a brand-new case. That\'s real skill.' : 'You got through all four. Every "try again" is how this sticks.'}</p>
        <div className="mt-4 grid gap-2 text-left sm:grid-cols-2">{ORDER.map(x => <div key={x} className="flex items-start gap-2 rounded-2xl bg-white/5 p-3 text-sm">
          <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${first[x] ? 'bg-emerald-400' : 'bg-amber-400'} text-snow`}><Check aria-hidden size={12} strokeWidth={3} /></span>
          <span><b>{CHAPTERS[x].barrier}</b><span className="block text-xs text-slate-400">{first[x] ? 'Beaten on the first try' : 'Beaten after a retry'}</span></span></div>)}</div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/journey-complete" className="btn-primary">See how it all ends <ArrowRight aria-hidden size={16} /></Link>
          <button className="btn-ghost" onClick={() => { setStep(0); setFirst({}); setPick(null); setMiss(false) }}><RotateCcw aria-hidden size={14} /> Replay finale</button>
        </div>
        {p.finale && <p className="mt-3 text-xs text-slate-400">Saved on this device for your Wrapped.</p>}
      </div>}
    </div>
  )
}
