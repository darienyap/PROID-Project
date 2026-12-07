import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, Bot, RotateCcw, ExternalLink, ChevronRight, Check, Search, Compass, Route, FileSearch, ScanLine, LifeBuoy, ArrowRight, X, Heart, Camera } from 'lucide-react'
import Mascot from '../../components/Mascot'
import Rich, { REPORT_KEYS } from '../../components/Rich'
import { RES_ICON, KIND_ICON, CASE_STYLE, NAV_ICON, TOPIC_ICON, OUTCOME_ICON, iconFor } from './icons'
import GameHeader from '../../components/GameHeader'
import Takedown from './Takedown'
import CompletionScreen from '../../components/CompletionScreen'
import { CASES, TOPICS, OUTCOMES, NAVIGATOR, type Case, type TopicId } from '../../data/reportingCases'
import { RESOURCES, DIFFS } from '../../data/safetyResources'
import { SAMPLES, scan, type ScanResult } from '../../utils/detection'
import { useProgress } from '../../hooks/useProgress'
import { usePersistedState } from '../../hooks/usePersistedState'

type Tab = 'case' | 'chat' | 'navigator' | 'journey' | 'outcomes' | 'scanner'
interface Msg { from: 'bot' | 'me'; text: string; topic?: TopicId; part?: 'lead' | 'body' }
const res = (id: string) => RESOURCES.find(r => r.id === id)!

export default function SafetyGuard() {
  const { p, patch, complete } = useProgress()
  const [tab, setTab] = usePersistedState<Tab>('guard.tab2', 'case')
  const [kaseId, setKaseId] = usePersistedState<string | null>('guard.case', null)
  const kase = CASES.find(c => c.id === kaseId) ?? null
  const setKase = (c: Case | null) => setKaseId(c?.id ?? null)
  const [msgs, setMsgs] = usePersistedState<Msg[]>('guard.msgs', [])
  const [explored, setExplored] = usePersistedState<Set<TopicId>>('guard.explored', new Set())
  const [stage, setStage] = usePersistedState('guard.stage', 1)
  const [visited, setVisited] = usePersistedState<Set<number>>('guard.visited', new Set([1]))
  const [harmPick, setHarmPick] = usePersistedState<number | null>('guard.harmPick', null)
  const [infoSel, setInfoSel] = usePersistedState<Set<number>>('guard.infoSel', new Set())
  const [infoChecked, setInfoChecked] = usePersistedState('guard.infoChecked', false)
  const [channelsSeen, setChannelsSeen] = usePersistedState<Set<string>>('guard.channelsSeen', new Set())
  const [submitted, setSubmitted] = usePersistedState('guard.submitted', false)
  const [outSeen, setOutSeen] = usePersistedState<Set<string>>('guard.outSeen', new Set())
  const [finished, setFinished] = usePersistedState('guard.finished', false)
  // Chapter 3's main mission: the Takedown case file
  const [takedown, setTakedown] = usePersistedState('guard.takedown', false)
  const [showCases, setShowCases] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const [typing, setTyping] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [msgs, typing])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
  const stopTyping = () => { timers.current.forEach(window.clearTimeout); timers.current = []; setTyping(false) }
  /** Safety Guard "types", then sends each part as its own bubble, like a real chat. */
  const botSay = (parts: Msg[]) => {
    setTyping(true); let at = 0
    parts.forEach((m, k) => {
      at += k === 0 ? 700 : 1000
      timers.current.push(window.setTimeout(() => { setMsgs(x => [...x, m]); if (k === parts.length - 1) setTyping(false) }, at))
    })
  }

  const reset = () => { stopTyping(); setTakedown(false); setTab('case'); setKase(null); setMsgs([]); setExplored(new Set()); setStage(1); setVisited(new Set([1])); setHarmPick(null); setInfoSel(new Set()); setInfoChecked(false); setChannelsSeen(new Set()); setSubmitted(false); setOutSeen(new Set()); setFinished(false); setShowCases(false) }
  const pickCase = (c: Case) => {
    reset(); setKase(c); setShowCases(false)
    setMsgs([{ from: 'me', text: c.title }])
    botSay([{ from: 'bot', text: c.opener }, { from: 'bot', text: 'What would you like to understand first? Pick a question below 👇' }])
  }
  const ask = (t: TopicId) => {
    if (!kase || typing) return
    const label = TOPICS.find(x => x.id === t)!.label
    const d = kase.topics[t]
    setExplored(e => new Set(e).add(t))
    setMsgs(m => [...m, { from: 'me', text: label }])
    botSay([{ from: 'bot', text: '', topic: t, part: 'lead' }, ...(d.steps || d.bullets || d.note ? [{ from: 'bot' as const, text: '', topic: t, part: 'body' as const }] : [])])
  }
  const goStage = (n: number) => { setStage(n); setVisited(v => new Set(v).add(n)) }
  const journeyReady = visited.size >= 5 && submitted && outSeen.size >= 1
  const finish = () => {
    if (!kase) return
    patch(s => ({ ...s, optional: { ...s.optional, cases: s.optional.cases.includes(kase.id) ? s.optional.cases : [...s.optional.cases, kase.id] } }))
    complete('report'); setFinished(true)
  }
  const progressPct = kase ? Math.round(((explored.size / 5) * 0.4 + (visited.size / 5) * 0.4 + (submitted ? 0.1 : 0) + (finished ? 0.1 : 0)) * 100) : 0

  if (takedown) return (
    <div><GameHeader id="report" title="Safety Guard AI" tagline="Your interactive online sexual harm guide." pip={false} />
      <div className="px-4 py-8"><CompletionScreen id="report" title="CASE CLOSED" unlocked="REPORTING READY" onReplay={reset} replayLabel="Replay the case" /></div></div>)

  if (finished && kase) return (
    <div><GameHeader id="report" title="Safety Guard AI" tagline="Your interactive online sexual harm guide." pip={false} />
      <div className="px-4 py-8"><CompletionScreen id="report" title="YOU'VE EXPLORED YOUR REPORTING OPTIONS" unlocked="REPORTING READY" onReplay={reset} replayLabel="EXPLORE ANOTHER CASE" ctaLabel="CONTINUE MY DIGITAL SHIELD JOURNEY"
        extra={<div className="grid gap-3 text-sm sm:grid-cols-2">
          <Box t="Harm category explored">{kase.harm}</Box>
          <Box t="Relevant reporting channels">{kase.channels.map(id => res(id).name).join(' · ')}</Box>
          <Box t="Possible outcomes">{OUTCOMES.map(o => o.title).join(' · ')}. None is guaranteed.</Box>
          <Box t="Follow-up options"><ul className="list-disc pl-4">{kase.followUps.slice(0, 3).map(f => <li key={f}>{f}</li>)}</ul></Box>
          <div className="sm:col-span-2"><Box t="Support resources">SHECARES and AWARE SACC offer support. <Link to="/support" className="underline">Open the Get Support page</Link>. This prototype does not submit reports.</Box></div></div>} /></div></div>)

  const tabs: [Tab, string, typeof Bot][] = [['case', 'Case file: Takedown', FolderOpen], ['chat', 'Guide chat', Bot], ['navigator', 'Reporting navigator', Compass], ['journey', 'Reporting journey', Route], ['outcomes', 'Outcome explorer', FileSearch], ['scanner', 'Message scanner', ScanLine]]
  return (
    <div>
      <GameHeader id="report" title="Safety Guard AI" tagline="Your interactive online sexual harm guide." pip={false} />
      <div className="mx-auto mt-6 max-w-6xl px-4">
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Safety Guard sections">
          {tabs.map(([id, l, Icon]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold transition ${tab === id ? 'border-coral bg-coral text-ink' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}><Icon aria-hidden size={15} /> {l}</button>)}
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className={`glass self-start p-4 sm:p-6 ${tab === 'chat' ? 'min-h-[520px]' : ''}`} aria-label="Safety Guard main panel">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 sm:-mt-2">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-coral text-snow"><Bot aria-hidden size={20} /></span><div><p className="font-display font-bold leading-tight">SAFETY GUARD</p><p className="text-[11px] font-semibold text-coral">Simulated AI-Style Educational Assistant</p></div></div>
              <p className="max-w-xs text-[11px] text-slate-400">Rule-based prototype. It cannot identify people, predict outcomes or read your real conversations, and it does not submit reports.</p>
            </div>

            <div key={tab} className="animate-fadeUp">
            {tab === 'case' && <Takedown onDone={() => { complete('report'); setTakedown(true); window.scrollTo(0, 0) }} />}
            {tab === 'chat' && <>
              {!kase && msgs.length === 0 && <div className="animate-fadeUp">
                <div className="flex items-start gap-3"><Mascot mood="wave" size={44} className="shrink-0" />
                  <div className="rounded-2xl rounded-tl-sm bg-white/10 p-4"><p className="font-bold text-white">Hey, it's Pip on Safety Guard 👋</p><p className="mt-1 text-slate-100">Not sure what to do about an online sexual harm situation? Explore a fictional case to understand your options, reporting channels and possible next steps.</p></div></div>
                {!showCases ? <><div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button className="btn-coral" onClick={() => setShowCases(true)}><Search aria-hidden size={16} /> EXPLORE A CASE</button>
                  <button className="btn-ghost" onClick={() => setTab('navigator')}><Compass aria-hidden size={16} /> UNDERSTAND REPORTING OPTIONS</button>
                  <button className="btn-ghost" onClick={() => setTab('outcomes')}><FileSearch aria-hidden size={16} /> WHAT HAPPENS AFTER REPORTING?</button>
                  <Link className="btn-ghost" to="/support"><LifeBuoy aria-hidden size={16} /> GET SUPPORT IN SINGAPORE</Link></div>
                  <div className="mt-6"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Or jump straight into a fictional case</p>
                    <div className="grid gap-2 sm:grid-cols-2">{CASES.map((c, i) => <CaseCard key={c.id} c={c} i={i} onPick={pickCase} done={p.optional.cases.includes(c.id)} />)}</div></div>
                  <div className="mt-6"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Good to know</p>
                    <div className="grid gap-2 sm:grid-cols-3">{([
                      [Heart, '#F06BB0', 'It is not your fault', 'Whatever happened, the person causing harm is responsible, not you.'],
                      [Camera, '#12B3A4', 'Save evidence first', 'Screenshot messages, usernames and links before you block or delete.'],
                      [LifeBuoy, '#8B5CF6', 'You can get support anytime', 'Talking to someone is an option whether or not you report.'],
                    ] as const).map(([Icon, col, t, d], i) => <div key={t} className="animate-fadeUp rounded-xl bg-black/25 p-3 text-xs" style={{ animationDelay: `${300 + i * 80}ms` }}>
                      <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: col + '26', color: col }}><Icon aria-hidden size={16} /></span>
                      <p className="mt-2 font-bold text-slate-100">{t}</p><p className="mt-1 text-slate-300">{d}</p></div>)}</div></div></>
                  : <div className="mt-4 animate-fadeUp"><p className="mb-2 text-sm font-semibold">Choose a fictional case (all non-explicit):</p><div className="grid gap-2 sm:grid-cols-2">{CASES.map((c, i) => <CaseCard key={c.id} c={c} i={i} onPick={pickCase} done={p.optional.cases.includes(c.id)} />)}</div></div>}
              </div>}
              {msgs.length > 0 && kase && <div className="space-y-3" aria-live="polite">
                {msgs.map((m, i) => { const first = msgs[i - 1]?.from !== m.from
                  return m.from === 'me'
                  ? <div key={i} className="ml-auto w-fit max-w-[85%] origin-bottom-right animate-pop rounded-2xl rounded-tr-sm bg-coral px-4 py-2 text-sm font-semibold text-ink">{m.text}</div>
                  : <div key={i} className={`flex max-w-[95%] origin-bottom-left animate-pop items-start gap-2.5 ${first ? '' : '!mt-1.5'}`}>
                    {first ? <Mascot mood="happy" size={32} still className="mt-1 shrink-0" /> : <span aria-hidden className="w-8 shrink-0" />}
                    <div className={`w-fit min-w-0 rounded-2xl bg-white/10 px-4 py-3 text-sm ${first ? 'rounded-tl-sm' : ''}`}>
                      {m.topic && m.part === 'lead' ? <p className="font-semibold"><Rich text={kase.topics[m.topic].lead} keys={REPORT_KEYS} /></p>
                        : m.topic ? <TopicBody c={kase} t={m.topic} /> : <p>{m.text}</p>}</div></div> })}
                {typing && <div className="!mt-1.5 flex items-center gap-2.5"><span aria-hidden className="w-8 shrink-0" />
                  <p className="flex w-fit origin-bottom-left animate-pop items-center gap-1 rounded-2xl bg-white/10 px-4 py-3.5" aria-label="Safety Guard is typing">{[0, 150, 300].map(d => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300" style={{ animationDelay: `${d}ms` }} />)}</p></div>}
                <div ref={endRef} />
                <div className="rounded-xl border border-white/10 p-3"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">Ask next</p>
                  <div className="flex flex-wrap gap-2">{TOPICS.map(t => { const TIcon = iconFor(TOPIC_ICON, t.id)
                    return <button key={t.id} onClick={() => ask(t.id)} disabled={typing} className={`inline-flex disabled:opacity-50 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition ${explored.has(t.id) ? 'border-teal/60 bg-teal/10 text-teal' : 'border-coral/60 hover:bg-coral/15'}`}>{explored.has(t.id) ? <Check aria-hidden size={13} /> : <TIcon aria-hidden size={13} className="text-coral" />}{t.label}</button> })}</div>
                  <div className="mt-3 flex flex-wrap gap-2"><button className="btn-coral !min-h-[40px] !py-2" onClick={() => setTab('journey')}>Start the reporting journey <ChevronRight aria-hidden size={15} /></button><button className="btn-ghost !min-h-[40px] !py-2" onClick={() => setShowCases(true)}>Switch case</button></div>
                  {showCases && <div className="mt-3 grid gap-2 sm:grid-cols-2">{CASES.map(c => { const s = CASE_STYLE[c.id]; const CIcon = s?.Icon ?? Search
                    return <button key={c.id} onClick={() => pickCase(c)} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 p-2 text-left text-xs font-bold hover:bg-white/10"><CIcon aria-hidden size={15} style={{ color: s?.color }} />{c.title}</button> })}</div>}
                </div></div>}
            </>}

            {tab === 'navigator' && <Navigator />}
            {tab === 'journey' && (!kase ? <PickFirst onPick={pickCase} goChat={() => setTab('chat')} /> :
              <Journey c={kase} stage={stage} goStage={goStage} visited={visited} harmPick={harmPick} setHarmPick={setHarmPick} infoSel={infoSel} setInfoSel={setInfoSel} infoChecked={infoChecked} setInfoChecked={setInfoChecked}
                channelsSeen={channelsSeen} setChannelsSeen={setChannelsSeen} submitted={submitted} setSubmitted={setSubmitted} outSeen={outSeen} setOutSeen={setOutSeen} ready={journeyReady} finish={finish} />)}
            {tab === 'outcomes' && <Outcomes c={kase} seen={outSeen} setSeen={setOutSeen} />}
            {tab === 'scanner' && <Scanner onSupport={() => setTab('navigator')} onScan={() => patch(s => ({ ...s, optional: { ...s.optional, scanner: s.optional.scanner + 1 } }))} />}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="glass p-4"><p className="eyebrow text-coral">Simulated case progress</p>
              {kase ? <><p className="mt-1 text-sm font-semibold">{kase.title}</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Case progress"><div className="h-full rounded-full bg-coral transition-all" style={{ width: `${progressPct}%` }} /></div>
                <ul className="mt-3 space-y-1 text-xs text-slate-300"><li>Questions explored: {explored.size}/5</li><li>Journey stages visited: {visited.size}/5</li><li>Report simulated: {submitted ? 'yes' : 'not yet'}</li></ul>
                {p.optional.cases.includes(kase.id) && <p className="mt-2 text-[11px] text-teal">You've completed this case before.</p>}</>
                : <p className="mt-1 text-sm text-slate-300">Choose a case to begin.</p>}
              <button className="btn-ghost mt-3 w-full !min-h-[40px] text-sm" onClick={reset}><RotateCcw aria-hidden size={14} /> Reset session</button></div>
            <div className="glass p-4"><p className="eyebrow text-slate-400">Resources</p>
              <ul className="mt-2 space-y-2.5 text-sm">{RESOURCES.filter(r => r.url).map(r => { const RIcon = iconFor(RES_ICON, r.id)
                return <li key={r.id} className="flex gap-2.5"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: r.color + '26', color: r.color }}><RIcon aria-hidden size={16} /></span>
                  <span className="min-w-0"><a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: r.color }}>{r.name} <ExternalLink aria-hidden size={12} /><span className="sr-only"> (opens in new tab)</span></a><br /><span className="text-[11px] text-slate-400">{r.kind}</span></span></li> })}</ul>
              <Link to="/support" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-coral">Full support page <ArrowRight aria-hidden size={14} /></Link></div>
          </aside>
        </div>
      </div>
    </div>
  )
}

const Box = ({ t, children }: { t: string; children: React.ReactNode }) => <div className="rounded-xl bg-white/5 p-3"><p className="eyebrow text-coral">{t}</p><div className="mt-1 text-slate-200">{children}</div></div>

function TopicBody({ c, t }: { c: Case; t: TopicId }) {
  const [open, setOpen] = useState<number | null>(null)
  const [more, setMore] = useState(false)
  const d = c.topics[t]
  // Short view: first 3 bullets, first sentence of each. Full text and notes sit behind "Tell me more".
  const short = (b: string) => b.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? b
  const bullets = d.bullets ?? []
  const hasMore = bullets.length > 3 || bullets.some(b => short(b) !== b) || !!d.note
  return <div className="space-y-2">
    {d.steps && <p className="text-xs text-slate-400">Tap a step to see why it helps.</p>}
    {d.steps && <div className="space-y-1.5">{d.steps.map((s, i) => <div key={s.label} className="rounded-lg border border-white/10 bg-black/20"><button className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{s.label}<ChevronRight aria-hidden size={14} className={`shrink-0 transition ${open === i ? 'rotate-90' : ''}`} /></button>{open === i && <p className="border-t border-white/10 px-3 py-2 text-xs text-slate-300 animate-fadeUp"><Rich text={s.why} keys={REPORT_KEYS} /></p>}</div>)}</div>}
    {bullets.length > 0 && <ul className="space-y-1.5 text-slate-200">{(more ? bullets : bullets.slice(0, 3)).map(b => <li key={b} className="flex gap-2"><ChevronRight aria-hidden size={14} className="mt-0.5 shrink-0 text-coral" /><span><Rich text={more ? b : short(b)} keys={REPORT_KEYS} /></span></li>)}</ul>}
    {more && d.note && <p className="animate-fadeUp rounded-lg bg-amber-400/10 p-2 text-xs text-amber-200"><Rich text={d.note} keys={REPORT_KEYS} /></p>}
    {hasMore && <button className="inline-flex items-center gap-1 text-xs font-bold text-coral hover:underline" aria-expanded={more} onClick={() => setMore(m => !m)}>{more ? 'Show less' : 'Tell me more'}<ChevronRight aria-hidden size={13} className={`transition ${more ? '-rotate-90' : 'rotate-90'}`} /></button>}
  </div>
}

function CaseCard({ c, i, onPick, done }: { c: Case; i: number; onPick: (c: Case) => void; done?: boolean }) {
  const s = CASE_STYLE[c.id] ?? { Icon: Search, color: '#FF6B7A' }
  const [num, name] = c.title.includes(' · ') ? c.title.split(' · ') : ['', c.title]
  return <button onClick={() => onPick(c)} className="group flex animate-fadeUp gap-3 rounded-xl border bg-white/5 p-3 text-left transition-colors hover:bg-white/10" style={{ animationDelay: `${i * 70}ms`, borderColor: s.color + '55' }}>
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: s.color + '22', color: s.color }}><s.Icon aria-hidden size={22} /></span>
    <span className="min-w-0 flex-1">
      {num && <span className="block text-[10px] font-extrabold uppercase tracking-widest" style={{ color: s.color }}>{num}</span>}
      <span className="flex items-center justify-between gap-2 text-sm font-bold text-white">{name}<ChevronRight aria-hidden size={14} className="shrink-0 opacity-40 transition-opacity group-hover:opacity-100" /></span>
      <span className="mt-1 block text-xs text-slate-300">{c.situation}</span>
      {done && <span className="mt-1 flex items-center gap-1 text-[11px] text-teal"><Check aria-hidden size={11} />Completed before</span>}
    </span></button>
}

function PickFirst({ onPick, goChat }: { onPick: (c: Case) => void; goChat: () => void }) {
  return <div><p className="font-semibold">Pick a fictional case to walk through the reporting journey.</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">{CASES.map((c, i) => <CaseCard key={c.id} c={c} i={i} onPick={onPick} />)}</div>
    <button className="mt-4 text-xs underline text-slate-400" onClick={goChat}>Back to the guide chat</button></div>
}

function Navigator() {
  const [sel, setSel] = useState(NAVIGATOR[0].id)
  const n = NAVIGATOR.find(x => x.id === sel)!
  return <div>
    <div className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-coral/20 text-coral"><Compass aria-hidden size={22} /></span><h2 className="h-display text-2xl">Singapore reporting navigator</h2></div>
    <p className="mt-2 text-sm text-slate-300">What happened? You'll see the routes that may fit, in a suggested order. Procedures depend on your individual situation.</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Type of situation">{NAVIGATOR.map(x => { const NIcon = iconFor(NAV_ICON, x.id); const on = sel === x.id
      return <button key={x.id} role="radio" aria-checked={on} onClick={() => setSel(x.id)} className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${on ? 'border-coral bg-coral text-ink' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
        <NIcon aria-hidden size={18} className={`shrink-0 ${on ? '' : 'text-coral'}`} />{x.label}</button> })}</div>
    <p className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">Suggested routes</p>
    <ol key={sel} className="relative mt-2 space-y-3">
      <span aria-hidden className="absolute bottom-6 left-[34px] top-6 w-px bg-white/15" />
      {n.routes.map((r, i) => { const rs = res(r.res); const RIcon = iconFor(RES_ICON, r.res)
        return <li key={r.res} className="relative flex animate-fadeUp gap-3 rounded-xl border bg-navy/80 p-3" style={{ borderColor: rs.color + '77', animationDelay: `${i * 90}ms` }}>
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl text-ink" style={{ background: rs.color }}><RIcon aria-hidden size={20} />
            <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-navy bg-snow text-[10px] font-extrabold text-ink">{i + 1}</span></span>
          <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: rs.color }}>{r.role} · {rs.kind}</p><p className="font-bold">{rs.name}</p><p className="text-sm text-slate-300"><Rich text={r.note} keys={REPORT_KEYS} /></p>
            {rs.url && <a href={rs.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-bold underline">{rs.url.replace('https://', '')} <ExternalLink aria-hidden size={11} /><span className="sr-only"> (opens in new tab)</span></a>}</div></li> })}</ol>
    <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-400">Know the difference</p>
    <div className="mt-2 grid gap-2 sm:grid-cols-2">{DIFFS.slice(0, 4).map(d => { const DIcon = iconFor(KIND_ICON, d.t)
      return <div key={d.t} className="flex gap-2.5 rounded-xl bg-black/25 p-3 text-xs"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: d.c + '26', color: d.c }}><DIcon aria-hidden size={16} /></span>
        <p><b style={{ color: d.c }}>{d.t}</b><br /><span className="text-slate-300"><Rich text={d.d} keys={REPORT_KEYS} /></span></p></div> })}</div>
    <p className="mt-3 text-xs text-slate-400">Emotional support services are not reporting authorities, and not every service offers anonymous reporting. This is guidance, not legal advice, and details can change, so check each official site.</p>
  </div>
}

interface JProps { c: Case; stage: number; goStage: (n: number) => void; visited: Set<number>; harmPick: number | null; setHarmPick: (n: number) => void; infoSel: Set<number>; setInfoSel: (s: Set<number>) => void; infoChecked: boolean; setInfoChecked: (b: boolean) => void
  channelsSeen: Set<string>; setChannelsSeen: (s: Set<string>) => void; submitted: boolean; setSubmitted: (b: boolean) => void; outSeen: Set<string>; setOutSeen: (s: Set<string>) => void; ready: boolean; finish: () => void }
const STAGES = ['Understand the incident', 'Explore available channels', 'Organise information', 'Understand possible outcomes', 'Explore follow-up options']
function Journey(P: JProps) {
  const { c, stage } = P
  const toggleInfo = (i: number) => { const n = new Set(P.infoSel); if (n.has(i)) n.delete(i); else n.add(i); P.setInfoSel(n); P.setInfoChecked(false) }
  return <div>
    <p className="eyebrow text-coral">{c.title}</p>
    <ol className="mt-2 flex gap-2 overflow-x-auto pb-1" aria-label="Reporting journey stages">{STAGES.map((s, i) => <li key={s} className="shrink-0"><button onClick={() => P.goStage(i + 1)} aria-current={stage === i + 1 ? 'step' : undefined} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${stage === i + 1 ? 'border-coral bg-coral/15' : 'border-white/15 bg-white/5'}`}><span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${P.visited.has(i + 1) && stage !== i + 1 ? 'bg-teal text-ink' : 'bg-white/20'}`}>{P.visited.has(i + 1) && stage !== i + 1 ? <Check aria-hidden size={11} /> : i + 1}</span><span className="whitespace-nowrap">{s.toUpperCase()}</span></button></li>)}</ol>
    <div key={stage} className="mt-4 animate-fadeUp">
      {stage === 1 && <div><h3 className="font-display text-xl font-bold">Understand the incident</h3><p className="mt-1 text-sm text-slate-300">{c.situation}</p><p className="mt-3 font-semibold">What type of harm does this look like?</p>
        <div className="mt-2 grid gap-2">{c.harmOptions.map((o, i) => { const picked = P.harmPick === i; const right = i === c.harmAnswer
          return <button key={o} onClick={() => P.setHarmPick(i)} className={`rounded-xl border p-3 text-left text-sm font-semibold ${picked ? (right ? 'border-teal bg-teal/15' : 'border-amber-400 bg-amber-400/10') : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>{o}</button> })}</div>
        {P.harmPick !== null && <p className="mt-3 animate-fadeUp rounded-xl bg-black/25 p-3 text-sm" aria-live="polite">{P.harmPick === c.harmAnswer ? `Yes. This looks like ${c.harm.toLowerCase()}. ` : `Not quite, and that's okay. This looks like ${c.harm.toLowerCase()}. `}{c.topics.kind.lead}</p>}</div>}
      {stage === 2 && <div><h3 className="font-display text-xl font-bold">Explore available channels</h3><p className="mt-1 text-sm text-slate-300">Tap each channel to see what it is for. Explore at least two.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{c.channels.map(id => { const r = res(id); const on = P.channelsSeen.has(id)
          return <button key={id} aria-pressed={on} onClick={() => { const n = new Set(P.channelsSeen); n.add(id); P.setChannelsSeen(n) }} className="rounded-xl border bg-white/5 p-3 text-left transition hover:bg-white/10" style={{ borderColor: on ? r.color : 'rgba(46,31,79,.15)' }}>
            <span className="mb-2 grid h-9 w-9 place-items-center rounded-lg" style={{ background: r.color + '26', color: r.color }}>{(() => { const I = iconFor(RES_ICON, id); return <I aria-hidden size={18} /> })()}</span>
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: r.color }}>{r.kind}</p><p className="font-bold">{r.name}</p>{on ? <><p className="mt-1 text-xs text-slate-200"><Rich text={r.blurb} keys={REPORT_KEYS} /></p><p className="mt-1 text-[11px] text-slate-400"><Rich text={r.note} keys={REPORT_KEYS} /></p></> : <p className="mt-1 text-xs text-slate-400">Tap to learn more</p>}</button> })}</div></div>}
      {stage === 3 && <div><h3 className="font-display text-xl font-bold">Organise information</h3><p className="mt-1 text-sm text-slate-300">Which of these would help a report? Select the ones you would gather, then check. Fictional details only. Never include real private information here.</p>
        <div className="mt-3 grid gap-2">{c.info.map((it, i) => <button key={it.label} role="checkbox" aria-checked={P.infoSel.has(i)} onClick={() => toggleInfo(i)} className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm ${P.infoSel.has(i) ? 'border-coral bg-coral/10' : 'border-white/15 bg-white/5'}`}><span className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] ${P.infoSel.has(i) ? 'border-coral bg-coral text-ink' : 'border-white/30'}`}>{P.infoSel.has(i) ? '✓' : ''}</span>{it.label}</button>)}</div>
        <button className="btn-coral mt-3" onClick={() => P.setInfoChecked(true)}>Check my list</button>
        {P.infoChecked && <ul className="mt-3 space-y-1.5 text-sm animate-fadeUp" aria-live="polite">{c.info.map((it, i) => { const sel = P.infoSel.has(i); const ok = sel === it.good
          return <li key={it.label} className={`rounded-lg p-2.5 ${ok ? 'bg-teal/10' : 'bg-amber-400/10'}`}><b>{ok ? '✓' : '→'} {it.label}:</b> <span className="text-slate-300">{it.good ? (sel ? 'Helpful. ' : 'Would also help. ') : (sel ? 'Better to skip. ' : 'Good call to skip. ')}<Rich text={it.why} keys={REPORT_KEYS} /></span></li> })}</ul>}</div>}
      {stage === 4 && <div><h3 className="font-display text-xl font-bold">Understand possible outcomes</h3>
        {!P.submitted ? <div><p className="mt-1 text-sm text-slate-300">In this simulation, you can "submit" a fictional report to see what might happen next. Nothing is sent anywhere.</p><button className="btn-coral mt-3" onClick={() => P.setSubmitted(true)}>Simulate submitting a report</button></div>
          : <div><p className="mt-1 rounded-lg bg-white/5 p-2 text-sm text-slate-300">Fictional report submitted. Outcomes vary and none is guaranteed. Click each to explore.</p><Outcomes c={c} seen={P.outSeen} setSeen={P.setOutSeen} embedded /></div>}</div>}
      {stage === 5 && <div><h3 className="font-display text-xl font-bold">Explore follow-up options</h3><p className="mt-1 text-sm text-slate-300">Reporting is not a single moment. Depending on what happens, you could:</p>
        <ul className="mt-3 space-y-2">{c.followUps.map(f => <li key={f} className="flex gap-2 rounded-xl bg-white/5 p-3 text-sm"><ChevronRight aria-hidden size={16} className="mt-0.5 shrink-0 text-coral" /><span><Rich text={f} keys={REPORT_KEYS} /></span></li>)}</ul>
        <div className="mt-4 rounded-xl border border-coral/40 bg-coral/10 p-3 text-sm"><p className="font-bold">Support is not only for after a report.</p><p className="text-slate-200">SHECARES and AWARE SACC are support services. <Link to="/support" className="underline">See the Get Support page</Link>.</p></div>
        <div className="mt-4">{P.ready ? <button className="btn-coral" onClick={P.finish}>Finish this case journey <ArrowRight aria-hidden size={16} /></button>
          : <p className="text-xs text-slate-400">To finish: visit all five stages ({P.visited.size}/5), simulate a report {P.submitted ? '✓' : '(stage 4)'} and open at least one outcome {P.outSeen.size ? '✓' : '(stage 4)'}.</p>}</div></div>}
    </div>
    <div className="mt-6 flex justify-between"><button className="btn-ghost !min-h-[40px]" disabled={stage === 1} onClick={() => P.goStage(stage - 1)}>Back</button><button className="btn-ghost !min-h-[40px]" disabled={stage === 5} onClick={() => P.goStage(stage + 1)}>Next stage</button></div>
  </div>
}

function Outcomes({ c, seen, setSeen, embedded }: { c: Case | null; seen: Set<string>; setSeen: (s: Set<string>) => void; embedded?: boolean }) {
  const [sel, setSel] = useState<string | null>(null)
  const o = OUTCOMES.find(x => x.id === sel)
  return <div className={embedded ? 'mt-3' : ''}>
    {!embedded && <><h2 className="h-display text-2xl">What happens after reporting?</h2><p className="mt-1 text-sm text-slate-300">There is no single outcome. Click each to see what could happen and what Sam could do next.{!c && ' Pick a case in the chat to see case-specific advice.'}</p></>}
    <div className="mt-3 grid gap-2 sm:grid-cols-3">{OUTCOMES.map((x, i) => { const OIcon = iconFor(OUTCOME_ICON, x.id)
      return <button key={x.id} aria-pressed={sel === x.id} onClick={() => { setSel(x.id); const n = new Set(seen); n.add(x.id); setSeen(n) }} className="animate-fadeUp rounded-xl border p-3 text-left transition-colors hover:bg-white/10" style={{ animationDelay: `${i * 80}ms`, borderColor: sel === x.id ? x.color : 'rgba(46,31,79,.15)', background: sel === x.id ? x.color + '22' : 'rgba(46,31,79,.04)' }}>
        <span className="mb-2 grid h-10 w-10 place-items-center rounded-xl" style={{ background: x.color + '26', color: x.color }}><OIcon aria-hidden size={20} /></span>
        <p className="text-[11px] font-extrabold tracking-widest" style={{ color: x.color }}>OUTCOME {x.id}{seen.has(x.id) ? ' ✓' : ''}</p><p className="font-bold">{x.title}</p><p className="text-xs text-slate-300">{x.tag}</p></button> })}</div>
    {o && <div key={o.id} className="mt-3 animate-fadeUp rounded-xl border bg-white/5 p-4" style={{ borderColor: o.color + '88' }}>
      <p className="text-sm text-slate-100"><Rich text={o.body} keys={REPORT_KEYS} /></p>{c && <p className="mt-2 rounded-lg bg-black/25 p-2 text-sm"><b>For this case:</b> <Rich text={c.outcomeExtra[o.id as 'A' | 'B' | 'C']} keys={REPORT_KEYS} /></p>}
      <p className="mt-3 text-xs font-bold uppercase tracking-widest text-slate-400">Possible next steps</p><ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-200">{o.next.map(n => <li key={n}><Rich text={n} keys={REPORT_KEYS} /></li>)}</ul>
      <p className="mt-3 text-xs text-slate-400">No outcome is guaranteed. Reporting can feel slow, and trying again, escalating or getting support are all valid.</p></div>}
  </div>
}

function Scanner({ onScan, onSupport }: { onScan: () => void; onSupport: () => void }) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)
  const run = (t: string) => { setResult(scan(t)); onScan() }
  const hasHigh = useMemo(() => !!result?.hits.some(h => h.ind.id === 'threat'), [result])
  return <div>
    <h2 className="h-display text-2xl">Message scanner <span className="ml-2 align-middle text-xs font-semibold text-slate-400">small optional tool</span></h2>
    <div className="mt-2 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-100">Demonstration only. It uses simple pattern rules, not real AI, and cannot tell if a real conversation is safe. <b>Please don't paste real private messages.</b> Nothing you type is stored.</div>
    <p className="mt-3 text-sm font-semibold">Try a fictional message:</p>
    <div className="mt-2 flex flex-wrap gap-2">{SAMPLES.map(s => <button key={s.id} onClick={() => { setText(s.text); run(s.text) }} className="rounded-full border border-white/20 px-3 py-2 text-xs font-bold hover:bg-white/10">{s.label}</button>)}</div>
    <label htmlFor="scan" className="mt-4 block text-sm font-semibold">Or type redacted demonstration text</label>
    <textarea id="scan" value={text} onChange={e => { setText(e.target.value); setResult(null) }} rows={3} maxLength={400} placeholder="e.g. [redacted] told me not to tell anyone…" className="mt-1 w-full rounded-xl border border-white/20 bg-base/70 p-3 text-sm placeholder:text-slate-500" />
    <div className="mt-2 flex gap-2"><button className="btn-coral" onClick={() => run(text)} disabled={text.trim().length < 3}>Scan demonstration text</button><button className="btn-ghost" onClick={() => { setText(''); setResult(null) }}><X aria-hidden size={14} /> Clear</button></div>
    {result && <div className="mt-4 animate-fadeUp" aria-live="polite">
      {result.hits.length === 0 ? <p className="rounded-xl bg-white/5 p-4 text-sm">No known warning pattern was identified by this demonstration. This does not mean the interaction is definitely safe.</p>
        : <div className="space-y-3"><p className="text-sm font-bold">Possible warning signs ({result.hits.length})</p>
          {result.hits.map(h => <div key={h.ind.id} className="rounded-xl border border-coral/50 bg-coral/10 p-3 text-sm"><p className="font-bold text-coral">{h.ind.label}</p><p className="text-xs text-slate-400">Matched: {h.matches.map(m => `"${m}"`).join(', ')}</p><p className="mt-1 text-slate-200"><b>Why this may be concerning:</b> {h.ind.why}</p><p className="mt-1 text-slate-200"><b>Suggested response:</b> {h.ind.response}</p></div>)}
          <div className="rounded-xl bg-white/5 p-3 text-sm"><p className="font-bold">Reporting and support</p><p className="text-slate-300">{hasHigh ? 'Threats to share images can be criminal. Consider the police (999 if in immediate danger). ' : ''}You can report to the platform, and see Singapore routes in the <button className="underline" onClick={onSupport}>reporting navigator</button> or on the <Link to="/support" className="underline">Get Support page</Link>.</p></div>
          <p className="text-xs text-slate-400">These are possible warning signs, not proof about any person.</p></div>}
    </div>}
  </div>
}
