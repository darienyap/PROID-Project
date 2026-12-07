import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, ShieldAlert, Bell, UserX, ArrowRight } from 'lucide-react'
import { ACTIONS, type ActionId } from '../data/actions'
import ScrollLink from '../components/ScrollLink'
import SpotItQuiz from '../components/SpotItQuiz'
import Mascot, { PipSays } from '../components/Mascot'
import { useProgress } from '../hooks/useProgress'
import { today } from '../data/pip'
import { todaysDaily } from '../data/daily'

const THREATS = [
  { t:'Online Sexual Harassment', d:'Repeated or unwelcome sexual comments, messages or behaviour directed at someone online.', e:'A fictional account keeps replying to Ari\'s stories with sexual comments after being told to stop.', w:'It is humiliating, can make people feel unsafe, and is often brushed off as "just a joke", which makes it harder to speak up.' },
  { t:'Sextortion', d:'Threatening to share intimate images or information unless the person gives money, more images or something else.', e:'A fictional account says it will send a private picture to Ari\'s contacts unless Ari pays.', w:'Fear and shame are used as leverage. Paying or complying usually does not end the demands.' },
  { t:'Non-Consensual Intimate Image Sharing', d:'Sharing or threatening to share intimate images of someone without their permission, even if they were first shared privately.', e:'A fictional private photo is forwarded into a group chat without the owner knowing.', w:'It breaches trust and consent, spreads quickly, and can cause lasting distress. Responsibility lies with the person who shares it.' },
  { t:'AI-Generated Sexual Deepfakes', d:'Sexualised images or videos made or altered with AI to look like a real person, without their consent.', e:'A fictional student discovers a fake, AI-edited image of themselves circulating among classmates.', w:'The harm is real even though the image is fake: reputational damage, fear and distress. Creating or sharing it is not harmless.' },
  { t:'Grooming & Sexual Manipulation', d:'Building trust, then using flattery, secrecy or pressure to steer someone towards sexual contact or content.', e:'A fictional older account showers a young user with compliments, asks them to keep chats secret and moves them to a private app.', w:'It exploits trust and is designed to isolate. Secrecy requests and escalating pressure are common warning signs.' },
]
/** What each mission feels like and what you walk away able to do. */
const MISSION: Record<ActionId, { style: string; mins: number; skill: string }> = {
  boundaries: { style: 'Phone simulator', mins: 10, skill: 'spot red flags in DMs and lock down your privacy.' },
  think: { style: 'Word game', mins: 5, skill: "see past excuses like 'it's just a joke'." },
  report: { style: 'Chat guide', mins: 8, skill: 'know where to report in Singapore and what happens next.' },
  support: { style: 'Escape room', mins: 12, skill: 'respond to a friend without blame, and find real help.' },
}
const STATS = [
  { n:'27%', t:'of respondents who experienced harmful online behaviour received unwanted sexual messages.', s:'MDDI (2025) survey, all ages. Harmful online behaviour in general, not only sexual harm.' },
  { n:'46.6%', t:'believed reporting harmful online content would not make a difference.', s:'Our youth survey, n = 73. Online harm in general, not sexual-harm survivors only.' },
  { n:'39.7%', t:'feared being targeted or judged.', s:'Our youth survey, n = 73. Wider online safety finding, not sexual-harm survivors only.' },
]

export default function Home() {
  const [open, setOpen] = useState<number | null>(0)
  const [rc, setRc] = useState<ActionId>('boundaries')
  const nav = useNavigate()
  const { p } = useProgress()
  const rcA = ACTIONS.find(a => a.id === rc)!
  const order: ActionId[] = ['support', 'report', 'boundaries', 'think']
  return (
    <div>
      <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 lg:grid-cols-[1.15fr_.85fr] lg:pt-20">
        <div>
          <p className="eyebrow text-teal">Digital Harm Shield · Recognise. Respond. Report. Support.</p>
          <h1 className="h-display mt-3 text-4xl leading-[1.05] sm:text-6xl">Online Sexual Harm Doesn't End When You Close the App.</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">Sextortion, leaked pics, deepfakes, creepy DMs. Play <b className="text-white">four short missions</b> to learn how to spot it, shut it down, report it and back up a friend.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/actions" className="btn-primary">BUILD MY DIGITAL SHIELD <ArrowRight aria-hidden size={16} /></Link>
            <ScrollLink to="threats" className="btn-ghost">EXPLORE THE PROBLEM</ScrollLink>
          </div>
          <p className="mt-4 text-sm text-slate-400">4 missions · about 35 min total · No login · Nothing you do here is sent anywhere.</p>
          <PipSays mood="wave" size={72} className="mt-6 animate-fadeUp">Hi, I'm <b className="text-pink">Pip</b>! I'll be your sidekick through all four games 💖</PipSays>
        </div>
        <PhoneHero />
      </section>

      <SpotItQuiz />
      <DailyNudge />

      <section id="threats" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-12">
        <p className="eyebrow text-coral">What is online sexual harm?</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">THE THREATS ARE REAL. SO ARE THE CONSEQUENCES.</h2>
        <p className="mt-2 text-slate-400">Tap a card. All examples are fictional and non-explicit.</p>
        <div className="mt-6 space-y-3">
          {THREATS.map((t, i) => (
            <div key={t.t} className={`glass overflow-hidden transition ${open === i ? 'border-coral/60' : ''}`}>
              <button className="flex w-full items-center justify-between gap-3 p-4 text-left font-display text-lg font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span>{i + 1}. {t.t}</span><ChevronDown aria-hidden className={`shrink-0 transition ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <div className="grid gap-x-10 gap-y-4 border-t border-white/10 p-5 text-sm sm:grid-cols-3 animate-fadeUp">
                <div><p className="eyebrow text-teal">Definition</p><p className="mt-1 text-slate-200">{t.d}</p></div>
                <div><p className="eyebrow text-violet">Fictional example</p><p className="mt-1 text-slate-200">{t.e}</p></div>
                <div><p className="eyebrow text-coral">Why it is harmful</p><p className="mt-1 text-slate-200">{t.w}</p></div>
              </div>}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="eyebrow text-violet">Why does this matter?</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">WHY ONLINE SEXUAL HARM NEEDS ATTENTION</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {STATS.map(s => <div key={s.n} className="glass p-5"><p className="h-display text-5xl text-teal">{s.n}</p><p className="mt-2 font-semibold">{s.t}</p><p className="mt-3 border-t border-white/10 pt-3 text-xs text-slate-400">Source and population: {s.s}</p></div>)}
        </div>
        <p className="mt-4 text-xs text-slate-400">Ministry of Digital Development and Information. (2025). Online safety survey findings. Our survey figures come from the group's primary research (n = 73) and measure general online safety attitudes, not the prevalence of sexual harm.</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="eyebrow text-pink">The four root causes</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">WHY IS TAKING ACTION SO DIFFICULT?</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Root causes">
          {order.map(id => { const a = ACTIONS.find(x => x.id === id)!; const sel = rc === id
            return <button key={id} role="tab" aria-selected={sel} onClick={() => setRc(id)} className={`glass p-4 text-left transition hover:-translate-y-0.5 ${sel ? '!bg-white/10' : ''}`} style={{ borderColor: sel ? a.hex : undefined, borderWidth: sel ? 2 : 1 }}>
              <span className="grid h-9 w-9 place-items-center rounded-lg text-ink" style={{ background: a.hex }}>{id === 'support' ? <UserX aria-hidden size={18} /> : id === 'report' ? <Bell aria-hidden size={18} /> : <ShieldAlert aria-hidden size={18} />}</span>
              <p className="mt-3 font-display font-semibold leading-snug">{a.rootCause}</p></button> })}
        </div>
        <div className="glass mt-4 animate-fadeUp p-5" style={{ borderColor: rcA.hex + '99' }} role="tabpanel">
          <p className="eyebrow" style={{ color: rcA.hex }}>Research insight</p>
          <p className="mt-2 text-slate-200">{rcA.insight}</p>
          <p className="mt-3 text-sm text-slate-300"><b className="text-white">{rcA.stat}</b> {rcA.statSource}</p>
          <p className="mt-3 text-sm"><b>Connected IMDA action:</b> <span style={{ color: rcA.hex }}>{rcA.name}</span> → {rcA.feature}</p>
          <button className="btn-ghost mt-4" onClick={() => nav(rcA.route)}>Try the {rcA.feature}</button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="eyebrow text-teal">How it works</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">FOUR MISSIONS. ONE DIGITAL SHIELD.</h2>
        <p className="mt-2 max-w-2xl text-slate-300">Each mission is a different kind of game, follows Ari's story, and unlocks one part of your shield. Finish all four for your <b className="text-white">Digital Survival Wrapped</b>.</p>
        <ol className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden className="absolute left-[12%] right-[12%] top-9 hidden h-1 rounded-full bg-gradient-to-r from-teal via-violet to-pink opacity-40 lg:block" />
          {ACTIONS.map(a => { const m = MISSION[a.id], done = p.done[a.id]
            return <li key={a.id} className="relative"><Link to={a.route} className="glass group flex h-full flex-col p-5 transition hover:-translate-y-1" style={{ borderColor: a.hex + '66' }}>
              <span className="relative z-10 grid h-9 w-9 place-items-center rounded-full font-display font-bold text-snow shadow" style={{ background: a.hex }}>{done ? '✓' : a.n}</span>
              <span className="mt-3 text-xs font-extrabold tracking-widest" style={{ color: a.hex }}>MISSION {a.n} · {a.verb}</span>
              <span className="h-display mt-1 text-2xl">{a.feature}</span>
              <span className="mt-1 text-xs font-bold text-slate-400">{m.style} · ~{m.mins} min</span>
              <span className="mt-3 flex-1 rounded-2xl bg-white/5 p-2.5 text-sm"><b>You'll learn to:</b> {m.skill}</span>
              <span className="mt-3 flex items-center justify-between text-sm font-bold" style={{ color: a.hex }}><span>🏅 {a.badge}</span><ArrowRight aria-hidden size={14} className="transition group-hover:translate-x-1" /></span>
            </Link></li> })}
        </ol>
        <div className="mt-8 text-center"><Link to="/actions" className="btn-primary">DISCOVER YOUR FOUR DIGITAL SHIELDS</Link></div>
      </section>
    </div>
  )
}

/** Small link to Pip's daily check-in, hidden once today's is done. */
function DailyNudge() {
  const { p } = useProgress()
  if (p.daily.last === today()) return null
  return (
    <div className="mx-auto max-w-3xl px-4 pb-6">
      <Link to="/dashboard" className="glass flex items-center gap-3 p-3 pr-4 transition hover:-translate-y-0.5">
        <Mascot mood="wave" size={44} className="shrink-0" />
        <span className="min-w-0 flex-1 text-sm"><b>Today's "What would you do?" is ready</b><span className="block text-xs text-slate-400">New scenario: #{todaysDaily().theme}. One decision, about 30 seconds.</span></span>
        <span className="text-xs font-extrabold text-pink">Play →</span>
      </Link>
    </div>
  )
}

function PhoneHero() {
  return (
    <div className="relative mx-auto w-full max-w-[320px] animate-float" aria-hidden="true">
      <div className="absolute -inset-6 rounded-full bg-pink/25 blur-3xl" />
      <div className="relative rounded-[2.4rem] border-[6px] border-slate-700 bg-base p-3 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-700" />
        <div className="space-y-2.5 rounded-2xl bg-navy p-3 text-xs">
          {/* notification sits in the layout (not absolutely positioned) so it can't overlap the phone edge or the messages */}
          <div className="flex animate-glow items-center gap-1.5 rounded-xl bg-teal px-2.5 py-1.5 text-[11px] font-extrabold text-ink shadow-lg"><Bell size={13} /> New message request</div>
          <div className="flex items-center justify-between font-bold"><span>Messages</span><span className="rounded-full bg-coral px-2 py-0.5 text-ink">3 requests</span></div>
          <div className="flex items-center gap-2 rounded-xl bg-white/5 p-2.5"><span className="grid h-9 w-9 place-items-center rounded-full bg-slate-600"><UserX size={16} /></span><div><p className="font-bold">user_88213 <span className="font-normal text-slate-400">· joined 2 days ago</span></p><p className="text-slate-400">Hey cutie, want to chat privately?</p></div></div>
          <div className="rounded-xl border border-coral/50 bg-coral/10 p-3"><p className="flex items-center gap-1 font-bold text-coral"><ShieldAlert size={14} /> Content warning</p><p className="mt-1 text-slate-200">This message may contain unwanted sexual content. You can ignore, block or report it.</p><div className="mt-2 flex gap-2"><span className="rounded-lg bg-white/10 px-2 py-1 font-bold">Block</span><span className="rounded-lg bg-white/10 px-2 py-1 font-bold">Report</span></div></div>
          <div className="grid grid-cols-4 gap-1.5 pt-1">{ACTIONS.map(a => <div key={a.id} className="h-2 rounded-full" style={{ background: a.hex }} />)}</div>
          <p className="text-center text-[10px] text-slate-400">Fictional interface · four-part digital shield</p>
        </div>
      </div>
    </div>
  )
}
