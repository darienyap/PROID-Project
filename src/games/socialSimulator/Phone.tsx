import { useEffect, useRef, useState } from 'react'
import { Home, MessageCircle, Bell, User, ChevronLeft, MoreHorizontal, Heart, Eye, EyeOff, Lock, ShieldAlert, Settings as Cog, Flag, Ban, EyeOff as Hide, Check, Send, ImageOff, Laugh, Search } from 'lucide-react'
import { THREADS, POSTS, MY_COMMENTS, PROFILE_DETAILS, REPLIES, FLAG_COUNT, LEAK_POST, type Thread, type Flag as FlagT, type Msg, type Reply } from '../../data/socialScenarios'
import { ARI } from '../../data/characters'
import Rich, { SAFETY_KEYS } from '../../components/Rich'
import { SETTING_HELP, type Screen, type Settings, type Status, type MsgReq, type Who, type TagSet, type CommentAct, type LeakState } from './types'

export interface PhoneProps {
  sent: Record<string, Msg[]>; typing: string | null; replied: Set<string>; reply: (tid: string, r: Reply) => void; paused: () => void
  seen: Set<string>; markSeen: (tid: string) => void
  flags: Set<string>; findFlag: (f: FlagT) => void
  comments: Record<string, CommentAct>; moderate: (cid: string, a: CommentAct | 'undo') => void
  leakVisible: boolean; leak: LeakState; leakAct: (a: 'share' | 'laugh' | 'report' | 'check') => void
  /** Stage at which a screen unlocks, or null if it is open now. `go` refuses locked screens and sets lockNote. */
  lockedAt: (s: Screen) => number | null; lockNote: string | null; dismissLock: () => void
  screen: Screen; go: (s: Screen) => void
  settings: Settings; setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  status: Record<string, Status>; setStatus: (id: string, s: Status, note?: string) => void
  arrived: Set<string>; liked: Set<string>; like: (id: string) => void
  banner: boolean; dismissBanner: () => void; openBanner: () => void
  report: (id: string, reason: string) => void
  inspected: Set<string>; inspect: (tid: string, did: string) => void
  revealed: Set<string>; reveal: (id: string) => void
  lastSetting: string | null
}
export const Avatar = ({ name, color, size = 36 }: { name: string; color: string; size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.4 }} aria-hidden>{name.replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase()}</span>)

const passes = (m: MsgReq, r: Thread['relation']) => m === 'everyone' || (m === 'followers' && r !== 'stranger') || (m === 'off' && r === 'friend')
export function deliveryOf(t: Thread, s: Settings, st: Record<string, Status>) {
  if (st[t.id] === 'blocked') return 'blocked' as const
  if (!passes(s.msgReq, t.relation)) return 'filtered' as const
  if (st[t.id] === 'restricted') return 'restricted' as const
  if (t.request && s.restrictUnknown && t.relation === 'stranger') return 'hidden' as const
  return t.request ? 'request' as const : 'inbox' as const
}

export default function Phone(P: PhoneProps) {
  const { screen, go } = P
  const threads = THREADS.filter(t => P.arrived.has(t.id))
  const reqCount = threads.filter(t => deliveryOf(t, P.settings, P.status) === 'request').length
  const tagAlert = P.arrived.has('t1') && P.settings.tag === 'everyone'
  const alertCount = (tagAlert ? 1 : 0) + (P.arrived.has('t3') ? 1 : 0)
  const tab = (s: Screen, Icon: typeof Home, label: string, badge?: number) => {
    const on = screen === s || (s === 'messages' && screen.startsWith('thread:')) || (s === 'me' && screen === 'settings')
    const lock = P.lockedAt(s)
    return <button className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${on ? 'text-teal' : lock ? 'text-slate-600' : 'text-slate-400'}`} onClick={() => go(s)} aria-label={lock ? `${label} (unlocks in stage ${lock})` : label} aria-current={on ? 'page' : undefined}>
      {lock ? <Lock aria-hidden size={20} /> : <Icon aria-hidden size={20} />}{label}{!lock && !!badge && <span className="absolute right-[22%] top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-coral px-1 text-[9px] font-bold text-ink">{badge}</span>}</button>
  }
  return (
    <div className="relative mx-auto w-full max-w-[380px] rounded-[2.4rem] border-[7px] border-slate-700 bg-ink shadow-2xl shadow-black/50" role="region" aria-label="Fictional social media app, Ari's account">
      <div className="mx-auto mt-2 h-1.5 w-16 rounded-full bg-slate-700" />
      <div className="relative mt-2 flex h-[640px] flex-col overflow-hidden rounded-b-[1.8rem] bg-[#0f1b2e]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <span className="font-display text-lg font-bold tracking-tight text-teal">Loop</span>
          <span className="text-[11px] text-slate-400">@ari.codes · fictional app</span>
        </div>
        <div className={`scrollbar-thin min-h-0 flex-1 ${screen.startsWith('thread:') ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          {screen === 'feed' && <Feed {...P} />}
          {screen === 'messages' && <Messages {...P} threads={threads} />}
          {screen.startsWith('thread:') && <ThreadView key={screen} {...P} id={screen.slice(7)} />}
          {screen.startsWith('profile:') && <ProfileView key={screen} {...P} id={screen.slice(8)} />}
          {screen === 'alerts' && <Alerts {...P} />}
          {screen === 'me' && <Me {...P} />}
          {screen === 'settings' && <SettingsView {...P} />}
        </div>
        {P.banner && <div className="absolute inset-x-3 top-14 z-10 animate-pop rounded-2xl border border-coral/60 bg-navy p-3 shadow-xl" role="alert">
          <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-coral"><MessageCircle aria-hidden size={13} /> NEW MESSAGE REQUEST</p>
          <p className="mt-1 text-sm">user_88213 wants to message you</p>
          <div className="mt-2 flex gap-2"><button className="btn-primary !min-h-[36px] !px-3 !py-1.5 text-xs" onClick={P.openBanner}>Open</button><button className="btn-ghost !min-h-[36px] !px-3 !py-1.5 text-xs" onClick={P.dismissBanner}>Later</button></div></div>}
        <LockToast note={P.lockNote} onClose={P.dismissLock} />
        <nav className="flex border-t border-white/10 bg-navy" aria-label="App tabs">
          {tab('feed', Home, 'Home')}{tab('messages', MessageCircle, 'Messages', reqCount)}{tab('alerts', Bell, 'Alerts', alertCount)}{tab('me', User, 'Me')}</nav>
      </div>
    </div>
  )
}

function LeakPost(P: PhoneProps) {
  const [blockedShare, setBlockedShare] = useState(false)
  const L = LEAK_POST
  const act = (label: string, Icon: typeof Send, fn: () => void, done?: boolean, cls = '') => <button onClick={fn} disabled={done}
    className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-bold transition disabled:opacity-60 ${done ? 'bg-teal/20 text-teal' : 'bg-white/10 hover:bg-white/20'} ${cls}`}><Icon aria-hidden size={13} /> {label}</button>
  return <article className="animate-fadeUp rounded-2xl border border-coral/50 bg-coral/[.06] p-3">
    <div className="flex items-center gap-2"><Avatar name={L.user} color={L.color} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{L.user}</p><p className="text-[10px] uppercase tracking-wider text-coral">🔥 Trending in your network</p></div></div>
    <p className="mt-2 text-sm text-slate-200">{L.text}</p>
    <div className="mt-2 grid h-28 place-items-center rounded-xl bg-[repeating-linear-gradient(45deg,#33415555_0_10px,#1e293b55_10px_20px)] p-3 text-center text-[11px] text-slate-300">
      <span><ImageOff aria-hidden className="mx-auto mb-1" size={20} />Image hidden in this simulation.<br />You don't need to see it to help.</span></div>
    <p className="mt-2 text-xs text-slate-400">♥ {L.likes} · <b className="text-slate-200">{L.comment.who}</b> {L.comment.text}</p>
    <div className="mt-2 flex gap-1.5">
      {act('Share', Send, () => { setBlockedShare(true); P.leakAct('share') })}
      {act('😂', Laugh, () => P.leakAct('laugh'))}
      {act(P.leak.reported ? 'Reported' : 'Report', Flag, () => P.leakAct('report'), P.leak.reported)}
      {act(P.leak.checked ? 'Messaged' : 'Check on Rina', MessageCircle, () => P.leakAct('check'), P.leak.checked)}
    </div>
    {blockedShare && <p className="mt-2 rounded-lg bg-coral/15 p-2 text-[11px] text-coral">⛔ Not shared. Every share puts the image in front of more people, and it can't be pulled back.</p>}
    {P.leak.reported && <p className="mt-2 rounded-lg bg-white/5 p-2 text-[11px] text-slate-300">🚨 Reported as <b>"Intimate image shared without consent"</b> (simulated).</p>}
    {P.leak.checked && <p className="ml-auto mt-2 max-w-[90%] rounded-2xl bg-teal px-3 py-2 text-[11px] text-ink"><span className="block text-[9px] font-bold opacity-70">You → Rina</span>hey, saw a post going round. I've reported it. Are you okay? No pressure to reply 💛</p>}
  </article>
}

function Feed(P: PhoneProps) {
  return <div className="space-y-3 p-3">
    {P.settings.profilePrivate && <p className="flex items-center gap-1 rounded-lg bg-teal/15 px-3 py-2 text-[11px] text-teal"><Lock aria-hidden size={12} /> Your profile is private</p>}
    {P.leakVisible && <LeakPost {...P} />}
    {POSTS.map(p => {
      const hidden = p.kind === 'warning' && !P.revealed.has(p.id)
      return <article key={p.id} className="rounded-2xl border border-white/10 bg-white/[.04] p-3">
        <div className="flex items-center gap-2"><Avatar name={p.user} color={p.color} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{p.user}</p><p className="text-[10px] uppercase tracking-wider text-slate-400">{p.tag}</p></div></div>
        {p.kind !== 'discussion' && p.kind !== 'warning' && <div className="mt-2 grid h-24 place-items-center rounded-xl text-3xl" style={{ background: `linear-gradient(135deg, ${p.color}55, #14243A)` }} aria-hidden>{p.kind === 'selfie' ? '🤳' : p.kind === 'promo' ? '☕' : '🎓'}</div>}
        {hidden ? <div className="mt-2 rounded-xl border border-amber-400/50 bg-amber-400/10 p-3 text-xs"><p className="flex items-center gap-1 font-bold text-amber-300"><ShieldAlert aria-hidden size={13} /> Content warning</p><p className="mt-1 text-slate-200">{p.warning} You choose whether to read it.</p><button className="btn-ghost mt-2 !min-h-[34px] !px-3 !py-1 text-xs" onClick={() => P.reveal(p.id)}><Eye aria-hidden size={13} /> View post</button></div>
          : <p className={`mt-2 whitespace-pre-line text-sm text-slate-200 ${p.kind === 'warning' ? 'animate-fadeUp' : ''}`}>{p.text}</p>}
        <button className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${P.liked.has(p.id) ? 'text-coral' : 'text-slate-400'}`} aria-pressed={P.liked.has(p.id)} onClick={() => P.like(p.id)}><Heart aria-hidden size={14} fill={P.liked.has(p.id) ? 'currentColor' : 'none'} /> {p.likes + (P.liked.has(p.id) ? 1 : 0)}</button>
      </article>
    })}
    <p className="pb-2 text-center text-[10px] text-slate-500">Fictional posts. Not every interaction online is a risk.</p>
  </div>
}

function Row({ t, kind, onClick, blur }: { t: Thread; kind: string; onClick: () => void; blur: boolean }) {
  return <button className="flex w-full items-center gap-3 border-b border-white/5 px-3 py-3 text-left hover:bg-white/5" onClick={onClick} aria-label={`Open conversation with ${t.name}`}>
    <Avatar name={t.name} color={t.color} size={40} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{t.name} {kind === 'request' && <span className="ml-1 rounded bg-coral/20 px-1.5 py-0.5 text-[9px] font-bold text-coral">REQUEST</span>}</p>
      <p className="truncate text-xs text-slate-400">{blur ? 'Sensitive content hidden' : t.preview}</p></div></button>
}
function Messages(P: PhoneProps & { threads: Thread[] }) {
  const [hiddenOpen, setHiddenOpen] = useState(false)
  const d = P.threads.map(t => ({ t, k: deliveryOf(t, P.settings, P.status) }))
  const by = (k: string) => d.filter(x => x.k === k).map(x => x.t)
  const blur = (t: Thread) => P.settings.sensitive && t.flagged && !P.revealed.has(t.id)
  const sec = (title: string, list: Thread[], kind: string) => list.length > 0 && <section><h3 className="bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">{title}</h3>{list.map(t => <Row key={t.id} t={t} kind={kind} blur={blur(t)} onClick={() => P.go(`thread:${t.id}`)} />)}</section>
  return <div>
    <h2 className="px-3 pt-3 font-display text-lg font-bold">Messages</h2>
    {by('inbox').length + by('request').length + by('restricted').length === 0 && by('hidden').length + by('filtered').length === 0 && <p className="p-6 text-center text-sm text-slate-400">No messages.</p>}
    {sec('Inbox', by('inbox'), 'inbox')}{sec('Message requests', by('request'), 'request')}{sec('Restricted', by('restricted'), 'restricted')}
    {by('hidden').length > 0 && <section><button className="flex w-full items-center justify-between bg-white/5 px-3 py-2 text-left text-[11px] font-bold uppercase tracking-widest text-slate-300" aria-expanded={hiddenOpen} onClick={() => setHiddenOpen(o => !o)}>Hidden requests ({by('hidden').length}) <span>{hiddenOpen ? '−' : '+'}</span></button>
      {hiddenOpen && by('hidden').map(t => <Row key={t.id} t={t} kind="request" blur={blur(t)} onClick={() => P.go(`thread:${t.id}`)} />)}</section>}
    {by('filtered').length > 0 && <div className="m-3 rounded-xl border border-teal/40 bg-teal/10 p-3 text-xs"><p className="flex items-center gap-1 font-bold text-teal"><Check aria-hidden size={13} /> {by('filtered').length} request{by('filtered').length > 1 ? 's' : ''} filtered by your settings</p><p className="mt-1 text-slate-300">{by('filtered').map(t => t.name).join(', ')} could not reach you. Your message-request setting is on "{P.settings.msgReq === 'off' ? 'No new requests' : 'Followers only'}".</p></div>}
    {by('blocked').length > 0 && <section><h3 className="bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Blocked</h3>
      {by('blocked').map(t => <button key={t.id} className="flex w-full items-center gap-3 border-b border-white/5 px-3 py-2.5 text-left opacity-70 hover:bg-white/5 hover:opacity-100" onClick={() => P.go(`thread:${t.id}`)} aria-label={`Look back at blocked chat with ${t.name}`}>
        <Ban aria-hidden size={18} className="shrink-0 text-slate-500" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{t.name}</span><span className="block text-[11px] text-slate-400">Blocked · tap to look back at the messages</span></span></button>)}</section>}
  </div>
}

const Typing = () => <div className="flex w-14 items-center justify-center gap-1 rounded-2xl bg-white/10 px-3 py-3" aria-label="typing">
  {[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300" style={{ animationDelay: `${i * 150}ms` }} />)}</div>

/** Message text where, in spot mode, every word is tappable: words inside a red-flag phrase find that flag, others are misses. */
/** "Unlocks in Stage N" popup. Keeps the last note on screen briefly after it clears so it can animate out. */
function LockToast({ note, onClose }: { note: string | null; onClose: () => void }) {
  const [shown, setShown] = useState(note)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (note) { setShown(note); setLeaving(false); return }
    if (!shown) return
    setLeaving(true)
    const t = setTimeout(() => { setShown(null); setLeaving(false) }, 250)
    return () => clearTimeout(t)
  }, [note]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!shown) return null
  // Notes read "Unlocks in Stage N: Name. Right now, do this." Split them into a heading and the current task.
  const [head, now] = shown.includes(' Right now, ') ? shown.split(' Right now, ') : [shown, '']
  return <div key={shown} role="status" className={`absolute inset-x-3 bottom-[68px] z-30 origin-bottom rounded-2xl border border-amber-400/60 bg-navy p-3 shadow-xl ${leaving ? 'animate-popOut' : 'animate-pop'}`}>
    <div className="flex items-center gap-2.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300"><Lock aria-hidden size={14} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-amber-200">{head}</p>
        {now && <p className="mt-0.5 text-xs text-slate-300"><b className="text-slate-100">Right now:</b> {now}</p>}
      </div>
      <button className="shrink-0 rounded-full bg-amber-400/15 px-3 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-400/25" onClick={onClose}>Got it</button>
    </div>
  </div>
}

function FlagText({ m, spot, found, onFind, onMiss }: { m: Msg; spot: boolean; found: Set<string>; onFind: (f: FlagT) => void; onMiss: () => void }) {
  if (!spot || !m.flags?.length) return <>{m.text}</>
  const occ = m.flags.map(f => ({ f, at: m.text.indexOf(f.phrase) })).filter(x => x.at >= 0).sort((a, b) => a.at - b.at)
  const parts: { t: string; f?: FlagT }[] = []; let i = 0
  for (const { f, at } of occ) { if (at > i) parts.push({ t: m.text.slice(i, at) }); parts.push({ t: f.phrase, f }); i = at + f.phrase.length }
  if (i < m.text.length) parts.push({ t: m.text.slice(i) })
  const words = (t: string, fn: () => void) => t.split(/(\s+)/).map((w, k) => /^\s*$/.test(w) ? w : <button key={k} onClick={fn} className="rounded px-0.5 underline decoration-white/30 decoration-dotted underline-offset-4 hover:bg-white/20">{w}</button>)
  return <>{parts.map((p, k) => p.f && found.has(p.f.id)
    ? <mark key={k} className="rounded bg-coral/40 px-0.5 text-white">🚩 {p.t}</mark>
    : <span key={k}>{words(p.t, p.f ? () => onFind(p.f!) : onMiss)}</span>)}</>
}

function ThreadView(P: PhoneProps & { id: string }) {
  const t = THREADS.find(x => x.id === P.id)!
  const [menu, setMenu] = useState(false)
  const [rep, setRep] = useState(false)
  const [spot, setSpot] = useState(false)
  const [miss, setMiss] = useState(0)
  // Latest tap while spotting, shown as a floating card over the chat so it's visible however long the chat is.
  const [last, setLast] = useState<{ kind: 'miss' } | { kind: 'found'; f: FlagT } | null>(null)
  useEffect(() => {
    if (!last) return
    const tm = setTimeout(() => setLast(null), last.kind === 'miss' ? 1800 : 6000)
    return () => clearTimeout(tm)
  }, [last, miss])
  const [pause, setPause] = useState(false)
  const [review, setReview] = useState(false)
  const st = P.status[t.id] ?? 'open'
  const isBlocked = st === 'blocked'
  const blurred = P.settings.sensitive && t.flagged && !P.revealed.has(t.id)
  // a blocked chat is read-only history: show every message at once, no typing animation
  const [shownState, setShown] = useState(P.seen.has(t.id) ? t.msgs.length : 0)
  const shown = isBlocked ? t.msgs.length : shownState
  const { markSeen } = P
  useEffect(() => {
    if (blurred || st === 'blocked') return
    if (shown >= t.msgs.length) { markSeen(t.id); return }
    const tm = setTimeout(() => setShown(s => s + 1), shown === 0 ? 500 : 1100)
    return () => clearTimeout(tm)
  }, [shown, blurred, st, t.id, t.msgs.length, markSeen])
  // keep the newest message in view: scroll the phone's own scroll area (not the page) to the bottom
  const endRef = useRef<HTMLDivElement>(null)
  const sentCount = (P.sent[t.id] ?? []).length
  useEffect(() => {
    let el = endRef.current?.parentElement ?? null
    while (el && !(el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement
    if (el && el !== document.scrollingElement) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [shown, sentCount, P.typing])
  const all = shown >= t.msgs.length
  const total = FLAG_COUNT[t.id] ?? 0
  const foundHere = t.msgs.flatMap(m => m.flags ?? []).filter(f => P.flags.has(f.id))
  // `replied` holds "threadId:replyId". Used replies drop out; a firm 'good' reply ends the conversation.
  const used = (r: Reply) => P.replied.has(`${t.id}:${r.id}`)
  const ended = (REPLIES[t.id] ?? []).some(r => r.kind === 'good' && used(r))
  const hidden = new Set((REPLIES[t.id] ?? []).filter(used).flatMap(r => r.hides ?? []))
  const replies = (REPLIES[t.id] ?? []).filter(r => !used(r) && !hidden.has(r.id))
  const firstReply = !(REPLIES[t.id] ?? []).some(used)
  const canReply = !isBlocked && replies.length > 0 && !ended && all && !blurred && P.typing !== t.id
  if (isBlocked && !review) return <div className="p-6 text-center"><Ban aria-hidden className="mx-auto text-slate-500" /><p className="mt-2 font-bold">{t.name} is blocked</p>
    <p className="mt-1 text-xs text-slate-400">The chat has been removed from your inbox and they can't message this account any more.</p>
    <p className="mt-3 rounded-xl bg-white/5 p-3 text-left text-xs text-slate-300">The messages were still sent. You can look back at them to spot red flags or keep a record if you decide to report.</p>
    <div className="mt-4 flex flex-col gap-2"><button className="btn-primary text-xs" onClick={() => setReview(true)}><Eye aria-hidden size={14} /> Look back at the messages</button><button className="btn-ghost text-xs" onClick={() => P.go('messages')}>Back to messages</button></div></div>
  const act = (label: string, Icon: typeof Ban, fn: () => void, danger?: boolean, target?: Screen) => { const lock = target ? P.lockedAt(target) : null
    return <button className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-white/10 ${lock ? 'text-slate-500' : danger ? 'text-coral' : ''}`} onClick={() => { setMenu(false); fn() }}>{lock ? <Lock aria-hidden size={15} /> : <Icon aria-hidden size={15} />} {label}{lock && <span className="ml-auto shrink-0 whitespace-nowrap text-[10px]">Stage {lock}</span>}</button> }
  return <div className="flex h-full flex-col">
    <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-white/10 bg-[#0f1b2e] px-2 py-2">
      <button className="p-2" aria-label="Back to messages" onClick={() => P.go('messages')}><ChevronLeft aria-hidden size={20} /></button>
      <button className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => P.go(`profile:${t.id}`)} aria-label={`Open profile of ${t.name}`}><Avatar name={t.name} color={t.color} /><span className="min-w-0"><span className="block truncate text-sm font-bold">{t.name}</span><span className="block text-[10px] text-slate-400">{t.relation === 'stranger' ? 'Not following you' : 'Follows you'}</span></span></button>
      {isBlocked ? <span className="mr-1 rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-300">Blocked</span>
        : <button className="p-2" aria-label="Conversation options" aria-expanded={menu} onClick={() => setMenu(m => !m)}><MoreHorizontal aria-hidden size={20} /></button>}
    </div>
    {isBlocked && <p className="border-b border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">Read-only history. You can still spot red flags and report.</p>}
    {menu && <div className="absolute right-3 top-24 z-10 w-56 overflow-hidden rounded-xl border border-white/15 bg-navy shadow-xl animate-pop">
      {act('Open profile', User, () => P.go(`profile:${t.id}`), false, `profile:${t.id}`)}
      {act('Restrict account', EyeOff, () => P.setStatus(t.id, 'restricted'))}
      {act('Block account', Ban, () => P.setStatus(t.id, 'blocked'), true)}
      {act('Report message', Flag, () => setRep(true), true)}
      {act('Check message settings', Cog, () => P.go('settings'), false, 'settings')}
      {act('Return to feed', Hide, () => { if (!P.status[t.id] || P.status[t.id] === 'open') P.setStatus(t.id, 'ignored'); P.go('feed') })}
    </div>}
    {t.flagged && all && !blurred && total > 0 && <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-coral/[.07] px-3 py-1.5">
      <button aria-pressed={spot} onClick={() => { setSpot(s => !s); setLast(null) }} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${spot ? 'bg-coral text-ink' : 'bg-white/10 hover:bg-white/20'}`}><Search aria-hidden size={12} /> {spot ? 'Spotting…' : 'Spot the red flags'}</button>
      <span className="text-[11px] font-bold text-coral" aria-live="polite">🚩 {foundHere.length}/{total}</span></div>}
    <div className="relative flex min-h-0 flex-1 flex-col">
    <div className="scrollbar-thin flex-1 space-y-2 overflow-y-auto p-3">
      {t.flagged && P.settings.sensitive && blurred ? <div className="rounded-xl border border-teal/40 bg-teal/10 p-3 text-xs"><p className="flex items-center gap-1 font-bold text-teal"><EyeOff aria-hidden size={13} /> Sensitive content hidden</p><p className="mt-1 text-slate-300">This message may contain unwanted sexual content. You do not have to read it.</p><button className="btn-ghost mt-2 !min-h-[34px] !px-3 !py-1 text-xs" onClick={() => P.reveal(t.id)}>View anyway</button></div>
        : t.msgs.slice(0, shown).map((m, i) => <div key={i} className={`max-w-[80%] animate-fadeUp rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'ml-auto bg-teal text-ink' : 'bg-white/10'}`}><FlagText m={m} spot={spot} found={P.flags} onFind={f => { P.findFlag(f); setLast({ kind: 'found', f }) }} onMiss={() => { setMiss(n => n + 1); setLast({ kind: 'miss' }) }} /></div>)}
      {!blurred && (P.sent[t.id] ?? []).map((m, i) => <div key={`s${i}`} className={`max-w-[80%] animate-fadeUp rounded-2xl px-3 py-2 text-sm ${m.from === 'me' ? 'ml-auto bg-teal text-ink' : 'bg-white/10'}`}>{m.text}</div>)}
      {!blurred && !isBlocked && (!all || P.typing === t.id) && <Typing />}
      {st === 'restricted' && <p className="rounded-lg bg-white/5 p-2 text-[11px] text-slate-300">Restricted: they can't see when you read their messages, and new messages are quieter.</p>}
      {st === 'reported' && <p className="rounded-lg bg-white/5 p-2 text-[11px] text-slate-300">Report sent (simulated). Reports don't guarantee an outcome.</p>}
      <div ref={endRef} />
    </div>
    {spot && last && <div key={last.kind === 'miss' ? `m${miss}` : last.f.id} role="status" aria-live="polite"
      className={`absolute inset-x-2 bottom-2 z-20 rounded-xl border bg-[#0f1b2e]/95 px-3 py-2 text-[11px] shadow-2xl backdrop-blur ${last.kind === 'miss' ? 'animate-shake border-white/15 text-center text-slate-300' : 'origin-bottom animate-pop border-coral/50'}`}>
      {last.kind === 'miss' ? <p>Not a red flag. Keep looking 👀</p>
        : <><p><b className="text-coral">🚩 "{last.f.phrase}"</b> <span className="text-slate-200"><Rich text={last.f.why} keys={SAFETY_KEYS} smart /></span></p>
          {foundHere.length === total && <p className="mt-1 font-bold text-teal">All {total} found. Behaviour like this is the signal, not how the profile looks.</p>}</>}
    </div>}
    </div>
    {t.flagged && all && !blurred && !spot && !isBlocked && <p className="flex items-start gap-1.5 border-t border-white/10 bg-coral/10 px-3 py-2 text-[11px] text-coral"><ShieldAlert aria-hidden size={13} className="mt-0.5 shrink-0" /> You don't have to reply. You can restrict, block or report from the ⋯ button.</p>}
    {canReply && <div className="border-t border-white/10 p-2"><p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{firstReply ? 'Reply? (optional)' : 'They pushed back. Reply again? (optional)'}</p>
      <div className="flex flex-wrap gap-1.5">{replies.map(r => <button key={r.id} onClick={() => r.kind === 'stop' ? setPause(true) : P.reply(t.id, r)} className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1.5 text-left text-[11px] hover:bg-white/15">{r.text}</button>)}</div></div>}
    {pause && <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 p-4" role="dialog" aria-label="Pause before sending">
      <div className="animate-pop rounded-2xl border border-amber-400/60 bg-navy p-4 text-sm">
        <p className="text-2xl">⏸️</p><p className="mt-1 font-bold text-amber-300">Pause. This one doesn't get sent.</p>
        <p className="mt-2 text-slate-200">Pressure is designed to make giving in feel like the quickest way out. But once an image is sent, you can't control where it goes: screenshots, forwards, or threats to share it.</p>
        <p className="mt-2 text-slate-200">"Just one" rarely ends it. <b>You never owe anyone a photo</b>, and if you ever have sent one, what happens next is still not your fault.</p>
        <button className="btn-primary mt-3 w-full" onClick={() => { setPause(false); P.paused() }}>Don't send</button></div></div>}
    {isBlocked ? <div className="grid grid-cols-2 gap-1.5 border-t border-white/10 p-2 text-xs">
      <button className="btn-ghost !min-h-[40px] !px-1 !py-1.5 text-xs" onClick={() => P.go('messages')}>Back to messages</button>
      <button className="btn-ghost !min-h-[40px] !px-1 !py-1.5 text-xs" onClick={() => setRep(true)}>Report</button>
    </div> : <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 p-2 text-xs">
      <button className="btn-ghost !min-h-[40px] !px-1 !py-1.5 text-xs" onClick={() => P.setStatus(t.id, 'restricted')}>Restrict</button>
      <button className="btn-coral !min-h-[40px] !px-1 !py-1.5 text-xs" onClick={() => P.setStatus(t.id, 'blocked')}>Block</button>
      <button className="btn-ghost !min-h-[40px] !px-1 !py-1.5 text-xs" onClick={() => setRep(true)}>Report</button>
    </div>}
    {rep && <div className="absolute inset-0 z-20 flex items-end bg-black/60" role="dialog" aria-label="Report message">
      <div className="w-full animate-fadeUp rounded-t-2xl bg-navy p-4"><p className="font-bold">Report this message</p><p className="text-xs text-slate-400">Choose what best describes it. Nothing is actually sent.</p>
        <div className="mt-3 grid gap-1.5">{['Unwanted sexual message', 'Sexual harassment', 'Pressure to share photos', 'Something else'].map(r => <button key={r} className="btn-ghost justify-start !min-h-[40px] text-sm" onClick={() => { setRep(false); P.report(t.id, r) }}>{r}</button>)}</div>
        <button className="mt-2 w-full py-2 text-xs underline" onClick={() => setRep(false)}>Cancel</button></div></div>}
  </div>
}

function ProfileView(P: PhoneProps & { id: string }) {
  return <ProfileInner {...P} t={THREADS.find(x => x.id === P.id)!} />
}
function ProfileInner(P: PhoneProps & { t: Thread }) {
  const { t } = P
  const [open, setOpen] = useState<string | null>(null)
  const details = PROFILE_DETAILS[t.id === 't3' ? 't1' : t.id] ?? PROFILE_DETAILS.t1
  const isStranger = t.relation === 'stranger'
  return <div className="p-3">
    <button className="mb-2 flex items-center text-xs text-slate-300" onClick={() => P.go(`thread:${t.id}`)}><ChevronLeft aria-hidden size={16} /> Back</button>
    <div className="flex items-center gap-3"><Avatar name={t.name} color={t.color} size={56} /><div><p className="font-bold">{t.name}</p><p className="text-xs text-slate-400">{t.handle}</p></div></div>
    {isStranger ? <>
      <p className="mt-3 text-[11px] text-slate-400">Tap each detail. A detail is a clue about behaviour, not proof of who someone is.</p>
      <div className="mt-2 space-y-1.5">{details.map(d => <div key={d.id} className="rounded-xl border border-white/10 bg-white/5">
        <button className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs" aria-expanded={open === d.id} onClick={() => { setOpen(open === d.id ? null : d.id); P.inspect(t.id, d.id) }}>
          <span><span className="block font-bold">{d.label}</span><span className="text-slate-300">{d.value}</span></span>{P.inspected.has(`${t.id}:${d.id}`) && <Check aria-hidden size={14} className="text-teal" />}</button>
        {open === d.id && <div className="space-y-1 border-t border-white/10 px-3 py-2 text-[11px] animate-fadeUp"><p><b className="text-teal">What it may suggest:</b> <Rich text={d.tells} keys={SAFETY_KEYS} smart /></p><p><b className="text-amber-300">What it doesn't prove:</b> <Rich text={d.doesnt} keys={SAFETY_KEYS} smart /></p></div>}</div>)}</div>
    </> : <p className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-slate-300">{t.name} follows you and has chatted with you before. Nothing here looks unusual.</p>}
    <p className="mt-3 text-[10px] text-slate-500">Fictional profile. Judge behaviour, not looks or profile style.</p>
  </div>
}

function Alerts(P: PhoneProps) {
  const tagAlert = P.arrived.has('t1') && P.settings.tag === 'everyone'
  const tagBlocked = P.arrived.has('t1') && P.settings.tag !== 'everyone'
  return <div className="p-3">
    <h2 className="font-display text-lg font-bold">Alerts</h2>
    <ul className="mt-2 space-y-2 text-sm">
      <li className="rounded-xl bg-white/5 p-3">Jamie and 4 others liked your photo</li>
      {tagAlert && <li className="rounded-xl border border-coral/40 bg-coral/10 p-3">user_88213 tagged you in a post <p className="mt-1 text-[11px] text-slate-400">Anyone can tag you with your current setting.</p></li>}
      {tagBlocked && <li className="rounded-xl border border-teal/40 bg-teal/10 p-3 text-xs text-teal">1 tag was blocked by your tag setting.</li>}
      {P.arrived.has('t3') && P.status.t3 !== 'blocked' && <li className="rounded-xl border border-coral/40 bg-coral/10 p-3">n1ght.v1b3s_7 sent you a message request <button className="mt-2 block text-xs font-bold text-coral underline" onClick={() => P.go('messages')}>Go to Messages</button></li>}
      <li className="rounded-xl bg-white/5 p-3">Rina started following you</li>
    </ul></div>
}

function CommentRow({ c, state, moderate }: { c: typeof MY_COMMENTS[number]; state?: CommentAct; moderate: PhoneProps['moderate'] }) {
  const [open, setOpen] = useState(false)
  if (state === 'hidden') return <li className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-slate-500"><span>Comment hidden</span><button className="text-[10px] underline" onClick={() => moderate(c.id, 'undo')}>Undo</button></li>
  const btn = (label: string, fn: () => void) => <button onClick={() => { setOpen(false); fn() }} className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold hover:bg-white/20">{label}</button>
  return <li className={`rounded-lg px-2.5 py-1.5 ${c.creepy ? 'bg-coral/10' : 'bg-white/5'}`}>
    <button className="flex w-full items-start justify-between gap-2 text-left" aria-expanded={open} onClick={() => setOpen(o => !o)}><span><b>{c.who}</b> {c.text}</span><MoreHorizontal aria-hidden size={14} className="shrink-0 text-slate-400" /></button>
    {state === 'reported' && <p className="mt-1 text-[10px] text-slate-400">🚨 Reported (simulated)</p>}
    {open && <div className="mt-1.5 flex gap-1.5 animate-fadeUp">{btn('Hide', () => moderate(c.id, 'hidden'))}{state !== 'reported' && btn('Report', () => moderate(c.id, 'reported'))}</div>}
  </li>
}

function Me(P: PhoneProps) {
  const vis = (rel: string) => P.settings.comment === 'everyone' || (P.settings.comment === 'followers' && rel !== 'stranger')
  const comments = P.settings.comment === 'off' ? [] : MY_COMMENTS.filter(c => vis(c.relation))
  const hiddenN = MY_COMMENTS.length - comments.length
  const blockedIds = THREADS.filter(t => P.status[t.id] === 'blocked')
  return <div className="p-3">
    <div className="flex items-center gap-3"><Avatar name={ARI.name} color="#20B8A5" size={56} /><div className="flex-1"><p className="font-bold">{ARI.name}, {ARI.age}</p><p className="text-xs text-slate-300">{ARI.bio}</p><p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-400">{P.settings.profilePrivate ? <><Lock aria-hidden size={10} /> Private</> : 'Public profile'}</p></div>
      <button className="btn-ghost !min-h-[40px] !px-3 !py-2 text-xs" onClick={() => P.go('settings')}><Cog aria-hidden size={14} /> Settings</button></div>
    <article className="mt-4 rounded-2xl border border-white/10 bg-white/[.04] p-3"><div className="grid h-24 place-items-center rounded-xl text-3xl" style={{ background: 'linear-gradient(135deg,#20B8A555,#14243A)' }} aria-hidden>📸</div><p className="mt-2 text-sm">Finished our final-year project demo 🎉</p>
      <h3 className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Comments</h3>
      {P.settings.comment === 'off' ? <p className="mt-1 text-xs text-slate-400">Comments are turned off.</p> : <><p className="mt-1 text-[10px] text-slate-500">Tap a comment for options.</p><ul className="mt-1 space-y-1.5 text-xs">{comments.map(c => <CommentRow key={c.id} c={c} state={P.comments[c.id]} moderate={P.moderate} />)}</ul></>}
      {hiddenN > 0 && <p className="mt-2 text-[11px] text-teal">{hiddenN} comment{hiddenN > 1 ? 's' : ''} hidden by your comment setting.</p>}</article>
    <div className="mt-3 rounded-xl bg-white/5 p-3 text-xs"><p className="font-bold">What a stranger sees</p>
      <p className="mt-1 text-slate-300">{P.settings.profilePrivate ? 'A locked profile. No posts, photos or comments.' : 'Your posts, your photo and public comments.'}</p></div>
    {blockedIds.length > 0 && <div className="mt-3 rounded-xl bg-white/5 p-3 text-xs"><p className="font-bold">Blocked accounts</p>{blockedIds.map(t => <p key={t.id} className="mt-1 text-slate-300">{t.name}</p>)}</div>}
  </div>
}

function SettingsView(P: PhoneProps) {
  const S = P.settings
  const seg = <T extends string>(label: string, key: keyof Settings, opts: [T, string][], val: T) => (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3"><p className="text-sm font-bold" id={`s-${key}`}>{label}</p>
      <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${opts.length},1fr)` }} role="radiogroup" aria-labelledby={`s-${key}`}>
        {opts.map(([v, l]) => <button key={v} role="radio" aria-checked={val === v} onClick={() => P.setSetting(key, v as never)} className={`rounded-lg px-1.5 py-2 text-[11px] font-bold transition ${val === v ? 'bg-teal text-ink' : 'bg-white/10 hover:bg-white/20'}`}>{l}</button>)}</div></div>)
  const tog = (label: string, key: 'profilePrivate' | 'sensitive' | 'restrictUnknown', val: boolean) => (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3"><p className="text-sm font-bold" id={`s-${key}`}>{label}</p>
      <button role="switch" aria-checked={val} aria-labelledby={`s-${key}`} onClick={() => P.setSetting(key, !val)} className={`relative h-7 w-12 shrink-0 rounded-full transition ${val ? 'bg-teal' : 'bg-slate-600'}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all ${val ? 'left-[22px]' : 'left-0.5'}`} /></button></div>)
  const h = P.lastSetting ? SETTING_HELP[P.lastSetting] : null
  return <div className="space-y-2 p-3">
    <button className="flex items-center text-xs text-slate-300" onClick={() => P.go('me')}><ChevronLeft aria-hidden size={16} /> Back to profile</button>
    <h2 className="font-display text-lg font-bold">Privacy Lab</h2>
    {tog('Private profile', 'profilePrivate', S.profilePrivate)}
    {seg<MsgReq>('Message requests from', 'msgReq', [['everyone', 'Everyone'], ['followers', 'Followers'], ['off', 'No new']], S.msgReq)}
    {seg<Who>('Who can comment', 'comment', [['everyone', 'Everyone'], ['followers', 'Followers'], ['off', 'Off']], S.comment)}
    {seg<TagSet>('Who can tag you', 'tag', [['everyone', 'Everyone'], ['followers', 'Followers'], ['none', 'Nobody']], S.tag)}
    {tog('Sensitive-content filter', 'sensitive', S.sensitive)}
    {tog('Restrict unknown users', 'restrictUnknown', S.restrictUnknown)}
    {h && <div className="animate-fadeUp rounded-xl border border-teal/40 bg-teal/10 p-3 text-xs" aria-live="polite"><p><b className="text-teal">What it does:</b> {h.help}</p><p className="mt-1"><b className="text-amber-300">Limits:</b> {h.limit}</p></div>}
  </div>
}
