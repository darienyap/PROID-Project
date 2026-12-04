import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Check, RotateCcw, Lightbulb, Trophy, Navigation } from 'lucide-react'
import GameHeader from '../../components/GameHeader'
import Mascot from '../../components/Mascot'
import CompletionScreen from '../../components/CompletionScreen'
import { useProgress } from '../../hooks/useProgress'
import { THREADS, FLAG_COUNT, MY_COMMENTS, type Flag, type Msg, type Reply } from '../../data/socialScenarios'
import Phone from './Phone'
import { usePersistedState } from '../../hooks/usePersistedState'
import Rich, { SAFETY_KEYS } from '../../components/Rich'
import Redesign from './Redesign'
import { DEFAULTS, SETTING_HELP, PICKS, ACHIEVEMENTS, MAX_POINTS, type AchId, type Coach, type CommentAct, type LeakState, type Pick5, type Screen, type Settings, type Status } from './types'

const STAGES = [
  { n:1, name:'Enter the platform', short:'like a post in the feed', task:'You are Ari, 19. Scroll the feed and like a post or two. Not everything online is a risk.' },
  { n:2, name:'An unexpected message', short:'open the message request and deal with it', task:'A message request just arrived. Open it, try "Spot the red flags", then restrict, block, report or return to the feed. You can also try replying.' },
  { n:3, name:'Investigate the profile', short:'tap at least 3 profile details', task:'Look at the account\'s profile and tap at least three details. Then check the feed: something new is trending.' },
  { n:4, name:'The Privacy Lab', short:'change 3 settings', task:'Change at least three settings. Then check Messages, Alerts and Me (tap the comments on your post) to see what changed.' },
  { n:5, name:'The second account', short:'check Messages and read why this happens', task:'A new account is trying again. See what your settings and past choices did, then read why this happens.' },
  { n:6, name:'Redesign the platform', short:'', task:'Become the platform designer.' },
]
/** Phone screens unlock stage by stage so players can't wander into later tasks and lose their place. */
const UNLOCKS: { stage: number; test: (s: Screen) => boolean }[] = [
  { stage: 2, test: s => s === 'messages' || s === 'alerts' || s.startsWith('thread:') },
  { stage: 3, test: s => s.startsWith('profile:') },
  { stage: 4, test: s => s === 'me' || s === 'settings' },
]
const unlockStage = (s: Screen, stage: number): number | null => { const u = UNLOCKS.find(x => x.test(s)); return u && stage < u.stage ? u.stage : null }
/** Where "Take me there" goes for each stage. */
const TARGET: Record<number, Screen> = { 1: 'feed', 2: 'thread:t1', 3: 'profile:t1', 4: 'settings', 5: 'messages' }
const INTRO: Coach = { title:'Welcome to Loop', body:'Loop is a fictional social media app. Everything is clickable. Use the stage list to move on at your own pace.' }

export default function SocialSimulator() {
  const { p, patch, complete } = useProgress()
  const [stage, setStage] = usePersistedState('sim.stage', 1)
  const [max, setMax] = usePersistedState('sim.max', 1)
  const [screen, setScreen] = usePersistedState<Screen>('sim.screen', 'feed')
  const [settings, setSettings] = usePersistedState<Settings>('sim.settings', DEFAULTS)
  const [status, setStatusMap] = usePersistedState<Record<string, Status>>('sim.status', {})
  const [liked, setLiked] = usePersistedState<Set<string>>('sim.liked', new Set())
  const [revealed, setRevealed] = usePersistedState<Set<string>>('sim.revealed', new Set())
  const [inspected, setInspected] = usePersistedState<Set<string>>('sim.inspected', new Set())
  const [changed, setChanged] = usePersistedState<Set<string>>('sim.changed', new Set())
  const [lastSetting, setLastSetting] = useState<string | null>(null)
  const [banner, setBanner] = useState(false)
  const [coach, setCoach] = usePersistedState<Coach>('sim.coach', INTRO)
  const [why5, setWhy5] = usePersistedState('sim.why5', false)
  const [picks, setPicks] = usePersistedState<Set<Pick5>>('sim.picks', new Set())
  const [done, setDone] = usePersistedState('sim.done', false)
  const [blockedFirst, setBlockedFirst] = usePersistedState('sim.blockedFirst', false)
  // interactive extras
  const [sent, setSent] = usePersistedState<Record<string, Msg[]>>('sim.sent', {})
  const [typing, setTyping] = useState<string | null>(null)
  const [replied, setReplied] = usePersistedState<Set<string>>('sim.replied', new Set())
  const [seen, setSeen] = usePersistedState<Set<string>>('sim.seen', new Set())
  const [flags, setFlags] = usePersistedState<Set<string>>('sim.flags', new Set())
  const [comments, setComments] = usePersistedState<Record<string, CommentAct>>('sim.comments', {})
  const [leak, setLeak] = usePersistedState<LeakState>('sim.leak', { reported: false, checked: false })
  const [ach, setAch] = usePersistedState<Set<AchId>>('sim.ach', new Set())
  const [toast, setToast] = useState<AchId | null>(null)
  const achRef = useRef<Set<AchId>>(ach)
  const [wide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 1024px)').matches)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const award = useCallback((id: AchId) => {
    if (achRef.current.has(id)) return
    achRef.current = new Set(achRef.current).add(id)
    setAch(achRef.current); setToast(id)
  }, [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t) }, [toast])
  const points = ACHIEVEMENTS.filter(a => ach.has(a.id)).reduce((s, a) => s + a.pts, 0)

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

  const [lockNote, setLockNote] = useState<string | null>(null)
  useEffect(() => { if (!lockNote) return; const t = setTimeout(() => setLockNote(null), 3500); return () => clearTimeout(t) }, [lockNote])
  const go = useCallback((s: Screen) => {
    const ls = unlockStage(s, stage)
    if (ls) { setLockNote(`Unlocks in Stage ${ls}: ${STAGES[ls - 1].name}. Right now, ${STAGES[stage - 1].short}.`); return }
    setScreen(s); setBanner(false); setLockNote(null)
  }, [stage])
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
    if (s === 'restricted') { setCoach({ title:`${name} restricted`, body:'Restrict moves the chat out of your way. No read receipts, and their messages are quieter.', limit:'You can still see and report messages. It does not stop them contacting you.' }); go('messages') }
    if (s === 'ignored') setCoach({ title:'Back to the feed', body:'You are allowed to ignore a message. You do not have to reply or explain.', limit:'The account is still active and can message again. Consider restricting, blocking or reporting.' })
  }, [go])
  const report = useCallback((id: string, reason: string) => {
    setStatusMap(m => ({ ...m, [id]: m[id] === 'blocked' ? 'blocked' : 'reported' }))
    setCoach({ title:'Report sent (simulated)', body:`You reported this as "${reason}". Nothing is really sent in this prototype. On a real platform, reports are reviewed against its rules.`, limit:'No outcome is guaranteed. Platforms differ in how fast and how fully they act, which is why Safety Guard explains next steps.' })
    award('report') // a blocked chat stays 'blocked' when reported, so award directly
  }, [award])
  const like = (id: string) => setLiked(l => { const n = new Set(l); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const reveal = (id: string) => {
    setRevealed(r => new Set(r).add(id))
    if (id === 'p5') setCoach({ title:'You chose to view it', body:'Content warnings give you the choice. Reading other people\'s experiences can help you spot harm and know you\'re not alone, but it\'s fine to scroll past if today isn\'t the day.', limit:'Not every platform uses warnings, and creators decide whether to add them.' })
  }
  const inspect = (tid: string, did: string) => setInspected(i => new Set(i).add(`${tid}:${did}`))

  const reply = useCallback((tid: string, r: Reply) => {
    setReplied(s => new Set(s).add(`${tid}:${r.id}`))
    setSent(m => ({ ...m, [tid]: [...(m[tid] ?? []), { from: 'me', text: r.text }] }))
    setCoach({ title: r.title, body: r.body, limit: r.limit })
    if (r.kind === 'good') award('firmno')
    if (r.them) {
      setTyping(tid)
      timers.current.push(window.setTimeout(() => { setTyping(null); setSent(m => ({ ...m, [tid]: [...(m[tid] ?? []), { from: 'them', text: r.them! }] })) }, 1600))
    }
  }, [award])
  const paused = useCallback(() => {
    award('pause')
    setCoach({ title:'You paused', body:'Noticing pressure and stopping is a real skill. Someone who keeps pushing after a no is showing you exactly why not to send.', limit:'If someone threatens to share an image of you, it is not your fault. Keep evidence, tell someone you trust, and see Safety Guard for reporting options.' })
  }, [award])
  const markSeen = useCallback((tid: string) => setSeen(s => s.has(tid) ? s : new Set(s).add(tid)), [])
  const findFlag = useCallback((f: Flag) => setFlags(s => new Set(s).add(f.id)), [])
  const moderate = useCallback((cid: string, a: CommentAct | 'undo') => {
    setComments(m => { const n = { ...m }; if (a === 'undo') delete n[cid]; else n[cid] = a; return n })
    const creepy = MY_COMMENTS.find(c => c.id === cid)?.creepy
    if (a === 'hidden') setCoach(creepy ? { title:'Comment hidden', body:'It\'s your post, so you decide what stays on it. Hiding removes it from view and the commenter usually isn\'t told.', limit:'Hiding doesn\'t stop them commenting elsewhere. Reporting tells the platform about the behaviour.' } : { title:'Comment hidden', body:'That one looked friendly, but it\'s your post: you can hide anything you like.' })
    if (a === 'reported') setCoach({ title:'Comment reported (simulated)', body: creepy ? 'Sexual comments from strangers break most platforms\' rules. Reporting helps them spot accounts doing this to many people.' : 'You can report anything that feels wrong. This one looked harmless, though.', limit:'Outcomes are not guaranteed.' })
    if (creepy && a !== 'undo') award('cleaner')
  }, [award])
  const leakAct = useCallback((a: 'share' | 'laugh' | 'report' | 'check') => {
    if (a === 'share') setCoach({ title:'Stopped before sharing', body:'Sharing it, even to call it out or ask who it is, puts the image in front of more people. In Singapore, distributing an intimate image without consent can be a criminal offence.', limit:'The simulator won\'t let you share it. In real life, nothing stops you except your choice.' })
    if (a === 'laugh') setCoach({ title:'Reactions boost posts', body:'A laugh react tells the algorithm this post is engaging, so more people see it. It also tells Rina that people found it funny.', limit:'Not reacting is a small step. Reporting and checking on Rina are bigger ones.' })
    if (a === 'report') { setLeak(l => ({ ...l, reported: true })); setCoach({ title:'Reported (simulated)', body:'"Intimate image shared without consent" is a priority category on most platforms. In Singapore, the Online Safety Commission can also act on intimate image abuse.', limit:'Copies may already exist in chats. Reporting helps, but it cannot pull back every copy.' }) }
    if (a === 'check') { setLeak(l => ({ ...l, checked: true })); setCoach({ title:'You checked on Rina', body:'A private, no-pressure message tells Rina she isn\'t alone, without asking her to explain anything.', limit:'Don\'t forward the post to her, and let her decide what happens next.' }) }
  }, [])

  // achievements derived from state
  const t1Found = THREADS[0].msgs.flatMap(m => m.flags ?? []).filter(f => flags.has(f.id)).length
  const t3Found = (THREADS.find(t => t.id === 't3')?.msgs ?? []).flatMap(m => m.flags ?? []).filter(f => flags.has(f.id)).length
  const fortress = settings.profilePrivate && settings.msgReq !== 'everyone' && settings.comment !== 'everyone' && settings.tag !== 'everyone' && settings.sensitive && settings.restrictUnknown
  useEffect(() => {
    if (liked.size >= 1) award('like')
    if (t1Found >= FLAG_COUNT.t1) award('spot1')
    if (t3Found >= FLAG_COUNT.t3) award('spot2')
    if ([...inspected].filter(x => x.startsWith('t1:')).length >= 5) award('detective')
    if (changed.size >= 3) award('lab')
    if (fortress) award('fortress')
    if (Object.values(status).some(s => s === 'blocked' || s === 'restricted')) award('boundary')
    if (Object.values(status).some(s => s === 'reported')) award('report')
    if (leak.reported && leak.checked) award('upstander')
  }, [liked, t1Found, t3Found, inspected, changed, fortress, status, leak, award])

  // stages 1-2 start on the feed (stage 2's request arrives as a banner); later stages open straight on their task
  const goStage = (n: number) => { setStage(n); if (n > max) setMax(n); setCoach(INTRO); setLockNote(null); setBanner(false); setScreen(n <= 2 ? 'feed' : TARGET[n] ?? 'feed') }
  const next = () => { if (stage < 6) { goStage(stage + 1) } }
  const toggle = (id: Pick5) => setPicks(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else if (n.size < 3) n.add(id); return n })
  const finish = () => { patch(s => ({ ...s, optional: { ...s.optional, redesign: s.optional.redesign + 1 } })); complete('boundaries'); setDone(true) }
  const restart = () => { setStage(1); setMax(1); setScreen('feed'); setSettings(DEFAULTS); setStatusMap({}); setLiked(new Set()); setRevealed(new Set()); setInspected(new Set()); setChanged(new Set()); setLastSetting(null); setBanner(false); setCoach(INTRO); setWhy5(false); setPicks(new Set()); setDone(false); setBlockedFirst(false)
    timers.current.forEach(clearTimeout); timers.current = []
    setSent({}); setTyping(null); setReplied(new Set()); setSeen(new Set()); setFlags(new Set()); setComments({}); setLeak({ reported: false, checked: false })
    achRef.current = new Set(); setAch(new Set()); setToast(null); setLockNote(null) }

  if (done) return (
    <div><GameHeader id="boundaries" title="SOCIAL SIMULATOR COMPLETE" tagline="Experience a fictional platform from the inside." />
      <div className="px-4 py-8"><CompletionScreen id="boundaries" title="SOCIAL SIMULATOR COMPLETE" unlocked="BOUNDARY BUILDER" onReplay={restart} replayLabel="Replay the simulator"
        extra={<div className="rounded-xl bg-white/5 p-4 text-sm">
          <p className="eyebrow text-teal">Shield points</p><p className="h-display text-3xl">{points} <span className="text-base text-slate-400">/ {MAX_POINTS}</span></p>
          <div className="mt-2 flex flex-wrap gap-1.5">{ACHIEVEMENTS.map(a => <span key={a.id} title={a.hint} className={`rounded-full px-2.5 py-1 text-xs font-bold ${ach.has(a.id) ? 'bg-teal/20 text-teal' : 'bg-white/5 text-slate-500'}`}>{ach.has(a.id) ? a.emoji : '🔒'} {a.label}</span>)}</div>
          {ach.size < ACHIEVEMENTS.length && <p className="mt-2 text-xs text-slate-400">Replay to find the {ACHIEVEMENTS.length - ach.size} you missed. Hover a locked one for a hint.</p>}
          <p className="eyebrow mt-4 text-teal">Your redesign</p><ul className="mt-2 space-y-1">{PICKS.filter(x => picks.has(x.id)).map(x => <li key={x.id} className="flex gap-2"><Check aria-hidden size={16} className="mt-0.5 shrink-0 text-teal" />{x.label}</li>)}</ul>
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
          <details className="glass group p-3" open={wide}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2"><span className="flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-amber-300"><Trophy aria-hidden size={14} /> SHIELD POINTS</span><span className="font-display text-lg font-bold" aria-live="polite">{points}<span className="text-xs text-slate-400">/{MAX_POINTS}</span></span></summary>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-300 transition-all duration-700" style={{ width: `${(points / MAX_POINTS) * 100}%` }} /></div>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Side quests · {ach.size}/{ACHIEVEMENTS.length}</p>
            <ul className="mt-1 space-y-1">{ACHIEVEMENTS.map(a => { const got = ach.has(a.id)
              return <li key={a.id} className={`flex items-start gap-2 rounded-lg px-2 py-1 text-[11px] ${got ? 'bg-teal/10' : ''}`}><span aria-hidden>{got ? a.emoji : '◻️'}</span><span><b className={got ? 'text-teal' : 'text-slate-200'}>{a.label}</b> <span className="text-slate-400">+{a.pts}</span>{!got && <span className="block text-slate-400">{a.hint}</span>}</span></li> })}</ul>
          </details>
          <button className="hidden items-center gap-1 text-xs text-slate-400 underline lg:inline-flex" onClick={restart}><RotateCcw aria-hidden size={12} /> Restart simulator</button>
        </aside>
        <div>
          {stage < 6 ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
              <Phone screen={screen} go={go} settings={settings} setSetting={setSetting} status={status} setStatus={setStatus} arrived={arrived} liked={liked} like={id => { like(id); setCoach({ title:'Looks harmless', body:'Most posts and people are completely fine. The goal is not to fear everything. It is to notice what is not.' }) }}
                banner={banner} dismissBanner={() => setBanner(false)} openBanner={() => { setBanner(false); go('thread:t1') }} report={report} inspected={inspected} inspect={inspect} revealed={revealed} reveal={reveal} lastSetting={lastSetting}
                sent={sent} typing={typing} replied={replied} reply={reply} paused={paused} seen={seen} markSeen={markSeen} flags={flags} findFlag={findFlag}
                comments={comments} moderate={moderate} leakVisible={max >= 3} leak={leak} leakAct={leakAct}
                lockedAt={s => unlockStage(s, stage)} lockNote={lockNote} dismissLock={() => setLockNote(null)} />
              <div className="space-y-4">
                <div className="glass p-4" style={{ borderColor: '#12B3A4aa' }}>
                  <p className="eyebrow text-teal">Stage {cur.n} · {cur.name}</p>
                  <p className="mt-1 text-slate-200">{cur.task}</p>
                  <p className="mt-2 text-xs font-bold text-slate-300" aria-live="polite">Progress: {progressText[stage - 1]}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {screen !== TARGET[stage] && <button className="btn-ghost text-sm" onClick={() => go(TARGET[stage])}><Navigation aria-hidden size={15} /> Take me there</button>}
                    {stage === 5 && <button className="btn-ghost text-sm" onClick={() => setWhy5(true)}><Lightbulb aria-hidden size={15} /> Why does this happen?</button>}
                  </div>
                  <div className="mt-3">
                    <button className="btn-primary" disabled={!cond[stage - 1]} onClick={next}>{cond[stage - 1] ? 'Next stage' : 'Complete the task to continue'} <ChevronRight aria-hidden size={16} /></button>
                    {!cond[stage - 1] && <button className="ml-3 text-xs underline text-slate-400" onClick={() => { if (stage === 2) setStatus('t1', 'ignored'); else if (stage === 5) setWhy5(true); else next() }}>Skip this stage</button>}
                  </div>
                </div>
                <div className="glass p-4" aria-live="polite">
                  <p className="flex items-center gap-2 eyebrow text-slate-400"><Mascot mood="think" size={30} still className="-my-1" /> Pip's tip · {coach.title}</p>
                  <p className="mt-1 text-slate-100"><Rich text={coach.body} keys={SAFETY_KEYS} smart /></p>
                  {coach.limit && <p className="mt-2 rounded-lg bg-amber-400/10 p-2 text-sm text-amber-200"><b>Limits:</b> <Rich text={coach.limit} keys={SAFETY_KEYS} smart /></p>}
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
      {toast && (() => { const a = ACHIEVEMENTS.find(x => x.id === toast)!
        return <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"><div key={toast} role="status" className="flex animate-pop items-center gap-3 rounded-2xl border border-amber-300/60 bg-navy px-4 py-3 shadow-2xl shadow-black/50">
          <span className="text-2xl" aria-hidden>{a.emoji}</span><span><span className="block text-[10px] font-extrabold tracking-widest text-amber-300">SIDE QUEST COMPLETE</span><span className="font-bold">{a.label}</span> <span className="text-amber-300">+{a.pts}</span></span></div></div> })()}
    </div>
  )
}
