import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronRight, Check, RotateCcw, Lightbulb } from 'lucide-react'
import GameHeader from '../../components/GameHeader'
import CompletionScreen from '../../components/CompletionScreen'
import { useProgress } from '../../hooks/useProgress'
import { THREADS } from '../../data/socialScenarios'
import Phone from './Phone'
import Redesign from './Redesign'
import { DEFAULTS, SETTING_HELP, PICKS, type Coach, type Pick5, type Screen, type Settings, type Status } from './types'

const STAGES = [
  { n:1, name:'Enter the platform', task:'You are Ari, 19. Scroll the feed and like a post or two. Not everything online is a risk.' },
  { n:2, name:'An unexpected message', task:'A message request just arrived. Open it, then restrict, block, report or return to the feed. Try the ⋯ menu.' },
  { n:3, name:'Investigate the profile', task:'Open the account\'s profile (tap its name in the chat, or use the button below). Tap at least three details.' },
  { n:4, name:'The Privacy Lab', task:'Open Me › Settings and change at least three settings. Then check Messages, Alerts and Me to see what changed.' },
  { n:5, name:'The second account', task:'A new account is trying again. See what your settings and past choices did, then read why this happens.' },
  { n:6, name:'Redesign the platform', task:'Become the platform designer.' },
]
const INTRO: Coach = { title:'Welcome to Loop', body:'Loop is a fictional social media app. Everything is clickable. Use the stage list to move on at your own pace.' }

export default function SocialSimulator() {
  const { p, patch, complete } = useProgress()
  const [stage, setStage] = useState(1)
  const [max, setMax] = useState(1)
  const [screen, setScreen] = useState<Screen>('feed')
  const [settings, setSettings] = useState<Settings>(DEFAULTS)
  const [status, setStatusMap] = useState<Record<string, Status>>({})
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [inspected, setInspected] = useState<Set<string>>(new Set())
  const [changed, setChanged] = useState<Set<string>>(new Set())
  const [lastSetting, setLastSetting] = useState<string | null>(null)
  const [banner, setBanner] = useState(false)
  const [coach, setCoach] = useState<Coach>(INTRO)
  const [why5, setWhy5] = useState(false)
  const [picks, setPicks] = useState<Set<Pick5>>(new Set())
  const [done, setDone] = useState(false)
  const [blockedFirst, setBlockedFirst] = useState(false)

  const arrived = useMemo(() => {
    const s = new Set<string>(['t2'])
    if (stage >= 2) { s.add('t1'); s.add('t4') }
    if (stage >= 5) s.add('t3')
    return s
  }, [stage])

  // stage 2 and 5 arrivals
  useEffect(() => {
    if (stage === 2) { const t = setTimeout(() => setBanner(true), 600); return () => clearTimeout(t) }
    if (stage === 5) {
      const t = setTimeout(() => setCoach({ title:'Another account', body:'A different account, n1ght.v1b3s_7, just sent a request. Open Messages or Alerts to see what happened.' }), 400)
      return () => clearTimeout(t)
    }
  }, [stage])

  const t1 = status.t1 && status.t1 !== 'open'
  const cond = [
    liked.size >= 1,
    !!t1,
    [...inspected].filter(x => x.startsWith('t1:')).length >= 3,
    changed.size >= 3,
    why5,
    picks.size >= 1,
  ]
  const progressText = [
    `${Math.min(liked.size, 1)}/1 posts liked`,
    t1 ? 'Handled' : 'Not handled yet',
    `${Math.min([...inspected].filter(x => x.startsWith('t1:')).length, 3)}/3 details checked`,
    `${Math.min(changed.size, 3)}/3 settings changed`,
    why5 ? 'Explained' : 'Read the explanation',
    `${picks.size}/3 improvements chosen`,
  ]

  const go = useCallback((s: Screen) => { setScreen(s); setBanner(false) }, [])
  const setSetting = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => {
    setSettings(s => ({ ...s, [k]: v }))
    setChanged(c => new Set(c).add(k))
    const key = `${k}_${String(v)}`
    setLastSetting(key)
    const h = SETTING_HELP[key]
    if (h) setCoach({ title:'Setting changed', body:h.help, limit:h.limit })
  }, [])
  const setStatus = useCallback((id: string, s: Status) => {
    setStatusMap(m => ({ ...m, [id]: s }))
    const name = THREADS.find(t => t.id === id)!.name
    if (s === 'blocked') {
      if (id === 't1') setBlockedFirst(true)
      setCoach({ title:`${name} blocked`, body:'They disappear from your inbox and cannot message this account again. Blocking is useful, and it is one tool.', limit:'It does not stop a new account being created, does not remove what was already sent, and does not tell the platform. Reporting is separate. Platforms have a responsibility to deal with abusive behaviour.' })
      go('messages')
    }
    if (s === 'restricted') { setCoach({ title:`${name} restricted`, body:'Restrict moves the chat out of your way: no read receipts, and their messages are quieter. They are not told.', limit:'You can still see and report messages. It does not stop them contacting you.' }); go('messages') }
    if (s === 'ignored') setCoach({ title:'Back to the feed', body:'You are allowed to ignore a message. You do not have to reply or explain.', limit:'The account is still active and can message again. Consider restricting, blocking or reporting.' })
  }, [go])
  const report = useCallback((id: string, reason: string) => {
    setStatusMap(m => ({ ...m, [id]: m[id] === 'blocked' ? 'blocked' : 'reported' }))
    setCoach({ title:'Report sent (simulated)', body:`You reported this as "${reason}". Nothing is really sent in this prototype. On a real platform, reports are reviewed against its rules.`, limit:'No outcome is guaranteed. Platforms differ in how fast and how fully they act, which is why Safety Guard explains next steps.' })
  }, [])
  const like = (id: string) => setLiked(l => { const n = new Set(l); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const reveal = (id: string) => setRevealed(r => new Set(r).add(id))
  const inspect = (tid: string, did: string) => setInspected(i => new Set(i).add(`${tid}:${did}`))

  const goStage = (n: number) => { setStage(n); if (n > max) setMax(n); setCoach(INTRO); setScreen('feed') }
  const next = () => { if (stage < 6) { goStage(stage + 1) } }
  const toggle = (id: Pick5) => setPicks(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else if (n.size < 3) n.add(id); return n })
  const finish = () => { patch(s => ({ ...s, optional: { ...s.optional, redesign: s.optional.redesign + 1 } })); complete('boundaries'); setDone(true) }
  const restart = () => { setStage(1); setMax(1); setScreen('feed'); setSettings(DEFAULTS); setStatusMap({}); setLiked(new Set()); setRevealed(new Set()); setInspected(new Set()); setChanged(new Set()); setLastSetting(null); setBanner(false); setCoach(INTRO); setWhy5(false); setPicks(new Set()); setDone(false); setBlockedFirst(false) }

  if (done) return (
    <div><GameHeader id="boundaries" title="SOCIAL SIMULATOR COMPLETE" tagline="Experience a fictional platform from the inside." />
      <div className="px-4 py-8"><CompletionScreen id="boundaries" title="SOCIAL SIMULATOR COMPLETE" unlocked="BOUNDARY BUILDER" onReplay={restart} replayLabel="Replay the simulator"
        extra={<div className="rounded-xl bg-white/5 p-4 text-sm"><p className="eyebrow text-teal">Your redesign</p><ul className="mt-2 space-y-1">{PICKS.filter(x => picks.has(x.id)).map(x => <li key={x.id} className="flex gap-2"><Check aria-hidden size={16} className="mt-0.5 shrink-0 text-teal" />{x.label}</li>)}</ul>
          <p className="mt-3 text-slate-300">Settings changed: {changed.size}. You learned that controls help manage unwanted contact, and that safer design should not depend on each person finding and using them.</p></div>} /></div></div>)

  const cur = STAGES[stage - 1]
  const secondHandled = status.t3 && status.t3 !== 'open'
  const filtered3 = settings.msgReq !== 'everyone'
  return (
    <div>
      <GameHeader id="boundaries" title="Live Social Media Simulator" tagline="EXPERIENCE A FICTIONAL SOCIAL MEDIA PLATFORM FROM THE INSIDE." />
      <div className="mx-auto mt-6 grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-4 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" aria-label="Simulator stages">
            {STAGES.map(s => { const locked = s.n > max; const on = s.n === stage
              return <li key={s.n} className="shrink-0 lg:shrink"><button disabled={locked} onClick={() => goStage(s.n)} aria-current={on ? 'step' : undefined}
                className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition disabled:opacity-40 ${on ? 'border-teal bg-teal/15' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] ${s.n < max || (s.n === max && cond[s.n - 1] && s.n < 6) ? 'bg-teal text-ink' : 'bg-white/15'}`}>{s.n < max ? <Check aria-hidden size={13} /> : s.n}</span><span className="whitespace-nowrap lg:whitespace-normal">{s.name}</span></button></li> })}
          </ol>
          <button className="hidden items-center gap-1 text-xs text-slate-400 underline lg:inline-flex" onClick={restart}><RotateCcw aria-hidden size={12} /> Restart simulator</button>
        </aside>
        <div>
          {stage < 6 ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
              <Phone screen={screen} go={go} settings={settings} setSetting={setSetting} status={status} setStatus={setStatus} arrived={arrived} liked={liked} like={id => { like(id); setCoach({ title:'Looks harmless', body:'Most posts and people are completely fine. The goal is not to fear everything. It is to notice what is not.' }) }}
                banner={banner} dismissBanner={() => setBanner(false)} openBanner={() => { setBanner(false); go('thread:t1') }} report={report} inspected={inspected} inspect={inspect} revealed={revealed} reveal={reveal} lastSetting={lastSetting} />
              <div className="space-y-4">
                <div className="glass p-4" style={{ borderColor: '#20B8A5aa' }}>
                  <p className="eyebrow text-teal">Stage {cur.n} · {cur.name}</p>
                  <p className="mt-1 text-slate-200">{cur.task}</p>
                  <p className="mt-2 text-xs font-bold text-slate-300" aria-live="polite">Progress: {progressText[stage - 1]}</p>
                  {stage === 3 && <button className="btn-ghost mt-3 text-sm" onClick={() => go('profile:t1')}>Open user_88213's profile</button>}
                  {stage === 5 && <div className="mt-3 flex flex-wrap gap-2"><button className="btn-ghost text-sm" onClick={() => go('messages')}>Open Messages</button><button className="btn-ghost text-sm" onClick={() => setWhy5(true)}><Lightbulb aria-hidden size={15} /> Why does this happen?</button></div>}
                  <div className="mt-3">
                    <button className="btn-primary" disabled={!cond[stage - 1]} onClick={next}>{cond[stage - 1] ? 'Next stage' : 'Complete the task to continue'} <ChevronRight aria-hidden size={16} /></button>
                    {!cond[stage - 1] && <button className="ml-3 text-xs underline text-slate-400" onClick={() => { if (stage === 2) setStatus('t1', 'ignored'); else if (stage === 5) setWhy5(true); else next() }}>Skip this stage</button>}
                  </div>
                </div>
                <div className="glass p-4" aria-live="polite">
                  <p className="eyebrow text-slate-400">{coach.title}</p>
                  <p className="mt-1 text-slate-100">{coach.body}</p>
                  {coach.limit && <p className="mt-2 rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200"><b>Limits:</b> {coach.limit}</p>}
                </div>
                {stage === 2 && blockedFirst && <div className="rounded-2xl border border-teal/40 bg-teal/10 p-4 text-sm"><p className="font-bold text-teal">Explore: what blocking does and does not prevent</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2"><p><b>Does:</b> removes the chat from your inbox, stops that account messaging you.</p><p><b>Does not:</b> stop a new account, remove what was sent, or tell the platform about the behaviour.</p></div>
                  <p className="mt-2 text-slate-200">"Blocking and restricting can help manage unwanted contact, but platforms also have responsibility for addressing abusive behaviour."</p></div>}
                {stage === 5 && (why5 || secondHandled) && <div className="rounded-2xl border border-violet/50 bg-violet/10 p-4 text-sm animate-fadeUp">
                  <p className="font-bold text-violet">Why a second account can still reach you</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-200"><li><b>Limits of blocking:</b> a block applies to one account, not the person.</li><li><b>Repeat targeting:</b> a new account can try again within minutes.</li><li><b>Anonymous account misuse:</b> accounts with little identity information are cheap to create.</li><li><b>Weak safeguards:</b> where platforms do not check identity or flag repeat patterns, the work falls on you.</li><li><b>Platform responsibility:</b> design should make this hard, so users do not carry the burden alone.</li></ul>
                  <p className="mt-2 text-slate-300">{filtered3 ? 'Your message-request setting kept this one out of your main inbox. That helps, but only because you changed a setting. Safer defaults would do this for everyone.' : 'Your settings still allow everyone to send requests, so this account arrived. Try changing the setting and compare.'}</p>
                  <p className="mt-2 text-xs text-slate-400">This does not happen every time someone blocks an account. It shows why blocking alone is not enough.</p></div>}
              </div>
            </div>
          ) : (
            <div className="glass p-4 sm:p-6">
              <Redesign picks={picks} toggle={toggle} />
              <div className="mt-6 flex flex-wrap items-center gap-3"><button className="btn-primary" disabled={picks.size < 1} onClick={finish}>{picks.size < 1 ? 'Pick at least one improvement' : 'Finish simulator'}</button>
                <p className="text-xs text-slate-400">"Online safety controls can help manage unwanted sexual contact, but safer platform design is also essential."</p></div>
            </div>
          )}
        </div>
      </div>
      {p.done.boundaries && <p className="mx-auto mt-4 max-w-6xl px-4 text-xs text-slate-400">You've completed this before. Replaying won't award more XP, but it's good practice.</p>}
    </div>
  )
}
